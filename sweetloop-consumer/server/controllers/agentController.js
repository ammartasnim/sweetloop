import { esb } from "../models/esbModel.js";
import { rawRecipes, toStockKg } from "../models/recipeModel.js";

export async function getAgentIngredients(_req, res) {
  try {
    res.json(await esb("/api/ingredients"));
  } catch (e) {
    res.status(502).json({ error: "Warehouse unavailable: " + e.message });
  }
}

export async function getAgentRecipes(_req, res) {
  try {
    res.json(await rawRecipes());
  } catch (e) {
    res.status(502).json({ error: "Recipe catalog unavailable: " + e.message });
  }
}

export async function createAgentRecipe(req, res) {
  const b = req.body || {};
  const name = String(b.name || "").trim();
  const price = Number(b.price);
  const ingredients = Array.isArray(b.ingredients) ? b.ingredients : [];

  if (!name || !(price > 0) || !ingredients.length) {
    return res.status(422).json({ error: "Name, price and at least one ingredient are required." });
  }

  try {
    const warehouse = await esb("/api/ingredients");
    const known = new Map(warehouse.map((i) => [String(i.name).toLowerCase(), i]));
    const lines = [];

    for (const row of ingredients) {
      const ing = known.get(String(row.name || "").trim().toLowerCase());
      if (!ing) continue; // missing in warehouse -> recipe will be archived
      const qty = Number(row.quantity);
      if (!(qty > 0)) return res.status(422).json({ error: "Ingredient quantity must be > 0." });
      lines.push({
        ingredientId: ing.id,
        name: ing.name.toLowerCase(),
        quantity: qty,
        unit: row.unit || "g",
        stockQuantity: Math.round(toStockKg(qty, row.unit || "g") * 1000) / 1000
      });
    }

    const archived = lines.length !== ingredients.length;
    const created = await esb("/api/agent/recipes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, price, ingredients: lines, archived })
    });
    res.status(201).json({ ...created, archived, note: archived ? "Archived: one or more ingredients are not in the warehouse." : "Added to menu." });
  } catch (e) {
    res.status(502).json({ error: "Could not add recipe: " + e.message, detail: e.data || null });
  }
}
