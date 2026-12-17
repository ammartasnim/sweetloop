import { useEffect, useState } from "react";
import { addAgentRecipe, getAgentIngredients, getAgentRecipes } from "../api.js";

const BLANK_ROW = { name: "", quantity: "", unit: "g" };

export default function Agent() {
  const [ingredients, setIngredients] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [form, setForm] = useState({ name: "", price: "", ingredients: [{ ...BLANK_ROW }] });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const [ing, rec] = await Promise.all([getAgentIngredients(), getAgentRecipes()]);
    setIngredients(ing || []);
    setRecipes(rec || []);
  }

  useEffect(() => { load().catch((e) => setErr(e.message)); }, []);

  function setRow(i, key, value) {
    setForm((f) => {
      const rows = f.ingredients.map((r, n) => n === i ? { ...r, [key]: value } : r);
      return { ...f, ingredients: rows };
    });
  }

  function addRow() {
    setForm((f) => ({ ...f, ingredients: [...f.ingredients, { ...BLANK_ROW }] }));
  }

  async function submit(e) {
    e.preventDefault();
    setErr(""); setMsg(""); setBusy(true);
    try {
      const payload = {
        name: form.name,
        price: Number(form.price),
        ingredients: form.ingredients.map((r) => ({
          name: r.name,
          quantity: Number(r.quantity),
          unit: r.unit
        }))
      };
      const created = await addAgentRecipe(payload);
      setMsg(`${created.name} added${created.archived ? " (archived: missing ingredient in warehouse)" : ""}.`);
      setForm({ name: "", price: "", ingredients: [{ ...BLANK_ROW }] });
      await load();
    } catch (e2) {
      setErr(e2.message);
    }
    setBusy(false);
  }

  return (
    <div className="agent">
      <h2>Agent</h2>
      <div className="two">
        <form className="card" onSubmit={submit}>
          <h3>Add recipe</h3>
          <div className="f">
            <div><label>Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><label>Price (TND)</label><input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
          </div>
          <h4>Ingredients</h4>
          {form.ingredients.map((r, i) => (
            <div className="f" key={i} style={{ marginBottom: 10, gridTemplateColumns: "1.5fr 1fr 0.8fr" }}>
              <div>
                <label>Ingredient</label>
                <input list="wh-ingredients" value={r.name} onChange={(e) => setRow(i, "name", e.target.value)} />
              </div>
              <div><label>Quantity</label><input type="number" value={r.quantity} onChange={(e) => setRow(i, "quantity", e.target.value)} /></div>
              <div><label>Unit</label><input value={r.unit} onChange={(e) => setRow(i, "unit", e.target.value)} /></div>
            </div>
          ))}
          <datalist id="wh-ingredients">
            {ingredients.map((i) => <option key={i.id} value={i.name} />)}
          </datalist>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="chip" onClick={addRow}>+ ingredient row</button>
            <button className="btn" disabled={busy}>{busy ? "Adding..." : "Add recipe"}</button>
          </div>
          {msg && <div className="res ok" style={{ marginTop: 10 }}>{msg}</div>}
          {err && <div className="res bad" style={{ marginTop: 10 }}>{err}</div>}
        </form>

        <div>
          <div className="card">
            <h3>Recipes</h3>
            {recipes.map((r) => (
              <div className="line" key={r.id} style={{ alignItems: "flex-start" }}>
                <div>
                  <b>{r.name}</b> <small>{r.price} TND</small>
                  <div><small>
                    {(r.ingredients || []).map((i) => `${i.name} ${i.quantity} ${i.unit}`).join(" / ")}
                  </small></div>
                </div>
                {r.archived ? <span className="tag" style={{ background: "#fde8e8", color: "#9b3d3d" }}>ARCHIVED</span> : <span className="tag">ACTIVE</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
