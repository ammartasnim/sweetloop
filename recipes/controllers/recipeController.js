const recipe = require("../model/recipe");

function list(_req, res) {
    res.status(200).json(recipe.findAll());
}

function getOne(req, res) {
    const id = Number(req.params.id);
    if (!id || id <= 0 || !Number.isInteger(id)) {
        return res.status(400).json({ "error": "Validation failed" });
    }
    const recipe_ = recipe.findById(id);
    if (recipe_ == null) {
        return res.status(404).json({ "error": "recipe not found" });
    }
    res.status(200).json(recipe_);
}

function add(req, res) {
    const { name, price, ingredients, archived } = req.body;
    const validIngredients =
        Array.isArray(ingredients) &&
        ingredients.length > 0 &&
        ingredients.every((i) =>
            i && typeof i.name === "string" && i.name.trim() &&
            Number(i.quantity) > 0 &&
            typeof i.unit === "string" && i.unit.trim()
        );

    if (!name || typeof name !== "string" || !name.trim() ||
        typeof price !== "number" || price <= 0 ||
        !validIngredients) {
        return res.status(400).json({ "error": "Validation failed" });
    }

    const clean = ingredients.map((i) => ({
        ingredientId: Number(i.ingredientId) || 1,
        name: i.name.trim(),
        quantity: Number(i.quantity),
        unit: i.unit.trim(),
        stockQuantity: Number(i.stockQuantity) > 0 ? Number(i.stockQuantity) : Number(i.quantity) / 1000
    }));

    const creation = recipe.create({ name: name.trim(), price, ingredients: clean, archived: Boolean(archived) });
    res.status(201).json(creation);
}

module.exports = { getOne, list, add };
