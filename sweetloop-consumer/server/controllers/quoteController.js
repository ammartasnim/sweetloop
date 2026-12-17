import { esb } from "../models/esbModel.js";

// Roles/pricing used for the quote. The actual staffing assignment is handled by
// the ESB -> Staffing service; this just asks DevisFacturation for HT/TTC.
const ROLE_COST = { SERVER: 25, DRIVER: 20, BARTENDER: 30, FLOOR_LEADER: 40 };

export function driversFor(guests, treatCount) {
  const g = Math.max(0, Number(guests) || 0);
  const t = Math.max(0, Number(treatCount) || 0);
  // 1 driver is enough for normal orders; big events need a second.
  return (g >= 80 || t >= 8) ? 2 : 1;
}

export async function getQuote(req, res) {
  const b = req.body || {};
  const guests = Number(b.guests) || 0;
  const servers = Math.max(1, Number(b.servers) || 1);
  const bartenders = Math.max(0, Number(b.bartenders) || 0);
  const treats = Math.max(0, Number(b.treats) || 0); // money amount (for DevisFacturation)
  const treatCount = Math.max(0, Number(b.treatCount) || 0); // number of items (for driver rule)
  const drivers = Math.max(1, Number(b.drivers) || driversFor(guests, treatCount));
  const floorLeaders = guests > 50 ? 1 : 0;

  const staff = [
    ...(treats > 0 ? [{ role: "TREATS", salary: treats }] : []),
    ...Array.from({ length: servers }, () => ({ role: "SERVER", salary: ROLE_COST.SERVER })),
    ...Array.from({ length: drivers }, () => ({ role: "DRIVER", salary: ROLE_COST.DRIVER })),
    ...Array.from({ length: bartenders }, () => ({ role: "BARTENDER", salary: ROLE_COST.BARTENDER })),
    ...Array.from({ length: floorLeaders }, () => ({ role: "FLOOR_LEADER", salary: ROLE_COST.FLOOR_LEADER }))
  ];

  try {
    const body = await esb("/api/devis", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderid: "QUOTE", nbinvites: guests, staff })
    });
    res.json({ ...body, drivers, floorLeaders, servers, bartenders });
  } catch (e) {
    res.status(502).json({ error: "Quote unavailable: " + e.message, detail: e.data || null });
  }
}