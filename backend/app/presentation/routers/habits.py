from fastapi import APIRouter

from app.presentation.deps import Habits
from app.presentation.schemas import DoneIn, HabitIn, HabitOut, HabitUpdate, HabitViewOut

router = APIRouter(prefix="/habits", tags=["Eşyalar ve rutinler"])


@router.get("", response_model=list[HabitViewOut])
def list_habits(service: Habits):
    return service.list()


@router.post("", response_model=HabitOut, status_code=201)
def create_habit(body: HabitIn, service: Habits):
    return service.create(body.kind, body.title, body.days, body.time)


@router.put("/{habit_id}", response_model=HabitOut)
def update_habit(habit_id: int, body: HabitUpdate, service: Habits):
    return service.update(habit_id, body.title, body.days, body.time)


@router.put("/{habit_id}/today", status_code=204)
def set_done_today(habit_id: int, body: DoneIn, service: Habits):
    service.set_done_today(habit_id, body.done)


@router.delete("/{habit_id}", status_code=204)
def delete_habit(habit_id: int, service: Habits):
    service.delete(habit_id)
