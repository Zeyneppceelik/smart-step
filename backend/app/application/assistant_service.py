from datetime import timedelta

from app.domain import reminder_engine as engine
from app.domain.entities import HabitLog

from .base import UserService


class AssistantService(UserService):
    """Kullanıcının verisini toplayıp akıllı hatırlatma motoruna verir."""

    def reminders(self, horizon_days: int) -> list[engine.Reminder]:
        uid = self.user.id
        return engine.build_reminders(
            self.now,
            self.uow.tasks.list(uid),
            self.uow.habits.list(uid),
            self._recent_logs(),
            self.uow.products.list(uid),
            horizon_days,
        )

    def suggestions(self) -> list[engine.Suggestion]:
        uid = self.user.id
        return engine.build_suggestions(
            self.now,
            self.uow.habits.list(uid),
            self._recent_logs(),
            self.uow.products.list(uid),
        )

    def _recent_logs(self) -> list[HabitLog]:
        since = self.now.date() - timedelta(days=engine.LOOKBACK_DAYS)
        return self.uow.logs.since(self.user.id, since)
