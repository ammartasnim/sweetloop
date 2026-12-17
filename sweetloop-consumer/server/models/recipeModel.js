import { esb } from "./esbModel.js";
import { factor, nutrition, sumNum } from "./nutritionModel.js";

export function rawRecipes() {
  return esb("/api/recipes");
}

// Archived recipes stay in the catalog for the agent page but never reach customers.
export function visibleRecipes() {
  return rawRecipes().then((list) => list.filter((r) => !r.archived));
}

// Add kcal + allergens calculated from USDA.
export async function enrich(recipe) {
  const lines = await Promise.all(
    recipe.ingredients.map(async (i) => {
      const n = await nutrition(i.name);
      const f = factor(i.quantity, i.unit);
      const macro = (v) => (v === null || v === undefined ? null : Math.round(v * f * 10) / 10);
      return {
        ...i,
        kcal: n.kcal100 === null ? null : Math.round(n.kcal100 * f),
        protein: macro(n.protein),
        carbs: macro(n.carbs),
        fat: macro(n.fat),
        fiber: macro(n.fiber),
        sugar: macro(n.sugar),
        sodium: macro(n.sodium),
        allergens: n.allergens
      };
    })
  );

  return {
    id: recipe.id,
    n: recipe.name,
    c: "Recipes",
    p: recipe.price,
    u: "recipe",
    k: lines.every((i) => i.kcal !== null) ? lines.reduce((s, i) => s + i.kcal, 0) : null,
    protein: sumNum(lines.map((i) => i.protein)),
    carbs: sumNum(lines.map((i) => i.carbs)),
    fat: sumNum(lines.map((i) => i.fat)),
    fiber: sumNum(lines.map((i) => i.fiber)),
    sugar: sumNum(lines.map((i) => i.sugar)),
    sodium: sumNum(lines.map((i) => i.sodium)),
    a: [...new Set(lines.flatMap((i) => i.allergens))],
    ingredients: lines
  };
}

export async function menu() {
  const list = await visibleRecipes();
  return Promise.all(list.map(enrich));
}

export function toStockKg(quantity, unit) {
  const u = String(unit || "").toLowerCase();
  if (u === "kg" || u === "l") return Number(quantity);
  if (u === "g" || u === "ml") return Number(quantity) / 1000;
  if (u === "piece" || u === "unit") return Number(quantity) * 0.05;
  return Number(quantity) / 1000;
}
