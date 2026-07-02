# SmartLeave AI

Intelligent workforce leave management on the **MERN** stack (MongoDB, Express, React, Node) with optional **Python** AI microservice.

## Features

- **JWT auth** with **bcrypt** passwords and roles: `employee`, `manager`, `hr_admin`
- **Leave lifecycle**: apply, history, cancel, manager/HR approve & reject
- **Smart conflict detection**: team overlap vs configurable threshold; warnings + manager notification
- **Rule-based recommendations** (advance notice, weekends, holidays, team load, burnout nudge)
- **Auto-approval** when no conflict, balance OK, reliability ≥ threshold, and start date not same-day
- **Dashboards**: employee balance & reliability; manager pipeline & trends; HR department/role analytics (Recharts)
- **Team calendar heatmap** (month grid, load levels)
- **Notifications** (DB-backed, in-app)
- **Activity audit log** (HR full stream; employees see own)
- **Gamification**: reliability score + leaderboard
- **Burnout view**: no approved leave in 6 months
- **Team chat** (1:1 messages)
- **Optional AI service**: Flask `/predict` — set `AI_SERVICE_URL` on the API to attach JSON insights to leaves

## Prerequisites

- Node.js 18+
- MongoDB locally **or** [MongoDB Atlas](https://www.mongodb.com/atlas) URI
- (Optional) Python 3.10+ for `ai-service/`

## Login or register “not working”?

The API **must** be running and **must** connect to MongoDB. If you see `MongoDB connection failed: connect ECONNREFUSED 127.0.0.1:27017` in the server terminal, nothing on port 5000 is serving `/api`, so the UI will fail (often shown as a long “Cannot reach the API server…” message).

**Fix — local dev (recommended order):**

1. **Start MongoDB** (pick one):
   - **Docker:** open Docker Desktop, then from the project root: `npm run dev:mongo` (or `docker compose up mongo -d`).
   - **Atlas:** put your SRV connection string in `server/.env` as `MONGODB_URI` (see [MongoDB Atlas](#mongodb-atlas-cloud-only) below).
2. **Server env file:** `npm run setup:server` (creates `server/.env` from `.env.example` if missing).
3. **Load demo users (optional):** `cd server` → `npm run seed`  
   - HR: `hr@smartleave.demo` / `Demo123!`  
   - Manager: `manager@smartleave.demo` / `Demo123!`  
   - Employees: `emp1@smartleave.demo` … `emp5@smartleave.demo` / `Demo123!`
4. **API:** `cd server` → `npm run dev` — you should see `MongoDB connected` and `SmartLeave API http://localhost:5000`.
5. **UI:** `cd client` → `npm run dev` — open **http://localhost:5173** (Vite proxies `/api` to port 5000).

**Demo accounts only exist after `npm run seed`** (and only if that command succeeds against the same database your API uses).

## MongoDB Atlas (cloud-only)

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. **Database Access** → add a database user (username + password).
3. **Network Access** → add your IP (or `0.0.0.0/0` for development only).
4. **Database** → **Connect** → **Drivers** → copy the SRV connection string.
5. Replace `<password>` with your user’s password (URL-encode special characters).
6. Append a database name, e.g. `...mongodb.net/smartleave?retryWrites=true&w=majority`.
7. Put the full string in `server/.env` as `MONGODB_URI=...`.

Atlas does not use Docker Mongo; point `MONGODB_URI` at the SRV string and run the API + client locally or containerize only the API with that env var.

## Docker Compose (Mongo + API + web)

From the project root (Docker Desktop required):

```bash
docker compose up --build -d
```

- **App (nginx + static React):** [http://localhost:8080](http://localhost:8080) — `/api` is proxied to the API container.
- **API:** [http://localhost:5000](http://localhost:5000)
- **MongoDB:** `localhost:27017` (optional host access; compose network uses hostname `mongo`).

Optional demo data (run after containers are healthy):

```bash
docker compose exec api node src/seed.js
```

Stop:

```bash
docker compose down
```

Set a strong JWT in production:

```bash
set JWT_SECRET=your-long-random-string && docker compose up --build -d
```

(On PowerShell you can use `$env:JWT_SECRET="..."` before `docker compose up`.)

## API tests (Vitest + Supertest)

- **Always:** `tests/health.test.js` hits `/api/health` (no database).
- **Optional integration:** set `TEST_MONGODB_URI` to a throwaway database on a running MongoDB (e.g. after `docker compose up -d mongo` use `mongodb://127.0.0.1:27017/smartleave_test`).

```bash
cd server && npm install && npm test
```

With integration tests:

```bash
# PowerShell
$env:TEST_MONGODB_URI="mongodb://127.0.0.1:27017/smartleave_test"; npm test
```

From repo root: `npm run test:server`.

## Quick start (local Node, no Docker)

1. **MongoDB** — copy `server/.env.example` to `server/.env` and set `MONGODB_URI` (local or Atlas).

2. **Install**

   ```bash
   npm run install:all
   ```

3. **Seed demo users** (optional)

   ```bash
   npm run seed
   ```

   - HR: `hr@smartleave.demo` / `Demo123!`
   - Manager: `manager@smartleave.demo` / `Demo123!`
   - Employees: `emp1@smartleave.demo` … `emp5@smartleave.demo` / `Demo123!`

4. **API**

   ```bash
   cd server && npm run dev
   ```

   API: `http://localhost:5000`

5. **Frontend**

   ```bash
   cd client && npm run dev
   ```

   UI: `http://localhost:5173` (proxies `/api` to port 5000)

6. **Optional AI microservice**

   ```bash
   cd ai-service
   pip install -r requirements.txt
   python app.py
   ```

   In `server/.env` add:

   ```env
   AI_SERVICE_URL=http://127.0.0.1:5050
   ```

## First-time registration

The **first registered user** becomes `hr_admin`. Later signups default to `employee`. Use **HR → Users & managers** to assign `manager` role and link employees to a manager (for approval routing).

## Environment variables

| Variable | Purpose |
|----------|---------|
| `MONGODB_URI` | Mongo connection string |
| `JWT_SECRET` | Signing secret for tokens |
| `CONFLICT_TEAM_THRESHOLD` | Max overlapping team leaves per day before conflict |
| `AUTO_APPROVE_MIN_RELIABILITY` | Minimum reliability for auto-approval |
| `PLANNED_LEAVE_ADVANCE_DAYS` | Days ahead treated as “planned” |
| `AI_SERVICE_URL` | Optional Python service base URL |

## Production notes

- Use strong `JWT_SECRET`, HTTPS, and Atlas IP allowlist
- Add rate limiting and request validation hardening
- Replace rule engine with trained models behind the same `/predict` contract if needed
