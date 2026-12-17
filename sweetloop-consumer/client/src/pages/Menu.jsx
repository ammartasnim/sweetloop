import ItemCard from "../components/ItemCard.jsx";

export default function Menu({ menu, onAdd }) {
  return (
    <>
      <h2>Our menu</h2>
      <div className="grid">
        {menu.map((m) => <ItemCard key={m.id} item={m} onAdd={onAdd} />)}
      </div>
      <small>Click a recipe to see ingredients, calories and allergens from USDA FoodData Central.</small>
    </>
  );
}
