# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Crypto leverage trading platform with real-time Binance price feeds, position management, and PnL tracking. Four TypeScript services running on Bun, communicating via HTTP, WebSocket, and Redis pub/sub.

## Build & Run

### Local Development (recommended)

```bash
# Start infrastructure only
docker compose up -d redis db

# One-time DB setup (required after every docker compose down — DB is on tmpfs)
cd price_poller && bun install && bunx prisma db push && bun run seed && cd ..

# Start all 4 services
bun install && bun run install:all && bun run dev
```

Frontend: http://localhost:5173 | Server: http://localhost:5000 | WS: ws://localhost:8080

### Docker Compose (full stack)

```bash
docker compose up --build    # All services on ports 3000, 5000, 8080
```

### Useful Commands

```bash
bun run dev                  # Start all services (concurrently)
bun run install:all          # Install deps in all 4 services
cd frontend && bun run lint  # ESLint (frontend only)
cd frontend && bun run build # Production build
cd price_poller && bunx prisma db push   # Apply schema changes
cd price_poller && bun run seed          # Re-create hypertable + continuous aggregates
```

No test suite exists yet.

## Architecture

```
Binance aggTrade WS ──> price_poller ──> Redis PUBLISH ──> ws server ──> frontend (live prices)
                                      └> TimescaleDB (batch insert every 10s)
                        Redis SUB ──> server ──> checkOpenPositions() on every tick
```

| Service | Dir | Port | Entry Point | Role |
|---------|-----|------|-------------|------|
| Frontend | `frontend/` | 5173 (dev) / 3000 (docker) | Vite | React 19 SPA with Lightweight Charts |
| Server | `server/` | 5000 | `src/index.ts` | Express 5 REST API, JWT auth, trade execution |
| WS Relay | `ws/` | 8080 | `index.ts` | Bridges Redis pub/sub to browser WebSocket |
| Price Poller | `price_poller/` | — | `src/index.ts` | Binance feed, Redis publish, TimescaleDB writes |

**Infrastructure:** TimescaleDB (PostgreSQL + hypertables), Redis 7.2 (pub/sub)

## Data Flow Details

### Price Pipeline
1. `price_poller/src/index.ts` connects to `wss://stream.binance.com:9443/ws`, subscribes to `btcusdt@aggTrade`, `ethusdt@aggTrade`, `solusdt@aggTrade`
2. `price_poller/src/redisops.ts` applies 1% spread: Ask = Price × 1.01, Bid = Price. Publishes to Redis channels "BTC", "ETH", "SOL"
3. Trades batch-inserted to TimescaleDB every 10 seconds via Prisma (`price_poller/src/dbops.ts`)
4. `ws/index.ts` subscribes to all Redis channels, forwards to browser WebSocket clients based on their SUBSCRIBE messages
5. Frontend `subscription_manager.ts` (singleton) manages WS connection with ref-counted subscriptions and auto-reconnect. `price_store.ts` caches latest bid/ask per symbol

### Position Monitoring
`server/src/service/orderschecker.ts` — `checkOpenPositions()` runs on every Redis price update, iterating all open orders to check TP/SL/liquidation conditions. Calls `closeOrder()` from `server/src/utils/tradeUtils.ts`.

### Candle Data
`price_poller/seed.ts` creates TimescaleDB continuous aggregates: `candles_1m`, `candles_1d`, `candles_1w` with automatic refresh policies. Server queries these views in `server/src/router/candles.ts`.

## Price Scaling (critical)

All prices use integer math to avoid floating-point errors:
- **PRICE_SCALE = 10000** — prices stored as `price × 10000`
- **USD_SCALE = 100** — USD amounts stored in cents
- PnL calculations use BigInt: `PnL = ((close - open) / open) × (margin × leverage)`
- Liquidation: `buy: open × (1 - 1/leverage)`, `sell: open × (1 + 1/leverage)`

Scaling helpers are in `server/src/utils/utils.ts` and `frontend/src/utils/utils.ts`.

## In-Memory State (server)

`server/src/data/index.ts` — all user/order state lives in memory (not persisted):
- `USERS` — user records keyed by UUID v5 (derived from email). Initial balance: 5000 USD (500000 cents)
- `ORDERS` — open trades keyed by `userId → orderId`
- `CLOSEDORDERS` — closed trades with PnL and close reason
- `PRICESTORE` — current bid/ask per asset, updated via Redis subscription

## API Routes (server, prefix `/api/v1`)

| Method | Route | Auth | Notes |
|--------|-------|------|-------|
| POST | `/user/signup` | No | Creates user with UUID v5 from email |
| POST | `/user/signin` | No | Returns JWT token |
| GET | `/user/balance` | Yes | Returns `{ usd_balance }` in cents |
| POST | `/trade` | Yes | Open position. Margin in cents, leverage: 1/5/10/20/100 |
| POST | `/trade/close` | Yes | Close position, returns PnL |
| GET | `/trades/open` | Yes | List open trades |
| GET | `/trades` | Yes | List closed trades |
| GET | `/candles` | No | Params: `asset`, `ts` (1m/1d/1w), `startTime`, `endTime` |
| GET | `/asset` | No | Asset list with live prices |

Auth middleware (`server/src/middleware/user.ts`) validates JWT from `Authorization` header. Validation uses Zod schemas in `server/src/types/userschema.ts`.

## Environment Variables

Services use env vars with localhost defaults for local dev. Docker sets these via `docker-compose.yml`:

| Variable | Used By | Docker Value |
|----------|---------|-------------|
| `REDIS_URL` | server, ws, price_poller | `redis://redis:6379` |
| `DB_HOST` | server, price_poller (seed.ts) | `db` |
| `DATABASE_URL` | price_poller (Prisma) | `postgresql://postgres:postgres@db:5432/trades_db` |
| `VITE_API_URL` | frontend | `http://localhost:5000/api/v1` |

## Key Implementation Notes

- **DB is ephemeral** — TimescaleDB runs on `tmpfs` per docker-compose config. All data lost on container restart. Must re-run `prisma db push` + `seed` after `docker compose down`.
- **Bid/Ask spread** is hardcoded at 1% in `price_poller/src/redisops.ts`
- **JWT secret** is hardcoded in `server/src/data/index.ts`
- **Frontend routing** — React Router v7: `/` (Homepage), `/signup`, `/signin`, `/trading`
- **CORS** — Server allows origins `localhost:3000` and `localhost:5173`
