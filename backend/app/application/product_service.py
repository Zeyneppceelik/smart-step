from datetime import date

from app.domain.entities import Product, ProductStatus

from .base import UserService


class ProductService(UserService):
    def list(self) -> list[Product]:
        return self.uow.products.list(self.user.id)

    def create(self, name: str, quantity: str, expires_on: date) -> Product:
        product = Product(
            user_id=self.user.id, name=name, quantity=quantity, expires_on=expires_on
        )
        self.uow.products.add(product)
        self.uow.commit()
        return product

    def update(self, product_id: int, name: str, quantity: str, expires_on: date) -> Product:
        product = self._require(self.uow.products, product_id)
        product.name, product.quantity, product.expires_on = name, quantity, expires_on
        self.uow.commit()
        return product

    def set_status(self, product_id: int, status: ProductStatus) -> Product:
        product = self._require(self.uow.products, product_id)
        product.status = status
        product.closed_at = None if status == ProductStatus.ACTIVE else self.now
        self.uow.commit()
        return product

    def delete(self, product_id: int) -> None:
        self._remove(self.uow.products, product_id)
