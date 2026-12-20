from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.domain.entities import Habit, HabitLog, Product, Task, User


class SqlRepository[T]:
    def __init__(self, session: Session, entity: type[T], *order_by):
        self.session, self.entity, self.order_by = session, entity, order_by

    def add(self, entity: T) -> None:
        self.session.add(entity)

    def get(self, user_id: int, entity_id: int) -> T | None:
        return self.session.scalar(
            select(self.entity).where(self.entity.id == entity_id, self.entity.user_id == user_id)
        )

    def list(self, user_id: int) -> list[T]:
        query = select(self.entity).where(self.entity.user_id == user_id)
        return [*self.session.scalars(query.order_by(*self.order_by, self.entity.id))]

    def delete(self, entity: T) -> None:
        self.session.delete(entity)


class SqlUserRepository:
    def __init__(self, session: Session):
        self.session = session

    def add(self, user: User) -> None:
        self.session.add(user)

    def get(self, user_id: int) -> User | None:
        return self.session.get(User, user_id)

    def by_email(self, email: str) -> User | None:
        return self.session.scalar(select(User).where(User.email == email))


class SqlHabitLogRepository:
    def __init__(self, session: Session):
        self.session = session

    def add(self, log: HabitLog) -> None:
        self.session.add(log)

    def find(self, habit_id: int, day: date) -> HabitLog | None:
        return self.session.scalar(
            select(HabitLog).where(HabitLog.habit_id == habit_id, HabitLog.day == day)
        )

    def since(self, user_id: int, day: date) -> list[HabitLog]:
        query = select(HabitLog).where(HabitLog.user_id == user_id, HabitLog.day >= day)
        return [*self.session.scalars(query)]

    def delete(self, log: HabitLog) -> None:
        self.session.delete(log)


class SqlUnitOfWork:
    def __init__(self, session: Session):
        self.session = session
        self.users = SqlUserRepository(session)
        self.tasks = SqlRepository(session, Task, Task.due_at.nulls_last())
        self.habits = SqlRepository(session, Habit, Habit.time)
        self.products = SqlRepository(session, Product, Product.expires_on)
        self.logs = SqlHabitLogRepository(session)

    def commit(self) -> None:
        self.session.commit()
