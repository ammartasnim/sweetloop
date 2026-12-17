# Equivalent of Produit.java (@Entity): these classes ARE the database tables.
from datetime import date, datetime
from typing import Optional
from sqlalchemy import String, Float, Date, DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from database import Base

# The 3 possible states of a reservation
RESERVED = "RESERVED"      # stock is held for an order, not yet deducted
CONSUMED = "CONSUMED"      # bakery picked it up, stock permanently deducted
CANCELLED = "CANCELLED"    # order cancelled, stock released

# The 3 possible states of a purchase order (restock request to a supplier)
PO_OPEN = "OPEN"           # created automatically, not yet sent to the supplier
PO_ORDERED = "ORDERED"     # sent to the supplier, waiting for delivery
PO_RECEIVED = "RECEIVED"   # delivery arrived, stock was added


class Ingredient(Base):
    __tablename__ = "ingredients"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(100), unique=True)
    unit: Mapped[str] = mapped_column(String(20))        # kg, L, unit...
    min_threshold: Mapped[float] = mapped_column(Float, default=0)  # low-stock alert level
    reorder_quantity: Mapped[float] = mapped_column(Float, default=0)  # how much to order (0 = automatic)

    batches: Mapped[list["Batch"]] = relationship(
        back_populates="ingredient", cascade="all, delete-orphan"
    )
    reservations: Mapped[list["Reservation"]] = relationship(
        back_populates="ingredient", cascade="all, delete-orphan"
    )
    purchase_orders: Mapped[list["PurchaseOrder"]] = relationship(
        back_populates="ingredient", cascade="all, delete-orphan"
    )


class Batch(Base):
    __tablename__ = "batches"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    ingredient_id: Mapped[int] = mapped_column(ForeignKey("ingredients.id"))
    supplier: Mapped[str] = mapped_column(String(100))
    quantity: Mapped[float] = mapped_column(Float)
    received_date: Mapped[date] = mapped_column(Date, default=date.today)
    expiry_date: Mapped[date] = mapped_column(Date)

    ingredient: Mapped["Ingredient"] = relationship(back_populates="batches")


class Reservation(Base):
    __tablename__ = "reservations"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    order_id: Mapped[str] = mapped_column(String(100), index=True)  # id coming from the main app
    ingredient_id: Mapped[int] = mapped_column(ForeignKey("ingredients.id"))
    quantity: Mapped[float] = mapped_column(Float)
    status: Mapped[str] = mapped_column(String(20), default=RESERVED)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.now)

    ingredient: Mapped["Ingredient"] = relationship(back_populates="reservations")


class PurchaseOrder(Base):
    __tablename__ = "purchase_orders"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    ingredient_id: Mapped[int] = mapped_column(ForeignKey("ingredients.id"))
    quantity: Mapped[float] = mapped_column(Float)
    status: Mapped[str] = mapped_column(String(20), default=PO_OPEN)
    supplier: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.now)
    received_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)

    ingredient: Mapped["Ingredient"] = relationship(back_populates="purchase_orders")
