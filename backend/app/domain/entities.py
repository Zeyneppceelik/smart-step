"""Alan (domain) varlıkları. Hiçbir framework'e bağımlı değildir."""
from dataclasses import dataclass, field
from datetime import date, datetime, time, timezone
from enum import StrEnum


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class HabitKind(StrEnum):
    ITEM = "item"  # yanına alınacak eşya; saat = evden çıkış saati
    ROUTINE = "routine"  # günlük rutin; saat = yapılacağı saat


class ProductStatus(StrEnum):
    ACTIVE = "active"
    CONSUMED = "consumed"
    WASTED = "wasted"


class Priority(StrEnum):
    LOW = "low"
    NORMAL = "normal"
    HIGH = "high"


@dataclass(eq=False, kw_only=True)
class User:
    email: str
    password_hash: str
    name: str
    timezone: str = "Europe/Istanbul"
    id: int | None = None
    created_at: datetime = field(default_factory=utcnow)


@dataclass(eq=False, kw_only=True)
class Task:
    user_id: int
    title: str
    notes: str = ""
    due_at: datetime | None = None
    priority: Priority = Priority.NORMAL
    label: str = ""
    completed_at: datetime | None = None
    id: int | None = None
    created_at: datetime = field(default_factory=utcnow)


@dataclass(eq=False, kw_only=True)
class Habit:
    """Belirli günlerde tekrar eden kayıt: eşya kontrolü veya rutin."""

    user_id: int
    kind: HabitKind
    title: str
    days: list[int]  # 0 = Pazartesi ... 6 = Pazar
    time: time
    # Gün/saat değişince sıfırlanır; eski programa ait geçmiş analize karışmaz.
    active_from: date
    id: int | None = None

    def scheduled_on(self, day: date) -> bool:
        return day.weekday() in self.days


@dataclass(eq=False, kw_only=True)
class HabitLog:
    """Bir eşyanın/rutinin belirli bir günde tamamlandığını gösterir."""

    user_id: int
    habit_id: int
    day: date
    completed_at: datetime = field(default_factory=utcnow)
    id: int | None = None


@dataclass(eq=False, kw_only=True)
class Product:
    user_id: int
    name: str
    expires_on: date
    quantity: str = ""
    status: ProductStatus = ProductStatus.ACTIVE
    closed_at: datetime | None = None
    id: int | None = None
