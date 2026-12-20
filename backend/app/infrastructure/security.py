from datetime import timedelta

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerificationError

from app.domain.entities import utcnow


class Argon2Hasher:
    def __init__(self):
        self._hasher = PasswordHasher()

    def hash(self, password: str) -> str:
        return self._hasher.hash(password)

    def verify(self, password: str, hashed: str) -> bool:
        try:
            return self._hasher.verify(hashed, password)
        except VerificationError:
            return False


class JwtTokenService:
    def __init__(self, secret: str, days: int):
        self.secret, self.days = secret, days

    def issue(self, user_id: int) -> str:
        payload = {"sub": str(user_id), "exp": utcnow() + timedelta(days=self.days)}
        return jwt.encode(payload, self.secret, algorithm="HS256")

    def verify(self, token: str) -> int | None:
        try:
            return int(jwt.decode(token, self.secret, algorithms=["HS256"])["sub"])
        except (jwt.InvalidTokenError, KeyError, ValueError):
            return None
