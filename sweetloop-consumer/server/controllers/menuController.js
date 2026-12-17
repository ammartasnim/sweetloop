import { enrich, menu, visibleRecipes } from "../models/recipeModel.js";

export async function getMenu(_req, res) {
  try {
    res.json(await menu());
  } catch (e) {
    res.status(502).json({ error: "Recipe catalog unavailable: " + e.message });
  }
}

export async function getRecipe(req, res) {
  try {
    const list = await visibleRecipes();
    const one = list.find((r) => r.id === Number(req.params.id));
    if (!one) return res.status(404).json({ error: "Recipe not found" });
    res.json(await enrich(one));
  } catch (e) {
    res.status(502).json({ error: "Recipe catalog unavailable: " + e.message });
  }
}
