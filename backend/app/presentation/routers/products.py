from fastapi import APIRouter

from app.presentation.deps import Products
from app.presentation.schemas import ProductIn, ProductOut, ProductStatusIn

router = APIRouter(prefix="/products", tags=["Ürünler"])


@router.get("", response_model=list[ProductOut])
def list_products(service: Products):
    return service.list()


@router.post("", response_model=ProductOut, status_code=201)
def create_product(body: ProductIn, service: Products):
    return service.create(body.name, body.quantity, body.expires_on)


@router.put("/{product_id}", response_model=ProductOut)
def update_product(product_id: int, body: ProductIn, service: Products):
    return service.update(product_id, body.name, body.quantity, body.expires_on)


@router.put("/{product_id}/status", response_model=ProductOut)
def set_status(product_id: int, body: ProductStatusIn, service: Products):
    return service.set_status(product_id, body.status)


@router.delete("/{product_id}", status_code=204)
def delete_product(product_id: int, service: Products):
    service.delete(product_id)
