import { useEffect, useState } from "react";
import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import { getMenu } from "./api.js";
import Home from "./pages/Home.jsx";
import Menu from "./pages/Menu.jsx";
import Recipe from "./pages/Recipe.jsx";
import Order from "./pages/Order.jsx";
import History from "./pages/Track.jsx";
import How from "./pages/How.jsx";
import Agent from "./pages/Agent.jsx";

export default function App() {
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState({});
  const [loadErr, setLoadErr] = useState("");
  const location = useLocation();

  useEffect(() => {
    getMenu().then(setMenu).catch(() => setLoadErr("Cannot reach the server on port 4000."));
  }, []);

  const add = (id) => setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));
  const change = (id, d) =>
    setCart((c) => {
      const n = (c[id] || 0) + d;
      const { [id]: _drop, ...rest } = c;
      return n > 0 ? { ...rest, [id]: n } : rest;
    });
  const count = Object.values(cart).reduce((a, b) => a + b, 0);

  const isAgent = location.pathname.startsWith("/agent");
  return (
    <div className={isAgent ? "agent-root" : ""}>
      <header className="hdr">
        <div className="brand">Sweetloop</div>
        <nav className="nav">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/menu">Menu</NavLink>
          <NavLink to="/order">Order{count > 0 && <span className="badge">{count}</span>}</NavLink>
          <NavLink to="/orders">Orders</NavLink>
        </nav>
      </header>
      <main className={isAgent ? "agent" : ""}>
        {loadErr && <div className="res bad">{loadErr}</div>}
        <Routes>
          <Route path="/" element={<Home menu={menu} onAdd={add} />} />
          <Route path="/menu" element={<Menu menu={menu} onAdd={add} />} />
          <Route path="/recipe/:id" element={<Recipe onAdd={add} />} />
          <Route path="/order" element={<Order menu={menu} cart={cart} add={add} change={change} clear={() => setCart({})} />} />
          <Route path="/orders" element={<History menu={menu} />} />
          <Route path="/track" element={<History menu={menu} />} />
          <Route path="/how" element={<How />} />
          <Route path="/agent" element={<Agent />} />
        </Routes>
      </main>
    </div>
  );
}
