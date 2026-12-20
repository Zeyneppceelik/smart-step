from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.domain.errors import AccountNotEmpty, DomainError, EmailTaken, InvalidCredentials, NotFound
from app.infrastructure.config import Settings
from app.infrastructure.security import Argon2Hasher, JwtTokenService
from app.infrastructure.tables import prepare_schema
from app.presentation.routers import assistant, auth, habits, products, tasks

STATUS = {NotFound: 404, EmailTaken: 409, AccountNotEmpty: 409, InvalidCredentials: 401}


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or Settings()
    engine = create_engine(settings.database_url, pool_pre_ping=True)

    @asynccontextmanager
    async def lifespan(_: FastAPI):
        prepare_schema(engine)
        yield
        engine.dispose()

    app = FastAPI(title="Smart Step - Akıllı Günlük Yaşam Asistanı", lifespan=lifespan)
    app.state.session_factory = sessionmaker(engine, expire_on_commit=False)
    app.state.hasher = Argon2Hasher()
    app.state.tokens = JwtTokenService(settings.jwt_secret, settings.token_days)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.exception_handler(DomainError)
    def domain_error(_: Request, error: DomainError):
        return JSONResponse({"detail": str(error)}, STATUS.get(type(error), 400))

    for module in (auth, tasks, habits, products, assistant):
        app.include_router(module.router)

    @app.get("/health", tags=["Sistem"])
    def health():
        return {"status": "ok"}

    return app
