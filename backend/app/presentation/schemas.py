"""HTTP istek/yanıt modelleri ve girdi doğrulama."""
from datetime import date, datetime, time
from typing import Annotated
from zoneinfo import available_timezones

from pydantic import (
    AfterValidator,
    AwareDatetime,
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    StringConstraints,
)

from app.domain.entities import HabitKind, Priority, ProductStatus


def _known_timezone(value: str) -> str:
    if value not in available_timezones():
        raise ValueError("Bilinmeyen saat dilimi")
    return value


Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]
Timezone = Annotated[str, AfterValidator(_known_timezone)]
Days = Annotated[
    list[Annotated[int, Field(ge=0, le=6)]],
    Field(min_length=1),
    AfterValidator(lambda days: sorted(set(days))),
]
LocalTime = Annotated[
    time, AfterValidator(lambda t: t.replace(second=0, microsecond=0, tzinfo=None))
]


class Out(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class ProfileIn(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]
    timezone: Timezone = "Europe/Istanbul"


class RegisterIn(ProfileIn):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(max_length=128)


class TokenOut(BaseModel):
    token: str


class UserOut(Out):
    id: int
    email: str
    name: str
    timezone: str


class DoneIn(BaseModel):
    done: bool


class TaskIn(BaseModel):
    title: Title
    notes: str = Field("", max_length=1000)
    due_at: AwareDatetime | None = None
    priority: Priority = Priority.NORMAL
    label: Annotated[str, StringConstraints(strip_whitespace=True, max_length=24)] = ""


class TaskOut(Out):
    id: int
    title: str
    notes: str
    due_at: datetime | None
    priority: Priority
    label: str
    completed_at: datetime | None


class HabitUpdate(BaseModel):
    title: Title
    days: Days
    time: LocalTime


class HabitIn(HabitUpdate):
    kind: HabitKind


class HabitOut(Out):
    id: int
    kind: HabitKind
    title: str
    days: list[int]
    time: time


class HabitViewOut(HabitOut):
    today: bool
    done_today: bool
    streak: int
    missed: int
    scheduled: int


class ProductIn(BaseModel):
    name: Title
    quantity: str = Field("", max_length=40)
    expires_on: date


class ProductStatusIn(BaseModel):
    status: ProductStatus


class ProductOut(Out):
    id: int
    name: str
    quantity: str
    expires_on: date
    status: ProductStatus


class ReminderOut(Out):
    type: str
    title: str
    message: str
    remind_at: datetime
    priority: str


class SuggestionOut(Out):
    type: str
    message: str
    habit_id: int | None
    new_time: time | None
