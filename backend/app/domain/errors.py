class DomainError(Exception):
    """Kullanıcıya gösterilebilecek iş kuralı hatası."""


class NotFound(DomainError):
    pass


class EmailTaken(DomainError):
    pass


class InvalidCredentials(DomainError):
    pass
