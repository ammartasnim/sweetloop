# Sweetloop — SOA Mini Project

Sweetloop is a small catering/order-management app built as an SOA practice project.  
A customer browses cakes, places an order, and the system reserves ingredients, assigns staff, and calculates a quote through separate services.

## Architecture

| Service | Tech | Port | Role |
|---|---:|---:|---|
| `warehouse` | Python / FastAPI + SQLite | `8001` | Ingredients, stock, reservations |
| `staffing` | Java / Spring Boot (SOAP) | `8002` | Staff availability and assignment |
| `recipes` | Node.js / Express | `3001` | Recipe catalog (source of truth) |
| `DevisFacturation` | Node.js / Express | `2002` | Quote (HT/TTC) calculation |
| `sl-esb` | Mule 4 (Anypoint Studio) | `8090` | ESB/orchestration between services |
| `sweetloop-consumer/server` | Node.js / Express | `4000` | Consumer BFF (calls ESB, enriches recipes) |
| `sweetloop-consumer/client` | React / Vite | `5173` | Web UI |

**Rule:** the consumer never calls Warehouse, Staffing, Recipes, or DevisFacturation directly for business flows. It goes through the ESB (`:8090`). The consumer server calls USDA FoodData Central directly (read-only) to enrich recipes with nutrition/allergens.

## Prerequisites

- Docker Desktop (for the Dockerized services)
- **Anypoint Studio + JDK 17** (for `sl-esb` / Mule 4.13) — Mule is **not** run in Docker
- **ActiveMQ** running locally on `localhost:61616` (not included in `docker-compose`)
- Node.js 18+ (only if you want to run services without Docker)

## Run with Docker (recommended)

This starts everything **except** Mule/Anypoint Studio and ActiveMQ.

1. (Optional) create a `.env` from the example:
   ```powershell
   Copy-Item .env.example .env
   ```
   Set `USDA_API_KEY` (needed for nutrition values; without it the UI shows `?` for nutrition).

2. Start ActiveMQ locally (must listen on `localhost:61616`).

3. Start Mule (`sl-esb`) in Anypoint Studio (JDK 17). Wait until the WSDL is reachable:
   - `http://localhost:8002/ws/staffing.wsdl` (Staffing must be up before Mule deploy)

4. Start the Docker services:
   ```powershell
   docker compose up --build -d
   ```

5. Open the app:
   - Web UI: http://localhost:5173
   - Consumer API: http://localhost:4000
   - ESB: http://localhost:8090

### Rebuilding after code changes
```powershell
docker compose up --build -d
# or a single service, e.g.
docker compose up --build -d consumer-server consumer-client
```
Then hard-refresh the browser (`Ctrl+F5`).

## Run without Docker (manual)

Start in this order:

1. Warehouse (`8001`) — FastAPI
2. Staffing (`8002`) — Spring Boot (SOAP)
3. ActiveMQ (`61616`)
4. Recipes (`3001`) — `npm install && npm start` in `recipes/`
5. DevisFacturation (`2002`) — `npm install && npm start` in `DevisFacturation/`
6. Mule ESB (`8090`) — deploy `sl-esb` from Anypoint Studio (JDK 17)
7. Consumer server (`4000`) — `npm install && npm start` in `sweetloop-consumer/server/`
8. Consumer client (`5173`) — `npm install && npm run dev` in `sweetloop-consumer/client/`

## Configuration

`.env.example`:
- `ESB_URL` — where the consumer server reaches Mule (Docker default: `http://host.docker.internal:8090`)
- `USDA_API_KEY` — USDA FoodData Central key used by the consumer server for nutrition lookup

## What the app does

- **Menu / recipes**: recipes come from the recipes service through the ESB; the consumer enriches them with nutrition (USDA) and inferred allergens.
- **Order**: customer picks cakes + event details, selects servers (bartender optional). Driver count is automatic; a floor leader is added for events with >50 guests. Past dates are blocked.
- **Quote**: totals (HT/TTC) are calculated by DevisFacturation via the ESB before placing the order.
- **Place order**: ESB reserves ingredients (Warehouse) and assigns staff (Staffing). The UI then shows the order in the Orders history page.
- **Agent page** (`/agent`, hidden from nav): add recipes; recipes missing a warehouse ingredient are archived.

## Data / state notes

- `recipes` is in-memory (resets on restart).
- `staffing` uses an in-memory H2 DB seeded on startup (resets on restart).
- `consumer-server` keeps orders in memory (resets on restart).
- `warehouse` uses `warehouse.db` (SQLite). Docker mounts `./warehouse/warehouse.db`.

## Useful endpoints

```text
GET  http://localhost:3001/recipes                  # recipes (source)
GET  http://localhost:8090/api/recipes              # recipes via ESB
GET  http://localhost:4000/api/menu                 # enriched menu (nutrition + allergens)
POST http://localhost:4000/api/devis                # quote via ESB -> DevisFacturation
POST http://localhost:4000/api/orders               # place order via ESB
GET  http://localhost:4000/api/orders/:id           # order status (in-memory)
```

## Repo notes

- `sl-esb/` is a Mule project (open/import in Anypoint Studio). Build/deploy requires JDK 17.
- Local build/IDE artifacts (`node_modules`, `venv`, `target`, `.metadata`, `.mule`, `.env`, `*.db`) are ignored by `.gitignore`.
