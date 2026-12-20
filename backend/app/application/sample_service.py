from datetime import datetime, time, timedelta

from app.domain.entities import Habit, HabitKind, HabitLog, Priority, Product, Task
from app.domain.errors import AccountNotEmpty

from .base import UserService

EVERY_DAY = list(range(7))


class SampleService(UserService):
    """Boş bir hesabı, uygulamayı tanımak için düzenlenebilir örnek kayıtlarla doldurur."""

    def fill(self) -> None:
        uid, today = self.user.id, self.now.date()
        repos = (self.uow.tasks, self.uow.habits, self.uow.products)
        if any(repo.list(uid) for repo in repos):
            raise AccountNotEmpty("Örnekler yalnızca boş hesaba eklenebilir.")

        for task in (
            Task(
                user_id=uid,
                title="Elektrik faturasını öde",
                label="Fatura",
                due_at=self._at(time(10)),
                completed_at=self.now,
            ),
            Task(
                user_id=uid,
                title="Proje sunumunu gözden geçir",
                label="Sunum",
                priority=Priority.HIGH,
                due_at=self._upcoming(time(14, 30), hours=1),
            ),
            Task(
                user_id=uid,
                title="Süt, yumurta ve deterjan al",
                label="Market",
                due_at=self._upcoming(time(18), hours=2),
            ),
        ):
            self.uow.tasks.add(task)

        habits = [
            self._habit(HabitKind.ITEM, "Ev anahtarı", time(8, 15)),
            self._habit(HabitKind.ITEM, "Laptop şarj aleti", time(8, 15)),
            self._habit(HabitKind.ROUTINE, "D vitamini al", time(9)),
            self._habit(HabitKind.ROUTINE, "20 sayfa kitap oku", time(22)),
        ]
        for habit in habits:
            self.uow.habits.add(habit)
        for name, quantity, days in (("Yoğurt", "1 kg", 2), ("Tavuk göğsü", "500 g", 1)):
            self.uow.products.add(
                Product(
                    user_id=uid,
                    name=name,
                    quantity=quantity,
                    expires_on=today + timedelta(days=days),
                )
            )
        self.uow.commit()

        for habit in (habits[0], habits[2]):
            self.uow.logs.add(
                HabitLog(user_id=uid, habit_id=habit.id, day=today, completed_at=self.now)
            )
        self.uow.commit()

    def _habit(self, kind: HabitKind, title: str, at: time) -> Habit:
        return Habit(
            user_id=self.user.id,
            kind=kind,
            title=title,
            days=EVERY_DAY,
            time=at,
            active_from=self.now.date(),
        )

    def _at(self, at: time) -> datetime:
        return datetime.combine(self.now.date(), at, self.now.tzinfo)

    def _upcoming(self, at: time, hours: int) -> datetime:
        """Saat geçtiyse örnek görev gecikmiş görünmesin diye bugünün kalanına kaydırılır."""
        later = (self.now + timedelta(hours=hours)).replace(minute=0, second=0, microsecond=0)
        end_of_day = self._at(time(23, 59))
        return min(max(self._at(at), later), end_of_day)
