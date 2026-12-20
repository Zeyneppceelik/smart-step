"""Bağımlılık enjeksiyonu: servislerin somut altyapıyla birleştiği yer."""
from typing import Annotated

from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.application.assistant_service import AssistantService
from app.application.auth_service import AuthService
from app.application.habit_service import HabitService
from app.application.product_service import ProductService
from app.application.sample_service import SampleService
from app.application.task_service import TaskService
from app.domain.entities import User
from app.domain.errors import InvalidCredentials
from app.infrastructure.repositories import SqlUnitOfWork


def get_uow(request: Request):
    with request.app.state.session_factory() as session:
        yield SqlUnitOfWork(session)


Uow = Annotated[SqlUnitOfWork, Depends(get_uow)]


def get_auth(request: Request, uow: Uow) -> AuthService:
    return AuthService(uow, request.app.state.hasher, request.app.state.tokens)


Auth = Annotated[AuthService, Depends(get_auth)]
Bearer = Annotated[HTTPAuthorizationCredentials | None, Depends(HTTPBearer(auto_error=False))]


def get_user(auth: Auth, credentials: Bearer) -> User:
    if not credentials:
        raise InvalidCredentials("Giriş yapman gerekiyor.")
    return auth.authenticate(credentials.credentials)


CurrentUser = Annotated[User, Depends(get_user)]


def _provide(service):
    def provider(uow: Uow, user: CurrentUser):
        return service(uow, user)

    return Depends(provider)


Tasks = Annotated[TaskService, _provide(TaskService)]
Habits = Annotated[HabitService, _provide(HabitService)]
Products = Annotated[ProductService, _provide(ProductService)]
Assistant = Annotated[AssistantService, _provide(AssistantService)]
Samples = Annotated[SampleService, _provide(SampleService)]
