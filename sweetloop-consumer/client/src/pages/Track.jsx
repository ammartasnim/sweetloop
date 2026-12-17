import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getOrder } from "../api.js";
import RecipeIcon from "../components/RecipeIcon.jsx";

const STAGES = ["Order received", "Ingredients reserved", "Staff assigned", "Baking"];
const round2 = (n) => Math.round(Number(n) * 100) / 100;

function readIds() {
  try {
    const v = JSON.parse(localStorage.getItem("sl_ids") || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

// Prefer the quote saved with the order. Older orders fall back to the same
// simple rates used by DevisFacturation so the history still shows numbers.
function totals(o) {
  const bk = o.pricing?.breakdown || {};
  const treats = Number(bk.treatsCost ?? o.sub ?? 0);
  const servers = Number(bk.serverCost ?? (o.servers || 0) * 25);
  const drivers = Number(bk.driverCost ?? (o.drivers || 0) * 20);
  const bartenders = Number(bk.bartenderCost ?? (o.bartenders || 0) * 30);
  const floorLeader = Number(bk.floorLeaderCost ?? (o.floorLeaders || 0) * 40);
  const surcharge = Number(bk.guestSurcharge ?? ((o.guests || 0) > 100 ? 20 : (o.guests || 0) > 50 ? 10 : 0));
  const ht = o.pricing?.montantHT ?? round2(treats + servers + drivers + bartenders + floorLeader + surcharge);
  const ttc = o.pricing?.montantTTC ?? round2(ht * 1.12);
  return { treats, servers, drivers, bartenders, floorLeader, surcharge, ht, ttc };
}

export default function History({ menu }) {
  const location = useLocation();
  const [ids, setIds] = useState(readIds);
  const [orders, setOrders] = useState([]);
  const [activeId, setActiveId] = useState(location.state?.id || "");
  const [err, setErr] = useState("");

  useEffect(() => {
    const list = readIds();
    setIds(list);
    if (!list.length) { setErr("You have no orders yet."); return; }
    let on = true;
    Promise.all(list.map((id) => getOrder(id).catch(() => null))).then((found) => {
      if (!on) return;
      const ok = found.filter(Boolean);
      setOrders(ok);
      setErr(ok.length ? "" : "Your orders are no longer available. Please place a new one.");
      setActiveId((a) => ok.some((o) => o.id === a) ? a : (ok[0]?.id || ""));
    });
    return () => { on = false; };
  }, []);

  const order = orders.find((o) => o.id === activeId) || orders[0];
  const name = (id) => menu.find((m) => m.id === +id)?.n || "Recipe #" + id;
  const money = (n) => round2(n) + " TND";

  return (
    <>
      <h2>Your orders</h2>

      {ids.length > 1 && (
        <div className="card">
          <h3>Order history</h3>
          <div>
            {orders.map((o) => (
              <button
                key={o.id}
                className={"chip" + (order?.id === o.id ? " on" : "")}
                onClick={() => setActiveId(o.id)}
              >
                {o.id} - {o.date}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="err">{err}</div>

      {order && (
        <>
          <div className="inc" style={{ fontSize: 18, padding: "14px 18px" }}>
            Your order is being prepared
          </div>

          <div className="two">
            <div>
              <div className="card">
                <h3>{order.id}</h3>
                <p style={{ margin: "4px 0 12px" }}>
                  <small>{order.date} at {order.time} - {order.guests} guests</small>
                </p>
                <div className="line"><span>Delivery address</span><span>{order.addr}</span></div>
                <div className="line"><span>Contact</span><span>{order.name} - {order.email}</span></div>
                {order.note && <div className="line"><span>Notes</span><span>{order.note}</span></div>}
                <div className="line"><span>Status</span><span>{order.status}</span></div>
              </div>

              <div className="card">
                <h3>Your cakes</h3>
                {Object.entries(order.items || {}).map(([id, qty]) => (
                  <div className="line" key={id}>
                    <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <RecipeIcon name={name(id)} size={28} /> {name(id)}
                    </span>
                    <span className="q">x {qty}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="card">
                <h3>Staff for your event</h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 10 }}>
                  {[
                    ["Servers", order.servers],
                    ["Drivers", order.drivers],
                    ["Bartenders", order.bartenders || 0],
                    ["Floor leader", order.floorLeaders || 0]
                  ].map(([label, n]) => (
                    <div className="card center" key={label} style={{ margin: 0, padding: 12 }}>
                      <b style={{ fontSize: 26, display: "block" }}>{n}</b>
                      <small>{label}</small>
                    </div>
                  ))}
                </div>
                <small>{order.assignedCount || 0} staff assigned so far.</small>
              </div>

              <div className="card">
                <h3>Order progress</h3>
                <ol>
                  {STAGES.map((label, i) => {
                    const st = i < 3 ? "ok" : i === 3 ? "run" : "wait";
                    return (
                      <li key={label}>
                        <span className={"dot " + st}>{st === "ok" ? "OK" : st === "run" ? "..." : ""}</span>
                        <div>{label}</div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="card">
                <h3>Payment</h3>
                {(() => {
                  const t = totals(order);
                  return (
                    <>
                      <div className="line"><span>Cakes</span><span>{money(t.treats)}</span></div>
                      <div className="line"><span>Staff</span><span>{money(t.servers + t.drivers + t.bartenders + t.floorLeader)}</span></div>
                      {t.surcharge > 0 && <div className="line"><span>Large-event surcharge</span><span>{money(t.surcharge)}</span></div>}
                      <div className="line"><span>Total HT</span><span>{money(t.ht)}</span></div>
                      <div className="line tot"><span>Total TTC</span><span>{money(t.ttc)}</span></div>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
