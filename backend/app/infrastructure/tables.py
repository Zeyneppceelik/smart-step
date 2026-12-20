"""Tablolar ve domain varlıklarıyla eşlemesi.

Imperative mapping sayesinde domain sınıfları SQLAlchemy'den habersiz kalır.
"""
from sqlalchemy import (
    JSON,
    Column,
    Date,
    DateTime,
    Enum,
    ForeignKey,
    Integer,
    String,
    Table,
    Time,
    UniqueConstraint,
)
from sqlalchemy.orm import registry

from app.domain.entities import Habit, HabitKind, HabitLog, Product, ProductStatus, Task, User

mapper = registry()
metadata = mapper.metadata


def _id():
    return Column("id", Integer, primary_key=True)


def _owner():
    return Column("user_id", ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)


def _enum(cls):
    return Enum(cls, native_enum=False, length=20, values_callable=lambda e: [m.value for m in e])


_stamp = DateTime(timezone=True)

users = Table(
    "users",
    metadata,
    _id(),
    Column("email", String(254), nullable=False, unique=True),
    Column("password_hash", String(255), nullable=False),
    Column("name", String(80), nullable=False),
    Column("timezone", String(64), nullable=False),
    Column("created_at", _stamp, nullable=False),
)
tasks = Table(
    "tasks",
    metadata,
    _id(),
    _owner(),
    Column("title", String(120), nullable=False),
    Column("notes", String(1000), nullable=False),
    Column("due_at", _stamp),
    Column("completed_at", _stamp),
    Column("created_at", _stamp, nullable=False),
)
habits = Table(
    "habits",
    metadata,
    _id(),
    _owner(),
    Column("kind", _enum(HabitKind), nullable=False),
    Column("title", String(120), nullable=False),
    Column("days", JSON, nullable=False),
    Column("time", Time, nullable=False),
    Column("active_from", Date, nullable=False),
)
habit_logs = Table(
    "habit_logs",
    metadata,
    _id(),
    _owner(),
    Column("habit_id", ForeignKey("habits.id", ondelete="CASCADE"), nullable=False),
    Column("day", Date, nullable=False),
    Column("completed_at", _stamp, nullable=False),
    UniqueConstraint("habit_id", "day"),
)
products = Table(
    "products",
    metadata,
    _id(),
    _owner(),
    Column("name", String(120), nullable=False),
    Column("quantity", String(40), nullable=False),
    Column("expires_on", Date, nullable=False),
    Column("status", _enum(ProductStatus), nullable=False),
    Column("closed_at", _stamp),
)

for _cls, _table in (
    (User, users),
    (Task, tasks),
    (Habit, habits),
    (HabitLog, habit_logs),
    (Product, products),
):
    mapper.map_imperatively(_cls, _table)
