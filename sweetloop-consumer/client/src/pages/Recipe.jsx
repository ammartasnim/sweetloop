import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getRecipe } from "../api.js";
import RecipeIcon from "../components/RecipeIcon.jsx";

export default function Recipe({ onAdd }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [r, setR] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    getRecipe(id).then(setR).catch((e) => setErr(e.message));
  }, [id]);

  if (err) return <div className="res bad">{err}</div>;
  if (!r) return <p>Loading...</p>;

  return (
    <>
      <p><Link to="/menu">Back to menu</Link></p>
      <div className="card">
        <div className="two" style={{ alignItems: "start" }}>
          <div>
            <div className="ph"><RecipeIcon name={r.n} size={72} /></div>
            <h2>{r.n}</h2>
            <div className="line"><span>Price</span><span>{r.p} TND</span></div>
            <small>Allergens</small>
            <div className="tags">
              {r.a.length
                ? r.a.map((a) => <span className="tag" key={a}>contains {a}</span>)
                : <span className="tag">allergens unknown</span>}
            </div>
            <button className="btn full" onClick={() => { onAdd(r.id); navigate("/order?recipe=" + r.id); }}>
              Order this
            </button>
          </div>

          <div>
            <h3>Nutrition (per recipe)</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[
                ["Calories", r.k, "kcal"],
                ["Protein", r.protein, "g"],
                ["Carbs", r.carbs, "g"],
                ["Fat", r.fat, "g"]
              ].map(([label, val, unit]) => (
                <div className="card" key={label} style={{ margin: 0, textAlign: "center", padding: 10 }}>
                  <b>{val === null || val === undefined ? "?" : Math.round(val * 10) / 10}</b>
                  <div><small>{unit}</small></div>
                  <small>{label}</small>
                </div>
              ))}
            </div>
            <small>Estimated from the recipe ingredients using USDA FoodData Central.</small>
          </div>
        </div>
      </div>
    </>
  );
}
