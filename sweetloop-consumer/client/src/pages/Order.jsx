import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { getQuote, getStaff, placeOrder } from "../api.js";
import RecipeIcon from "../components/RecipeIcon.jsx";

const BLANK = { name: "", email: "", guests: 30, date: "", time: "12:00", addr: "", note: "" };
const ICON = { ok: "OK", bad: "X", run: "...", wait: "" };
const todayStr = () => new Date().toLocaleDateString("en-CA");
const finish = (time) => {
  const [h, m] = String(time).split(":").map(Number);
  return String(((h || 0) + 4) % 24).padStart(2, "0") + ":" + String(m || 0).padStart(2, "0");
};
const options = (n, min = 0) => Array.from({ length: Math.max(0, n - min + 1) }, (_, i) => i + min);
const driversFor = (guests, treats) => ((Number(guests) || 0) >= 80 || (Number(treats) || 0) >= 8 ? 2 : 1);

export default function Order({ menu, cart, add, change, clear }) {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const recipeId = params.get("recipe");
  const [ev, setEv] = useState(BLANK);
  const [staff, setStaff] = useState({ SERVER: 0, BARTENDER: 0 });
  const [servers, setServers] = useState(1);
  const [bartenders, setBartenders] = useState(0);
  const [quote, setQuote] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [result, setResult] = useState(null);
  const set = (k) => (e) => setEv({ ...ev, [k]: e.target.value });

  useEffect(() => {
    if (recipeId) {
      if (!cart[recipeId]) add(Number(recipeId));
      setParams({}, { replace: true });
    }
  }, [recipeId]);

  const ids = Object.keys(cart);
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const byId = (id) => menu.find((m) => m.id === +id);
  const sub = ids.reduce((s, id) => s + (byId(id)?.p || 0) * cart[id], 0);
  const guests = Math.max(0, Number(ev.guests) || 0);
  const drivers = quote?.drivers ?? driversFor(guests, count);
  const floorLeaders = quote?.floorLeaders ?? (guests > 50 ? 1 : 0);

  useEffect(() => {
    if (!ev.date || !ev.time) return;
    const q = { date: ev.date, startTime: ev.time, endTime: finish(ev.time) };
    Promise.all([
      getStaff({ ...q, role: "SERVER" }),
      getStaff({ ...q, role: "BARTENDER" })
    ]).then(([s, b]) => {
      const sn = Number(s.availableCount) || 0;
      const bn = Number(b.availableCount) || 0;
      setStaff({ SERVER: sn, BARTENDER: bn });
      setServers((v) => Math.max(1, Math.min(v || 1, sn || 1)));
      setBartenders((v) => Math.min(v, bn));
    }).catch(() => setStaff({ SERVER: 0, BARTENDER: 0 }));
  }, [ev.date, ev.time]);

  useEffect(() => {
    if (!count) { setQuote(null); return; }
    let on = true;
    getQuote({ guests, servers, bartenders, treats: sub, treatCount: count })
      .then((q) => on && setQuote(q))
      .catch(() => on && setQuote(null));
    return () => { on = false; };
  }, [count, guests, servers, bartenders, sub]);

  const breakdown = quote?.breakdown || {};
  const ht = quote ? Number(quote.montantHT) : 0;
  const ttc = quote ? Number(quote.montantTTC) : 0;
  const serverCost = Number(breakdown.serverCost ?? servers * 25);
  const driverCost = Number(breakdown.driverCost ?? drivers * 20);
  const bartenderCost = Number(breakdown.bartenderCost ?? bartenders * 30);
  const floorLeaderCost = Number(breakdown.floorLeaderCost ?? floorLeaders * 40);
  const guestSurcharge = Number(breakdown.guestSurcharge ?? 0);

  async function submit() {
    if (!ev.name.trim() || !/@/.test(ev.email) || !ev.date || !ev.time || !ev.addr.trim() || !(+ev.guests > 0)) {
      setErr("Please fill in your name, a valid email, guests, date, time and address.");
      return;
    }
    if (ev.date < todayStr()) {
      setErr("Please choose today or a future date.");
      return;
    }
    if (servers < 1) {
      setErr("At least 1 server is required.");
      return;
    }
    setErr(""); setBusy(true); setResult(null);
    try {
      const { order } = await placeOrder({
        ...ev,
        guests: +ev.guests,
        items: cart,
        servers,
        bartenders,
        pricing: quote
      });
      const saved = JSON.parse(localStorage.getItem("sl_ids") || "[]");
      localStorage.setItem("sl_ids", JSON.stringify([order.id, ...saved]));
      clear();
      navigate("/orders", { state: { id: order.id } });
    } catch (e) {
      setResult({ ok: false, message: e.message });
      setBusy(false);
    }
  }

  if (!count && !result)
    return (
      <div className="hero">
        <h2>Your order is empty</h2>
        <p>Add a few treats from the menu to get started.</p>
        <Link className="btn" to="/menu">Browse the menu</Link>
      </div>
    );

  return (
    <>
      <h2>Your order</h2>
      <div className="two">
        <div className="card">
          <h3>Event details</h3>
          <div className="f">
            <div><label htmlFor="name">Name</label><input id="name" value={ev.name} onChange={set("name")} /></div>
            <div><label htmlFor="email">Email</label><input id="email" type="email" value={ev.email} onChange={set("email")} /></div>
            <div><label htmlFor="guests">Guests</label><input id="guests" type="number" min="1" value={ev.guests} onChange={set("guests")} /></div>
            <div><label htmlFor="date">Date</label><input id="date" type="date" min={todayStr()} value={ev.date} onChange={set("date")} /></div>
            <div><label htmlFor="time">Time</label><input id="time" type="time" value={ev.time} onChange={set("time")} /></div>
            <div><label htmlFor="addr">Delivery address</label><input id="addr" value={ev.addr} onChange={set("addr")} /></div>
            <div><label htmlFor="servers">Servers ({staff.SERVER} free, min 1)</label>
              <select id="servers" value={servers} onChange={(e) => setServers(Math.max(1, +e.target.value))}>
                {options(Math.max(staff.SERVER, 1), 1).map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div><label htmlFor="bartenders">Bartenders (optional, {staff.BARTENDER} free)</label>
              <select id="bartenders" value={bartenders} onChange={(e) => setBartenders(+e.target.value)}>
                {options(staff.BARTENDER, 0).map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div className="w"><label htmlFor="note">Notes (optional)</label><textarea id="note" rows="2" value={ev.note} onChange={set("note")} /></div>
          </div>
        </div>

        <div>
          <div className="card">
            <h3>Summary</h3>
            {ids.map((id) => {
              const m = byId(id);
              return m && (
                <div className="line" key={id}>
                  <span style={{ display: "flex", gap: 10, alignItems: "center" }}><RecipeIcon name={m.n} size={34} /><span>{m.n}<br /><small>{m.p} TND per {m.u}</small></span></span>
                  <span className="q">
                    <button className="qb" onClick={() => change(m.id, -1)} aria-label="Fewer">-</button>
                    {cart[id]}
                    <button className="qb" onClick={() => change(m.id, 1)} aria-label="More">+</button>
                  </span>
                </div>
              );
            })}
            <div className="inc">Staff: {servers} server{servers === 1 ? "" : "s"}{bartenders ? ` + ${bartenders} bartender${bartenders === 1 ? "" : "s"}` : ""} + {drivers} driver{drivers === 1 ? "" : "s"}{floorLeaders ? " + 1 floor leader" : ""}</div>
            <div className="line"><span>Treats</span><span>{sub} TND</span></div>
            <div className="line"><span>Servers ({servers} x 25)</span><span>{quote ? serverCost : "..."} TND</span></div>
            <div className="line"><span>Driver &amp; delivery ({drivers} x 20)</span><span>{quote ? driverCost : "..."} TND</span></div>
            {bartenders > 0 && <div className="line"><span>Bartenders ({bartenders} x 30)</span><span>{quote ? bartenderCost : "..."} TND</span></div>}
            {floorLeaders > 0 && <div className="line"><span>Floor leader (1 x 40)</span><span>{quote ? floorLeaderCost : "..."} TND</span></div>}
            {guestSurcharge > 0 && <div className="line"><span>Large-event surcharge</span><span>{guestSurcharge} TND</span></div>}
            <div className="line"><span>Total HT</span><span>{quote ? ht : "..."} TND</span></div>
            <div className="line tot"><span>Total TTC</span><span>{quote ? ttc : "..."} TND</span></div>
            {!quote && count > 0 && <small>Getting quote...</small>}
            <button className="btn full" disabled={busy || !count || !quote} onClick={submit}>{busy ? "Placing your order..." : "Place catering order"}</button>
            <div className="err">{err}</div>
          </div>

          {result && !result.ok && (
            <div className="card">
              <div className="res bad">We couldn't confirm this order: {result.message}.</div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
