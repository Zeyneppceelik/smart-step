from typing import Annotated

from fastapi import APIRouter, Query

from app.presentation.deps import Assistant, Samples
from app.presentation.schemas import ReminderOut, SuggestionOut

router = APIRouter(prefix="/assistant", tags=["Akıllı asistan"])


@router.get("/reminders", response_model=list[ReminderOut])
def reminders(service: Assistant, days: Annotated[int, Query(ge=1, le=14)] = 7):
    return service.reminders(days)


@router.get("/suggestions", response_model=list[SuggestionOut])
def suggestions(service: Assistant):
    return service.suggestions()


@router.post("/samples", status_code=204)
def add_samples(service: Samples):
    service.fill()
