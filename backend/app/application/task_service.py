from dataclasses import dataclass
from datetime import datetime

from app.domain.entities import Priority, Task

from .base import UserService


@dataclass(frozen=True)
class TaskData:
    title: str
    notes: str = ""
    due_at: datetime | None = None
    priority: Priority = Priority.NORMAL
    label: str = ""


class TaskService(UserService):
    def list(self) -> list[Task]:
        return self.uow.tasks.list(self.user.id)

    def create(self, data: TaskData) -> Task:
        task = Task(user_id=self.user.id, **vars(data))
        self.uow.tasks.add(task)
        self.uow.commit()
        return task

    def update(self, task_id: int, data: TaskData) -> Task:
        task = self._require(self.uow.tasks, task_id)
        for field, value in vars(data).items():
            setattr(task, field, value)
        self.uow.commit()
        return task

    def set_done(self, task_id: int, done: bool) -> Task:
        task = self._require(self.uow.tasks, task_id)
        if done != bool(task.completed_at):
            task.completed_at = self.now if done else None
            self.uow.commit()
        return task

    def delete(self, task_id: int) -> None:
        self._remove(self.uow.tasks, task_id)
