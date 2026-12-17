# Equivalent of Ressources.java + the Application class: the endpoints.
from datetime import date, datetime, timedelta
from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from starlette.exceptions import HTTPException as StarletteHTTPException

import models, schemas
from database import engine, get_db

# Creates the tables if they don't exist (like ddl-auto=update in Spring)
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Warehouse & Inventory Service")


# ---------- error handling ----------
# Every error is returned with HTTP 200 so the caller reads the payload instead
# of the status code. The original status is kept in "status_code".
def error_response(message: str, status_code: int, details=None) -> JSONResponse:
    body = {
        "success": False,
        "is_error": True,
        "status_code": status_code,
        "message": message,
    }
    if details is not None:
        body["details"] = details
    return JSONResponse(status_code=200, content=body)


@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    return error_response(str(exc.detail), exc.status_code)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return error_response("Validation error", 422, jsonable_encoder(exc.errors()))

PREFIX = "/service"  # so URLs look like http://localhost:8001/service/ingredients


# ---------- helpers ----------
def get_ingredient_or_404(db: Session, ingredient_id: int) -> models.Ingredient:
    ingredient = db.get(models.Ingredient, ingredient_id)
    if ingredient is None:
        raise HTTPException(status_code=404, detail="Ingredient not found")
    return ingredient


def valid_batches(ingredient: models.Ingredient):
    """Batches that are not expired and still have quantity."""
    today = date.today()
    return [b for b in ingredient.batches if b.expiry_date >= today and b.quantity > 0]


def to_stock(ingredient: models.Ingredient) -> dict:
    total = sum(b.quantity for b in valid_batches(ingredient))
    reserved = sum(r.quantity for r in ingredient.reservations
                   if r.status == models.RESERVED)
    available = total - reserved
    return {
        "id": ingredient.id,
        "name": ingredient.name,
        "unit": ingredient.unit,
        "min_threshold": ingredient.min_threshold,
        "reorder_quantity": ingredient.reorder_quantity,
        "total_stock": total,
        "reserved_stock": reserved,
        "available_stock": available,
        "low_stock": available < ingredient.min_threshold,
    }


def suggested_quantity(ingredient: models.Ingredient, available: float) -> float:
    """How much to order: the configured reorder_quantity, or by default
    enough to get back to twice the minimum threshold."""
    if ingredient.reorder_quantity > 0:
        return ingredient.reorder_quantity
    return ingredient.min_threshold * 2 - available


def open_purchase_order(ingredient: models.Ingredient):
    """The purchase order still in progress for this ingredient (if any)."""
    for po in ingredient.purchase_orders:
        if po.status in (models.PO_OPEN, models.PO_ORDERED):
            return po
    return None


def create_po_if_needed(db: Session, ingredient: models.Ingredient):
    """Creates an OPEN purchase order if stock is low AND none is already in progress."""
    stock = to_stock(ingredient)
    if not stock["low_stock"] or open_purchase_order(ingredient):
        return None
    po = models.PurchaseOrder(
        ingredient_id=ingredient.id,
        quantity=suggested_quantity(ingredient, stock["available_stock"]),
    )
    db.add(po)
    return po


# ---------- INGREDIENTS (CRUD) ----------
@app.post(f"{PREFIX}/ingredients", response_model=schemas.IngredientOut, status_code=201)
def create_ingredient(data: schemas.IngredientCreate, db: Session = Depends(get_db)):
    if db.query(models.Ingredient).filter_by(name=data.name).first():
        raise HTTPException(status_code=409, detail="Ingredient already exists")
    ingredient = models.Ingredient(**data.model_dump())
    db.add(ingredient)
    db.commit()
    db.refresh(ingredient)
    return ingredient


@app.get(f"{PREFIX}/ingredients", response_model=list[schemas.IngredientStock])
def list_ingredients(db: Session = Depends(get_db)):
    return [to_stock(i) for i in db.query(models.Ingredient).all()]


@app.get(f"{PREFIX}/ingredients/low-stock", response_model=list[schemas.IngredientStock])
def list_low_stock(db: Session = Depends(get_db)):
    stocks = [to_stock(i) for i in db.query(models.Ingredient).all()]
    return [s for s in stocks if s["low_stock"]]


@app.get(f"{PREFIX}/ingredients/{{ingredient_id}}", response_model=schemas.IngredientStock)
def get_ingredient(ingredient_id: int, db: Session = Depends(get_db)):
    return to_stock(get_ingredient_or_404(db, ingredient_id))


@app.put(f"{PREFIX}/ingredients/{{ingredient_id}}", response_model=schemas.IngredientOut)
def update_ingredient(ingredient_id: int, data: schemas.IngredientUpdate,
                      db: Session = Depends(get_db)):
    ingredient = get_ingredient_or_404(db, ingredient_id)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(ingredient, field, value)
    db.commit()
    db.refresh(ingredient)
    return ingredient


@app.delete(f"{PREFIX}/ingredients/{{ingredient_id}}", status_code=204)
def delete_ingredient(ingredient_id: int, db: Session = Depends(get_db)):
    db.delete(get_ingredient_or_404(db, ingredient_id))
    db.commit()


# ---------- BATCHES (supplier deliveries with expiry date) ----------
@app.post(f"{PREFIX}/ingredients/{{ingredient_id}}/batches",
          response_model=schemas.BatchOut, status_code=201)
def add_batch(ingredient_id: int, data: schemas.BatchCreate, db: Session = Depends(get_db)):
    get_ingredient_or_404(db, ingredient_id)
    batch = models.Batch(
        ingredient_id=ingredient_id,
        supplier=data.supplier,
        quantity=data.quantity,
        expiry_date=data.expiry_date,
        received_date=data.received_date or date.today(),
    )
    db.add(batch)
    db.commit()
    db.refresh(batch)
    return batch


@app.get(f"{PREFIX}/ingredients/{{ingredient_id}}/batches", response_model=list[schemas.BatchOut])
def list_batches(ingredient_id: int, db: Session = Depends(get_db)):
    return get_ingredient_or_404(db, ingredient_id).batches


@app.get(f"{PREFIX}/batches/near-expiry", response_model=list[schemas.BatchOut])
def near_expiry(days: int = 3, db: Session = Depends(get_db)):
    """Batches expiring within `days` days (and not yet expired)."""
    today = date.today()
    limit = today + timedelta(days=days)
    return (db.query(models.Batch)
            .filter(models.Batch.expiry_date >= today,
                    models.Batch.expiry_date <= limit,
                    models.Batch.quantity > 0)
            .order_by(models.Batch.expiry_date).all())


@app.delete(f"{PREFIX}/batches/{{batch_id}}", status_code=204)
def delete_batch(batch_id: int, db: Session = Depends(get_db)):
    batch = db.get(models.Batch, batch_id)
    if batch is None:
        raise HTTPException(status_code=404, detail="Batch not found")
    db.delete(batch)
    db.commit()


# ---------- RESERVATIONS (order lifecycle: reserve -> consume OR cancel) ----------
def get_order_reservations(db: Session, order_id: str) -> list[models.Reservation]:
    reservations = db.query(models.Reservation).filter_by(order_id=order_id).all()
    if not reservations:
        raise HTTPException(status_code=404, detail="No reservation found for this order")
    return reservations


@app.post(f"{PREFIX}/reservations", response_model=list[schemas.ReservationOut], status_code=201)
def create_reservation(data: schemas.ReservationCreate, db: Session = Depends(get_db)):
    """STEP 1 - Hold ingredients for an order. Nothing is deducted yet,
    but other orders can no longer reserve this stock. All-or-nothing."""
    already = (db.query(models.Reservation)
               .filter(models.Reservation.order_id == data.order_id,
                       models.Reservation.status.in_([models.RESERVED, models.CONSUMED]))
               .first())
    if already:
        raise HTTPException(status_code=409, detail="This order already has a reservation")

    # If the same ingredient appears twice in the order, add the quantities together
    needed: dict[int, float] = {}
    for item in data.items:
        needed[item.ingredient_id] = needed.get(item.ingredient_id, 0) + item.quantity

    # Check EVERYTHING first, so we never reserve only half of an order
    for ingredient_id, quantity in needed.items():
        ingredient = get_ingredient_or_404(db, ingredient_id)
        available = to_stock(ingredient)["available_stock"]
        if available < quantity:
            raise HTTPException(
                status_code=409,
                detail=f"Not enough {ingredient.name}: requested {quantity}, available {available}",
            )

    created = [models.Reservation(order_id=data.order_id, ingredient_id=i, quantity=q)
               for i, q in needed.items()]
    db.add_all(created)
    db.commit()

    # Autonomous restocking: if this reservation pushed an ingredient under its
    # threshold, the warehouse creates its own purchase order.
    for ingredient_id in needed:
        create_po_if_needed(db, db.get(models.Ingredient, ingredient_id))
    db.commit()

    for r in created:
        db.refresh(r)
    return created


@app.get(f"{PREFIX}/reservations/{{order_id}}", response_model=list[schemas.ReservationOut])
def get_reservation(order_id: str, db: Session = Depends(get_db)):
    return get_order_reservations(db, order_id)


@app.post(f"{PREFIX}/reservations/{{order_id}}/consume", response_model=list[schemas.ReservationOut])
def consume_reservation(order_id: str, db: Session = Depends(get_db)):
    """STEP 2a - The bakery picked up the ingredients: permanently deduct them
    from the batches (those expiring first are used first)."""
    active = [r for r in get_order_reservations(db, order_id) if r.status == models.RESERVED]
    if not active:
        raise HTTPException(status_code=409, detail="Nothing to consume (already consumed or cancelled)")

    # Check first: a batch may have expired since the reservation was made
    for r in active:
        physical = sum(b.quantity for b in valid_batches(r.ingredient))
        if physical < r.quantity:
            raise HTTPException(
                status_code=409,
                detail=f"Not enough usable {r.ingredient.name} in stock (some may have expired)",
            )

    for r in active:
        remaining = r.quantity
        for batch in sorted(valid_batches(r.ingredient), key=lambda b: b.expiry_date):
            take = min(batch.quantity, remaining)
            batch.quantity -= take
            remaining -= take
            if remaining == 0:
                break
        r.status = models.CONSUMED
    db.commit()
    return active


@app.post(f"{PREFIX}/reservations/{{order_id}}/cancel", response_model=list[schemas.ReservationOut])
def cancel_reservation(order_id: str, db: Session = Depends(get_db)):
    """STEP 2b - Order cancelled: release the held stock so others can reserve it."""
    active = [r for r in get_order_reservations(db, order_id) if r.status == models.RESERVED]
    if not active:
        raise HTTPException(status_code=409, detail="Nothing to cancel (already consumed or cancelled)")
    for r in active:
        r.status = models.CANCELLED
    db.commit()
    return active


# ---------- RESTOCKING (the warehouse manages its own supply) ----------
@app.get(f"{PREFIX}/restock-alerts", response_model=list[schemas.RestockAlert])
def restock_alerts(db: Session = Depends(get_db)):
    """Read-only: ingredients under their minimum, with a suggested quantity
    and the purchase order already linked to them (if any)."""
    alerts = []
    for ingredient in db.query(models.Ingredient).all():
        stock = to_stock(ingredient)
        if stock["low_stock"]:
            po = open_purchase_order(ingredient)
            alerts.append({
                "ingredient_id": ingredient.id,
                "name": ingredient.name,
                "unit": ingredient.unit,
                "available_stock": stock["available_stock"],
                "min_threshold": ingredient.min_threshold,
                "suggested_quantity": suggested_quantity(ingredient, stock["available_stock"]),
                "purchase_order_id": po.id if po else None,
                "purchase_order_status": po.status if po else None,
            })
    return alerts


@app.post(f"{PREFIX}/purchase-orders/generate",
          response_model=list[schemas.PurchaseOrderOut], status_code=201)
def generate_purchase_orders(db: Session = Depends(get_db)):
    """Creates the missing purchase orders for ALL low ingredients. Useful because
    stock can also drop on its own (batches expiring), not only through reservations."""
    created = []
    for ingredient in db.query(models.Ingredient).all():
        po = create_po_if_needed(db, ingredient)
        if po:
            created.append(po)
    db.commit()
    for po in created:
        db.refresh(po)
    return created


@app.get(f"{PREFIX}/purchase-orders", response_model=list[schemas.PurchaseOrderOut])
def list_purchase_orders(status: str | None = None, db: Session = Depends(get_db)):
    query = db.query(models.PurchaseOrder)
    if status:
        query = query.filter(models.PurchaseOrder.status == status.upper())
    return query.order_by(models.PurchaseOrder.id).all()


def get_po_or_404(db: Session, po_id: int) -> models.PurchaseOrder:
    po = db.get(models.PurchaseOrder, po_id)
    if po is None:
        raise HTTPException(status_code=404, detail="Purchase order not found")
    return po


@app.post(f"{PREFIX}/purchase-orders/{{po_id}}/order", response_model=schemas.PurchaseOrderOut)
def send_purchase_order(po_id: int, data: schemas.PurchaseOrderSend, db: Session = Depends(get_db)):
    """OPEN -> ORDERED: the manager sent the order to a supplier."""
    po = get_po_or_404(db, po_id)
    if po.status != models.PO_OPEN:
        raise HTTPException(status_code=409, detail=f"Order is {po.status}, only OPEN orders can be sent")
    po.status = models.PO_ORDERED
    po.supplier = data.supplier
    db.commit()
    db.refresh(po)
    return po


@app.post(f"{PREFIX}/purchase-orders/{{po_id}}/receive", response_model=schemas.PurchaseOrderOut)
def receive_purchase_order(po_id: int, data: schemas.PurchaseOrderReceive,
                           db: Session = Depends(get_db)):
    """ORDERED -> RECEIVED: the delivery arrived. A new batch is created,
    so the stock goes up."""
    po = get_po_or_404(db, po_id)
    if po.status != models.PO_ORDERED:
        raise HTTPException(status_code=409, detail=f"Order is {po.status}, only ORDERED orders can be received")
    db.add(models.Batch(
        ingredient_id=po.ingredient_id,
        supplier=po.supplier,
        quantity=data.quantity or po.quantity,
        expiry_date=data.expiry_date,
    ))
    po.status = models.PO_RECEIVED
    po.received_at = datetime.now()
    db.commit()
    db.refresh(po)
    return po
