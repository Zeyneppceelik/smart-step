"""Gerçek PostgreSQL üzerinde uçtan uca API testleri."""
import os
from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text

from app.infrastructure.config import Settings
from app.infrastructure.tables import metadata, prepare_schema
from app.main import create_app

# Testler tabloları siler; bu yüzden yalnızca ayrı test veritabanı kullanılır.
URL = os.environ.get("TEST_DATABASE_URL")
pytestmark = pytest.mark.skipif(not URL, reason="TEST_DATABASE_URL tanımlı değil")


@pytest.fixture
def client():
    engine = create_engine(URL)
    metadata.drop_all(engine)
    engine.dispose()
    with TestClient(create_app(Settings(database_url=URL, jwt_secret="t" * 32))) as c:
        yield c


def sign_up(client, email="a@example.com"):
    r = client.post(
        "/auth/register", json={"email": email, "password": "gizli-sifre", "name": "Deneme"}
    )
    assert r.status_code == 201, r.text
    return {"Authorization": f"Bearer {r.json()['token']}"}


def test_auth_flow(client):
    headers = sign_up(client)
    assert client.get("/auth/me", headers=headers).json()["email"] == "a@example.com"
    again = {"email": "A@example.com", "password": "gizli-sifre", "name": "x"}
    assert client.post("/auth/register", json=again).status_code == 409
    login = {"email": "a@example.com", "password": "yanlis"}
    assert client.post("/auth/login", json=login).status_code == 401
    login["password"] = "gizli-sifre"
    assert client.post("/auth/login", json=login).status_code == 200


def test_endpoints_require_login(client):
    for path in ("/tasks", "/habits", "/products", "/assistant/reminders"):
        assert client.get(path).status_code == 401
    assert client.get("/tasks", headers={"Authorization": "Bearer sahte"}).status_code == 401


def test_users_cannot_touch_each_others_records(client):
    a, b = sign_up(client), sign_up(client, "b@example.com")
    task = client.post("/tasks", json={"title": "Gizli"}, headers=a).json()
    url = f"/tasks/{task['id']}"
    assert client.get("/tasks", headers=b).json() == []
    assert client.put(url, json={"title": "x"}, headers=b).status_code == 404
    assert client.delete(url, headers=b).status_code == 404
    assert client.delete(url, headers=a).status_code == 204


def test_task_completion_stops_reminders(client):
    h = sign_up(client)
    due = (datetime.now(timezone.utc) + timedelta(hours=5)).isoformat()
    task = client.post("/tasks", json={"title": "Fatura", "due_at": due}, headers=h).json()
    assert len(client.get("/assistant/reminders", headers=h).json()) == 2
    client.put(f"/tasks/{task['id']}/done", json={"done": True}, headers=h)
    assert client.get("/assistant/reminders", headers=h).json() == []


def test_profile_update(client):
    h = sign_up(client)
    body = {"name": "Yeni Ad", "timezone": "Europe/Berlin"}
    assert client.put("/auth/me", json=body, headers=h).status_code == 200
    me = client.get("/auth/me", headers=h).json()
    assert (me["name"], me["timezone"]) == ("Yeni Ad", "Europe/Berlin")
    assert client.put("/auth/me", json={"name": " "}, headers=h).status_code == 422


def test_samples_fill_only_an_empty_account(client):
    h = sign_up(client)
    assert client.post("/assistant/samples", headers=h).status_code == 204
    tasks = client.get("/tasks", headers=h).json()
    assert {t["label"] for t in tasks} == {"Fatura", "Sunum", "Market"}
    habits = client.get("/habits", headers=h).json()
    assert sorted(x["done_today"] for x in habits) == [False, False, True, True]
    assert len(client.get("/products", headers=h).json()) == 2
    assert client.post("/assistant/samples", headers=h).status_code == 409
    assert len(client.get("/tasks", headers=h).json()) == 3


def test_task_priority(client):
    h = sign_up(client)
    task = client.post("/tasks", json={"title": "Fatura"}, headers=h).json()
    assert task["priority"] == "normal"
    body = {"title": "Fatura", "priority": "high"}
    updated = client.put(f"/tasks/{task['id']}", json=body, headers=h).json()
    assert updated["priority"] == "high"


def test_columns_are_added_to_an_existing_database(client):
    h = sign_up(client)
    client.post("/tasks", json={"title": "Eski kayıt"}, headers=h)
    engine = create_engine(URL)
    with engine.begin() as connection:
        connection.execute(text("ALTER TABLE tasks DROP COLUMN priority, DROP COLUMN label"))
    prepare_schema(engine)
    engine.dispose()
    (task,) = client.get("/tasks", headers=h).json()
    assert (task["title"], task["priority"], task["label"]) == ("Eski kayıt", "normal", "")


def test_habit_check_is_idempotent_and_reversible(client):
    h = sign_up(client)
    body = {"kind": "item", "title": "Anahtar", "days": [0, 1, 2, 3, 4, 5, 6], "time": "08:00"}
    url = f"/habits/{client.post('/habits', json=body, headers=h).json()['id']}"
    for done in (True, True, False, True):
        assert client.put(f"{url}/today", json={"done": done}, headers=h).status_code == 204
        assert client.get("/habits", headers=h).json()[0]["done_today"] is done
    assert client.put(url, json={**body, "time": "09:30"}, headers=h).json()["time"] == "09:30:00"
    assert client.delete(url, headers=h).status_code == 204
    assert client.get("/habits", headers=h).json() == []


def test_product_status(client):
    h = sign_up(client)
    body = {"name": "Süt", "quantity": "1 L", "expires_on": "2030-01-01"}
    p = client.post("/products", json=body, headers=h).json()
    r = client.put(f"/products/{p['id']}/status", json={"status": "consumed"}, headers=h)
    assert r.json()["status"] == "consumed"
    assert client.get("/assistant/suggestions", headers=h).json() == []


@pytest.mark.parametrize(
    "path,body",
    [
        ("/tasks", {"title": "   "}),
        ("/tasks", {"title": "x", "due_at": "2030-01-01T10:00:00"}),  # saat dilimi yok
        ("/tasks", {"title": "x", "priority": "acil"}),
        ("/habits", {"kind": "item", "title": "x", "days": [], "time": "08:00"}),
        ("/habits", {"kind": "item", "title": "x", "days": [7], "time": "08:00"}),
        ("/products", {"name": "x", "expires_on": "31.12.2030"}),
    ],
)
def test_invalid_input_is_rejected(client, path, body):
    assert client.post(path, json=body, headers=sign_up(client)).status_code == 422
