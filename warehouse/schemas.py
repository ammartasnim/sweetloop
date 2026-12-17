# No Java equivalent: these describe the JSON going IN and OUT of the API.
# FastAPI uses them to validate requests automatically (wrong type -> error 422).

from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict


class IngredientCreate(BaseModel):
    name: str = Field(min_length=1)
    unit: str
    min_threshold: float = Field(default=0, ge=0)
    reorder_quantity: float = Field(default=0, ge=0)


class IngredientUpdate(BaseModel):
    name: Optional[str] = None
    unit: Optional[str] = None
    min_threshold: Optional[float] = Field(default=None, ge=0)
    reorder_quantity: Optional[float] = Field(default=None, ge=0)


class IngredientOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    unit: str
    min_threshold: float
    reorder_quantity: float


class IngredientStock(IngredientOut):
    total_stock: float
    reserved_stock: float    # held for orders, not yet picked up
    available_stock: float   # total - reserved = what can still be reserved
    low_stock: bool          # available < min_threshold


class BatchCreate(BaseModel):
    supplier: str
    quantity: float = Field(gt=0)
    expiry_date: date
    received_date: Optional[date] = None


class BatchOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    ingredient_id: int
    supplier: str
    quantity: float
    received_date: date
    expiry_date: date


class ReservationItem(BaseModel):
    ingredient_id: int
    quantity: float = Field(gt=0)


class ReservationCreate(BaseModel):
    order_id: str = Field(min_length=1)
    items: list[ReservationItem] = Field(min_length=1)


class ReservationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    order_id: str
    ingredient_id: int
    quantity: float
    status: str
    created_at: datetime


class PurchaseOrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    ingredient_id: int
    quantity: float
    status: str
    supplier: Optional[str]
    created_at: datetime
    received_at: Optional[datetime]


class PurchaseOrderSend(BaseModel):
    supplier: str = Field(min_length=1)


class PurchaseOrderReceive(BaseModel):
    expiry_date: date                                   # needed to create the batch
    quantity: Optional[float] = Field(default=None, gt=0)  # actually delivered (default: ordered quantity)


class RestockAlert(BaseModel):
    ingredient_id: int
    name: str
    unit: str
    available_stock: float
    min_threshold: float
    suggested_quantity: float
    purchase_order_id: Optional[int]
    purchase_order_status: Optional[str]
