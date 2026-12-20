from datetime import datetime
from zoneinfo import ZoneInfo

from app.domain.entities import User, utcnow
from app.domain.errors import NotFound
from app.domain.ports import Repository, UnitOfWork


class UserService:
    """Giriş yapmış bir kullanıcı adına çalışan servislerin ortak tabanı."""

    def __init__(self, uow: UnitOfWork, user: User):
        self.uow, self.user = uow, user
        self.now: datetime = utcnow().astimezone(ZoneInfo(user.timezone))

    def _require[T](self, repo: Repository[T], entity_id: int) -> T:
        # Başka kullanıcının kaydı da "bulunamadı" sayılır.
        entity = repo.get(self.user.id, entity_id)
        if entity is None:
            raise NotFound("Kayıt bulunamadı.")
        return entity

    def _remove(self, repo: Repository, entity_id: int) -> None:
        repo.delete(self._require(repo, entity_id))
        self.uow.commit()
