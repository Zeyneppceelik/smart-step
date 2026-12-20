from fastapi import APIRouter

from app.application.task_service import TaskData
from app.presentation.deps import Tasks
from app.presentation.schemas import DoneIn, TaskIn, TaskOut

router = APIRouter(prefix="/tasks", tags=["Görevler"])


@router.get("", response_model=list[TaskOut])
def list_tasks(service: Tasks):
    return service.list()


@router.post("", response_model=TaskOut, status_code=201)
def create_task(body: TaskIn, service: Tasks):
    return service.create(TaskData(**body.model_dump()))


@router.put("/{task_id}", response_model=TaskOut)
def update_task(task_id: int, body: TaskIn, service: Tasks):
    return service.update(task_id, TaskData(**body.model_dump()))


@router.put("/{task_id}/done", response_model=TaskOut)
def set_done(task_id: int, body: DoneIn, service: Tasks):
    return service.set_done(task_id, body.done)


@router.delete("/{task_id}", status_code=204)
def delete_task(task_id: int, service: Tasks):
    service.delete(task_id)
