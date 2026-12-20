from datetime import datetime

from app.domain.entities import Priority, Task

from .base import UserService


class TaskService(UserService):
    def list(self) -> list[Task]:
        return self.uow.tasks.list(self.user.id)

    def create(
        self, title: str, notes: str, due_at: datetime | None, priority: Priority
    ) -> Task:
        task = Task(
            user_id=self.user.id, title=title, notes=notes, due_at=due_at, priority=priority
        )
        self.uow.tasks.add(task)
        self.uow.commit()
        return task

    def update(
        self,
        task_id: int,
        title: str,
        notes: str,
        due_at: datetime | None,
        priority: Priority,
    ) -> Task:
        task = self._require(self.uow.tasks, task_id)
        task.title, task.notes = title, notes
        task.due_at, task.priority = due_at, priority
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
