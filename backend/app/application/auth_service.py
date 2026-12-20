from app.domain.entities import User
from app.domain.errors import EmailTaken, InvalidCredentials
from app.domain.ports import PasswordHasher, TokenService, UnitOfWork


class AuthService:
    def __init__(self, uow: UnitOfWork, hasher: PasswordHasher, tokens: TokenService):
        self.uow, self.hasher, self.tokens = uow, hasher, tokens

    def register(self, email: str, password: str, name: str, timezone: str) -> str:
        email = email.lower()
        if self.uow.users.by_email(email):
            raise EmailTaken("Bu e-posta adresi zaten kayıtlı.")
        user = User(
            email=email, password_hash=self.hasher.hash(password), name=name, timezone=timezone
        )
        self.uow.users.add(user)
        self.uow.commit()
        return self.tokens.issue(user.id)

    def login(self, email: str, password: str) -> str:
        user = self.uow.users.by_email(email.lower())
        if not user or not self.hasher.verify(password, user.password_hash):
            raise InvalidCredentials("E-posta veya şifre hatalı.")
        return self.tokens.issue(user.id)

    def update_profile(self, user: User, name: str, timezone: str) -> User:
        user.name, user.timezone = name, timezone
        self.uow.commit()
        return user

    def authenticate(self, token: str) -> User:
        user_id = self.tokens.verify(token)
        user = self.uow.users.get(user_id) if user_id is not None else None
        if not user:
            raise InvalidCredentials("Oturum geçersiz, tekrar giriş yap.")
        return user
