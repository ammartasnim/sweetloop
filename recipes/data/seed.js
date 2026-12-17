const seed_recipes = [
  {
    id: 1,
    name: "Chocolate Cake",
    price: 120,
    ingredients: [
      { ingredientId: 2, name: "wheat flour", quantity: 900, unit: "g", stockQuantity: 0.9 },
      { ingredientId: 5, name: "dark chocolate", quantity: 450, unit: "g", stockQuantity: 0.45 },
      { ingredientId: 1, name: "butter", quantity: 350, unit: "g", stockQuantity: 0.35 },
      { ingredientId: 3, name: "egg", quantity: 8, unit: "piece", stockQuantity: 0.4 },
      { ingredientId: 6, name: "milk", quantity: 500, unit: "ml", stockQuantity: 0.5 }
    ]
  },
  {
    id: 2,
    name: "Strawberry cream cake",
    price: 135,
    ingredients: [
      { ingredientId: 2, name: "wheat flour", quantity: 850, unit: "g", stockQuantity: 0.85 },
      { ingredientId: 4, name: "strawberry", quantity: 700, unit: "g", stockQuantity: 0.7 },
      { ingredientId: 7, name: "cream cheese", quantity: 600, unit: "g", stockQuantity: 0.6 },
      { ingredientId: 3, name: "egg", quantity: 6, unit: "piece", stockQuantity: 0.3 },
      { ingredientId: 1, name: "butter", quantity: 250, unit: "g", stockQuantity: 0.25 }
    ]
  },
  {
    id: 3,
    name: "Tres leches party sheet cake",
    price: 110,
    ingredients: [
      { ingredientId: 2, name: "wheat flour", quantity: 800, unit: "g", stockQuantity: 0.8 },
      { ingredientId: 6, name: "milk", quantity: 1000, unit: "ml", stockQuantity: 1.0 },
      { ingredientId: 9, name: "sweetened condensed milk", quantity: 600, unit: "g", stockQuantity: 0.6 },
      { ingredientId: 3, name: "egg", quantity: 10, unit: "piece", stockQuantity: 0.5 },
      { ingredientId: 1, name: "butter", quantity: 200, unit: "g", stockQuantity: 0.2 }
    ]
  },
  {
    id: 4,
    name: "Mini croissant platter (24 pcs)",
    price: 55,
    ingredients: [
      { ingredientId: 2, name: "wheat flour", quantity: 600, unit: "g", stockQuantity: 0.6 },
      { ingredientId: 1, name: "butter", quantity: 300, unit: "g", stockQuantity: 0.3 },
      { ingredientId: 6, name: "milk", quantity: 200, unit: "ml", stockQuantity: 0.2 },
      { ingredientId: 3, name: "egg", quantity: 2, unit: "piece", stockQuantity: 0.1 }
    ]
  },
  {
    id: 5,
    name: "Classic cheesecake",
    price: 95,
    ingredients: [
      { ingredientId: 7, name: "cream cheese", quantity: 900, unit: "g", stockQuantity: 0.9 },
      { ingredientId: 3, name: "egg", quantity: 5, unit: "piece", stockQuantity: 0.25 },
      { ingredientId: 1, name: "butter", quantity: 200, unit: "g", stockQuantity: 0.2 },
      { ingredientId: 2, name: "wheat flour", quantity: 150, unit: "g", stockQuantity: 0.15 }
    ]
  },
];

module.exports = { seed_recipes };

// Pure recipe data. Nutrition (kcal) and allergens are NOT stored here:
// the consumer calculates them from USDA FoodData Central at request time.
//
// ingredientId = id of the ingredient in the Warehouse service:
//   1 Butter, 2 Wheat flour, 3 Egg, 4 Strawberry, 5 Dark chocolate,
//   6 Milk, 7 Cream cheese, 9 Sweetened condensed milk
// quantity/unit = what the customer sees and what USDA uses.
// stockQuantity = kg sent to the Warehouse when an order is confirmed.