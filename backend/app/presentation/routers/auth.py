from fastapi import APIRouter

from app.presentation.deps import Auth, CurrentUser
from app.presentation.schemas import LoginIn, ProfileIn, RegisterIn, TokenOut, UserOut

router = APIRouter(prefix="/auth", tags=["Kimlik"])


@router.post("/register", response_model=TokenOut, status_code=201)
def register(body: RegisterIn, auth: Auth):
    return {"token": auth.register(body.email, body.password, body.name, body.timezone)}


@router.post("/login", response_model=TokenOut)
def login(body: LoginIn, auth: Auth):
    return {"token": auth.login(body.email, body.password)}


@router.get("/me", response_model=UserOut)
def me(user: CurrentUser):
    return user


@router.put("/me", response_model=UserOut)
def update_me(body: ProfileIn, user: CurrentUser, auth: Auth):
    return auth.update_profile(user, body.name, body.timezone)
