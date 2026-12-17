import { useState } from "react";
import { Link } from "react-router-dom";
import RecipeIcon from "./RecipeIcon.jsx";

export default function ItemCard({ item, onAdd }) {
  const [added, setAdded] = useState(false);
  const click = () => {
    onAdd(item.id);
    setAdded(true);
    setTimeout(() => setAdded(false), 900);
  };
  return (
    <div className="card item">
      <div className="ph"><RecipeIcon name={item.n} /></div>
      <b><Link to={"/recipe/" + item.id}>{item.n}</Link></b>
      <small>{item.p} TND per {item.u}</small>
      <button className="btn sm" onClick={click}>{added ? "Added" : "Add to order"}</button>
    </div>
  );
}
