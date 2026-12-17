const nutritionCache = new Map(); // ingredient name -> nutrients + allergens

// USDA FoodData Central. Set USDA_API_KEY in your environment / .env.
const USDA_KEY = process.env.USDA_API_KEY || "";

// USDA does not return allergens, so we infer them from the ingredient name
// and the matched food description. Anything unlisted shows up as unknown.
const ALLERGEN_RULES = {
  Milk: ["milk", "butter", "cream", "cheese", "whey", "casein", "ghee", "yogurt"],
  Eggs: ["egg", "albumin", "meringue", "mayonnaise"],
  Wheat: ["wheat", "flour", "semolina", "gluten", "breadcrumbs"],
  Soy: ["soy", "soya", "tofu", "lecithin"],
  Peanuts: ["peanut"],
  "Tree Nuts": ["almond", "hazelnut", "walnut", "cashew", "pistachio", "pecan"]
};
const NON_DAIRY = ["coconut milk", "almond milk", "oat milk", "soy milk"];

function detectAllergens(name, description = "") {
  const text = (name + " " + description).toLowerCase();
  const found = new Set();
  for (const [allergen, words] of Object.entries(ALLERGEN_RULES)) {
    if (allergen === "Milk" && NON_DAIRY.some((x) => text.includes(x))) continue;
    if (words.some((w) => text.includes(w))) found.add(allergen);
  }
  return [...found];
}

// USDA lookup, cached so we do not call it on every page view.
export async function nutrition(name) {
  const key = String(name).trim().toLowerCase();
  if (nutritionCache.has(key)) return nutritionCache.get(key);

  const empty = { kcal100: null, protein: null, carbs: null, fat: null, fiber: null, sugar: null, sodium: null, allergens: detectAllergens(key, "") };
  if (!USDA_KEY) { nutritionCache.set(key, empty); return empty; }

  const url = new URL("https://api.nal.usda.gov/fdc/v1/foods/search");
  url.searchParams.set("query", key);
  url.searchParams.set("dataType", "Foundation,SR Legacy");
  url.searchParams.set("pageSize", "1");
  url.searchParams.set("api_key", USDA_KEY);

  try {
    const r = await fetch(url);
    const d = await r.json().catch(() => ({}));
    const food = d.foods?.[0];
    const ns = food?.foodNutrients || [];

    const pick = (num, unit) => {
      const n = ns.find((x) => x.nutrientNumber === num && (!unit || x.unitName === unit));
      const v = Number(n?.value);
      return v > 0 ? v : (n && Number.isFinite(v) ? v : null);
    };

    // USDA has two "Energy" rows: 208 = KCAL, 268 = kJ. Only take the KCAL one.
    const kcal = pick("208", "KCAL");
    const value = {
      kcal100: kcal && kcal > 0 ? kcal : null,
      protein: pick("203", "G"),
      carbs: pick("205", "G"),
      fat: pick("204", "G"),
      fiber: pick("291", "G"),
      sugar: pick("269", "G"),
      sodium: pick("307", "MG"),
      allergens: detectAllergens(key, food?.description || "")
    };

    // Only cache real results so a transient failure doesn't stick.
    if (food) nutritionCache.set(key, value);
    return value;
  } catch {
    return empty;
  }
}

export function factor(qty, unit) {
  const u = String(unit || "").toLowerCase();
  if (u === "g" || u === "ml") return Number(qty) / 100;
  if (u === "kg" || u === "l") return Number(qty) * 10;
  return Number(qty) / 100;
}

export function sumNum(vals) {
  if (vals.some((v) => v === null || v === undefined)) return null;
  return vals.reduce((s, v) => s + Number(v), 0);
}
