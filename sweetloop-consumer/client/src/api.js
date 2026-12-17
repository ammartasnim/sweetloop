async function j(url, opt) {
  const r = await fetch(url, opt);
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error(d.error || "Something went wrong");
    e.data = d;
    throw e;
  }
  return d;
}

export const getMenu = () => j("/api/menu");
export const getRecipe = (id) => j("/api/recipes/" + encodeURIComponent(id));
export const getStaff = (p) => j("/api/staff/availability?" + new URLSearchParams(p));
export const getOrder = (id) => j("/api/orders/" + encodeURIComponent(id));
export const placeOrder = (o) =>
  j("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) });
export const getAgentIngredients = () => j("/api/agent/ingredients");
export const getAgentRecipes = () => j("/api/agent/recipes");
export const addAgentRecipe = (r) =>
  j("/api/agent/recipes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(r) });
export const getQuote = (q) =>
  j("/api/devis", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(q) });
