import { Link } from "react-router-dom";
import ItemCard from "../components/ItemCard.jsx";

export default function Home({ menu, onAdd }) {
  return (
    <>
      <section className="hero">
        <h2>Cakes baked for your celebration</h2>
        <p>Choose a cake, tell us when and where, and we will take care of the rest.</p>
        <Link className="btn" to="/menu">Browse the menu</Link>
      </section>
      <h3>From the menu</h3>
      <div className="grid">{menu.slice(0, 3).map((m) => <ItemCard key={m.id} item={m} onAdd={onAdd} />)}</div>
    </>
  );
}
