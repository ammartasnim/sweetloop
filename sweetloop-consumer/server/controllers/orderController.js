import { esb } from "../models/esbModel.js";
import { getOrder, saveOrder } from "../models/orderModel.js";
import { rawRecipes } from "../models/recipeModel.js";
import { driversFor } from "./quoteController.js";

function endTime(time) {
  const [h, m] = String(time).split(":").map(Number);
  const hr = ((h || 0) + 4) % 24;
  return String(hr).padStart(2, "0") + ":" + String(m || 0).padStart(2, "0");
}

export async function placeOrder(req, res) {
  const b = req.body || {};
  const guests = Number(b.guests);
  const items = b.items || {};
  const servers = Math.max(1, Number(b.servers) || 1);
  const bartenders = Math.max(0, Number(b.bartenders) || 0);

  if (!b.name?.trim() || !/@/.test(b.email || "") || !b.date || !b.time ||
      !b.addr?.trim() || !(guests > 0) || !Object.keys(items).length) {
    return res.status(422).json({ error: "Please complete all required fields and pick at least one treat." });
  }

  // No past event dates.
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const eventDay = new Date(b.date + "T00:00:00");
  if (Number.isNaN(eventDay.getTime()) || eventDay < today) {
    return res.status(422).json({ error: "Please choose today or a future date." });
  }

  const steps = [
    { t: "Reserving ingredients", sub: "", st: "run" },
    { t: "Assigning staff", sub: "", st: "wait" },
    { t: "Order confirmed", sub: "", st: "wait" }
  ];

  try {
    const catalog = await rawRecipes();
    const lines = new Map();
    let sub = 0;
    let treatCount = 0;

    for (const [id, qty] of Object.entries(items)) {
      const rec = catalog.find((r) => r.id === Number(id));
      if (!rec) throw new Error("Recipe " + id + " was not found");
      for (const i of rec.ingredients) {
        const q = (i.stockQuantity || i.quantity || 0) * Number(qty);
        const old = lines.get(i.ingredientId) || { ingredientId: i.ingredientId, quantity: 0 };
        old.quantity += q;
        lines.set(i.ingredientId, old);
      }
      sub += rec.price * Number(qty);
      treatCount += Number(qty);
    }

    const drivers = driversFor(guests, treatCount);
    const floorLeaders = guests > 50 ? 1 : 0;

    const order = {
      id: "SL-" + String(Date.now()).slice(-6),
      at: new Date().toISOString(),
      stage: 3,
      name: b.name.trim(),
      email: b.email.trim(),
      guests,
      date: b.date,
      time: b.time,
      addr: b.addr.trim(),
      note: b.note || "",
      servers, drivers, bartenders, floorLeaders, items, sub,
      pricing: b.pricing
        ? {
            montantHT: Number(b.pricing.montantHT) || 0,
            montantTTC: Number(b.pricing.montantTTC) || 0,
            breakdown: b.pricing.breakdown || {}
          }
        : null,
      status: "PENDING",
      assignedCount: 0,
      reservationStatus: "PENDING"
    };

    const body = await esb("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: order.id,
        date: b.date,
        shiftDate: b.date,
        startTime: b.time,
        endTime: endTime(b.time),
        servers,
        drivers,
        bartenders,
        floorLeaders,
        lines: [...lines.values()]
      })
    });

    order.reservationStatus = body.reservationStatus || "RESERVED";
    order.status = body.status || "CONFIRMED";
    order.assignedCount = (body.assignedStaff || []).length;

    steps[0].st = "ok";
    steps[1].st = "ok";
    steps[2].st = "ok";
    saveOrder(order);
    res.status(201).json({ order, steps });
  } catch (e) {
    steps[0].st = "bad";
    steps[2].st = "bad";
    res.status(409).json({ error: e.message, steps });
  }
}

export function getOrderById(req, res) {
  const o = getOrder(req.params.id);
  if (!o) return res.status(404).json({ error: "We couldn't find that order number." });
  res.json({ ...o, stage: 3 });
}