import { esb } from "../models/esbModel.js";

export async function getStaffAvailability(req, res) {
  const q = new URLSearchParams(req.query).toString();
  try {
    res.json(await esb("/api/staff/availability?" + q));
  } catch {
    // Keep the UI usable if staffing is down: show 0 available, not a crash.
    const role = String(req.query.role || "").toUpperCase();
    res.json({ role, availableCount: 0 });
  }
}
