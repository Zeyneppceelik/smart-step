from dataclasses import dataclass
from datetime import date, time, timedelta

from app.domain.entities import Habit, HabitKind, HabitLog
from app.domain.reminder_engine import LOOKBACK_DAYS, habit_stats

from .base import UserService


@dataclass
class HabitView:
    """Rutin/eşya + bugünkü durumu ve istatistiği."""

    id: int
    kind: HabitKind
    title: str
    days: list[int]
    time: time
    today: bool
    done_today: bool
    streak: int
    missed: int
    scheduled: int


class HabitService(UserService):
    def list(self) -> list[HabitView]:
        done: dict[int, set[date]] = {}
        since = self.now.date() - timedelta(days=LOOKBACK_DAYS)
        for log in self.uow.logs.since(self.user.id, since):
            done.setdefault(log.habit_id, set()).add(log.day)
        return [self._view(h, done.get(h.id, set())) for h in self.uow.habits.list(self.user.id)]

    def _view(self, habit: Habit, done_days: set[date]) -> HabitView:
        today = self.now.date()
        stats = habit_stats(habit, done_days, today)
        return HabitView(
            id=habit.id,
            kind=habit.kind,
            title=habit.title,
            days=habit.days,
            time=habit.time,
            today=habit.scheduled_on(today),
            done_today=today in done_days,
            streak=stats.streak,
            missed=stats.missed,
            scheduled=stats.scheduled,
        )

    def create(self, kind: HabitKind, title: str, days: "list[int]", at: time) -> Habit:
        habit = Habit(
            user_id=self.user.id,
            kind=kind,
            title=title,
            days=days,
            time=at,
            active_from=self.now.date(),
        )
        self.uow.habits.add(habit)
        self.uow.commit()
        return habit

    def update(self, habit_id: int, title: str, days: "list[int]", at: time) -> Habit:
        habit = self._require(self.uow.habits, habit_id)
        if (habit.days, habit.time) != (days, at):
            habit.days, habit.time, habit.active_from = days, at, self.now.date()
        habit.title = title
        self.uow.commit()
        return habit

    def set_done_today(self, habit_id: int, done: bool) -> None:
        habit = self._require(self.uow.habits, habit_id)
        today = self.now.date()
        log = self.uow.logs.find(habit.id, today)
        if done and not log:
            self.uow.logs.add(
                HabitLog(
                    user_id=self.user.id, habit_id=habit.id, day=today, completed_at=self.now
                )
            )
        elif not done and log:
            self.uow.logs.delete(log)
        self.uow.commit()

    def delete(self, habit_id: int) -> None:
        self._remove(self.uow.habits, habit_id)
