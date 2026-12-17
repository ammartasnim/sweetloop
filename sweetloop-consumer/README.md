# Sweetloop consumer app (React + Node.js)

- `client/` — React (Vite) website: Home, Menu, Recipe detail, Order, Track, How it works
- `server/` — Express backend: enriches recipes, asks the ESB for staff, places orders

The consumer never calls Warehouse, Staffing or the recipe service directly. Everything goes through the ESB on port **8090**, except USDA FoodData Central (public read-only API, called from the server).

## Run (Node 18+)

Start services in this order:

```bash
# 1. Warehouse (Python/FastAPI)      -> 8001
# 2. Staffing (Spring Boot SOAP)     -> 8002
# 3. ActiveMQ broker                 (needed by the ESB JMS steps)
# 4. Recipe service                  -> 3001
cd ../recipes && npm start

# 5. Mule ESB                        -> 8090

# 6. Consumer server
cd sweetloop-consumer/server && npm install && npm start

# 7. Consumer website
cd sweetloop-consumer/client && npm install && npm run dev
```

- Website: http://localhost:5173
- Consumer API: http://localhost:4000

`ESB_URL` overrides the ESB address (default `http://localhost:8090`). `USDA_API_KEY` overrides the USDA key if you use your own:

```bash
ESB_URL=http://localhost:8090 USDA_API_KEY=your_key npm start
```

## What the server does

| Endpoint | Action |
|---|---|
| `GET /api/menu` | ESB `/api/recipes` → for each ingredient, USDA kcal + allergens (cached) |
| `GET /api/recipes/:id` | one enriched recipe, with its ingredient list |
| `GET /api/staff/availability?date=...&startTime=...&endTime=...&role=SERVER` | ESB staff availability → `{role, availableCount}` only, no names |
| `POST /api/orders` | sends one ESB `/api/orders` request; stock is cut and staff assigned by the ESB |
| `GET /api/orders/:id` | in-memory order status |

USDA results are kept in a `Map` in memory, so each ingredient is looked up once per server run. Only the KCAL nutrient (`nutrientNumber 208`) is used — USDA also returns kJ (`268`). Allergens are inferred from the ingredient name and USDA description with a small keyword map; unmatched ones show as `allergens unknown`. `ml` is treated like `g` for the kcal calculation.

## ESB flows needed

| Flow | Listener | Status |
|---|---|---|
| `RecipeCatalogFlow` | `GET /api/recipes` | done |
| order flow | `POST /api/orders` | done |
| `StaffAvailabilityFlow` | `GET /api/staff/availability` | done |

If the staff flow is missing or the ESB was deployed before Staffing started, the order page shows 0 free staff. Start Staffing `8002` before deploying the ESB, because the SOAP config resolves its WSDL at startup.

## Quick checks

```text
GET  http://localhost:3001/recipes                 -> pure recipes, no kcal/allergens
GET  http://localhost:8090/api/recipes             -> same recipes through the ESB
GET  http://localhost:4000/api/menu                -> recipes WITH kcal + allergens
GET  http://localhost:4000/api/recipes/1           -> one recipe + ingredient list
POST http://localhost:4000/api/orders              -> ESB confirms, stock cut, staff assigned
GET  http://localhost:4000/api/orders/SL-1234      -> order status
```
