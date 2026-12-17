export default function How() {
  return (
    <>
      <h2>How it works</h2>
      <p>Sweetloop is built as small independent services connected through a service bus, so each piece can be reused on its own.</p>
      <div className="card center"><b>This website</b><br /><small>the consumer</small></div>
      <div className="arrow">v</div>
      <div className="card center"><b>ESB</b><br /><small>routes requests and translates between JSON and XML</small></div>
      <div className="arrow">v</div>
      <div className="grid3">
        <div className="card"><h3>Warehouse</h3><p>RESTful service (JSON). Tracks ingredients and reserves stock for your order.</p></div>
        <div className="card"><h3>Staffing</h3><p>SOAP service (XML). Finds qualified drivers and servers for your date.</p></div>
        <div className="card"><h3>USDA FoodData Central</h3><p>Public API. Supplies calories for each ingredient; allergens are inferred from ingredient names.</p></div>
      </div>
      <div className="card"><h3>If something goes wrong</h3><p>Ingredients are reserved first. If no staff are free for your date, the reservation is released automatically so nothing stays locked.</p></div>
    </>
  );
}
