# Inventory & Order Management System

A full-stack web application for managing **products**, **customers**, **orders**, and **inventory tracking**. Built with FastAPI, React, PostgreSQL, and Docker.


**Stack:** Python FastAPI · React 18 (Vite) · PostgreSQL 15 · Docker Compose

---

## Features

- **Product management** — create, edit, delete, bulk CSV import
- **Customer management** — create, list, delete with unique email validation
- **Order management** — place orders, view details, update status, cancel orders
- **Inventory tracking** — real-time stock levels with low-stock alerts on dashboard
- **Business rules** — unique SKUs, unique emails, stock validation, automatic stock updates
- **Dockerized** — multi-container setup with Docker Compose (db + backend + frontend)
- **Deployment ready** — Render (backend), Vercel (frontend), Docker Hub

---

## Quick Start (Docker)

```bash
# 1. Copy environment file
cp .env.example .env        # Windows: copy .env.example .env

# 2. Start all services
docker compose up --build
```

| Service    | URL                          |
|------------|------------------------------|
| Frontend   | http://localhost:3000        |
| Backend    | http://localhost:8000        |
| API Docs   | http://localhost:8000/docs   |
| Health     | http://localhost:8000/health |
| PostgreSQL | localhost:5432               |

> In Docker, nginx proxies all `/api` requests to the backend automatically.

**Stop the app:**
```bash
docker compose down
```

---

## Run in VS Code

1. **File → Open Folder** → select this project
2. Open terminal: **Ctrl + `**
3. Run:

```powershell
docker compose up --build
```

**Recommended extensions:** Docker, Python

### Local development (without Docker)

Use **Python 3.11–3.13** for the backend. Python 3.14 is not fully supported on Windows.

**Terminal 1 — database only:**
```powershell
docker compose up db -d
```

**Terminal 2 — backend:**
```powershell
cd backend
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
$env:DATABASE_URL="postgresql://user:password@localhost:5432/inventory_db"
uvicorn app.main:app --reload --port 8000
```

**Terminal 3 — frontend:**
```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:3000

---

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app, CORS, health check
│   │   ├── database.py      # SQLAlchemy engine & session
│   │   ├── models.py        # Product, Customer, Order, OrderItem
│   │   ├── schemas.py       # Pydantic schemas
│   │   └── routers/         # products, customers, orders, dashboard
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/           # Dashboard, Products, Customers, Orders
│   │   ├── components/      # Navbar, forms, shared UI
│   │   └── api/client.js    # Axios API client
│   ├── Dockerfile
│   ├── nginx.conf
│   └── vercel.json
├── docker-compose.yml
├── render.yaml
├── .env.example
├── SUBMISSION.md
└── README.md
```

---

## API Endpoints

| Method | Endpoint                    | Description                                   |
|--------|-----------------------------|-----------------------------------------------|
| GET    | `/health`                   | Health check for deployment                   |
| GET    | `/api/dashboard`            | Stats + low-stock products (≤ 5 units)        |
| POST   | `/api/products`             | Create product (409 on duplicate SKU)         |
| POST   | `/api/products/bulk`        | Bulk import products from CSV                 |
| GET    | `/api/products`             | List all products                             |
| GET    | `/api/products/{id}`        | Get product by ID (404 if missing)            |
| PUT    | `/api/products/{id}`        | Update product (409 on duplicate SKU)         |
| DELETE | `/api/products/{id}`        | Delete product                                |
| POST   | `/api/customers`            | Create customer (409 on duplicate email)      |
| GET    | `/api/customers`            | List all customers                            |
| GET    | `/api/customers/{id}`       | Get customer by ID (404 if missing)           |
| DELETE | `/api/customers/{id}`       | Delete customer (restores stock from orders)  |
| POST   | `/api/orders`               | Create order (deducts stock)                  |
| GET    | `/api/orders`               | List all orders with customer + item count    |
| GET    | `/api/orders/{id}`          | Full order detail with line items             |
| PATCH  | `/api/orders/{id}/status`   | Update order status                           |
| DELETE | `/api/orders/{id}`          | Cancel order and restore stock                |

---

## Business Rules

1. **Unique SKU** — duplicate SKUs return `409 Conflict`
2. **Unique email** — duplicate customer emails return `409 Conflict`
3. **Stock validation** — orders fail with `400` if stock is insufficient
4. **Automatic stock reduction** — stock is deducted when an order is placed
5. **Price snapshot** — `unit_price` is captured at order time
6. **Auto-calculated total** — `total_amount = Σ(unit_price × quantity)`
7. **Stock restoration** — cancelling an order or deleting a customer restores stock
8. **Low stock threshold** — dashboard flags products with `quantity_in_stock ≤ 5`

---

## Assessment Requirements

| Requirement              | Status |
|--------------------------|--------|
| FastAPI backend          | Done   |
| React frontend           | Done   |
| PostgreSQL database      | Done   |
| Unique SKUs & emails     | Done   |
| Inventory validation     | Done   |
| Automatic stock updates  | Done   |
| Docker + Docker Compose  | Done   |
| Environment variables    | Done   |
| Free hosting deployment  | Ready  |

> Full submission checklist and deploy steps: [SUBMISSION.md](SUBMISSION.md)

---

## Push to GitHub

1. Create a free account at [github.com](https://github.com)
2. Create a new repository (do not add README or .gitignore)
3. Run from the project folder:

```powershell
git init
git add .
git commit -m "Initial commit: Inventory Management System"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/inventory-management-system.git
git push -u origin main
```

> Never commit `.env` — it contains passwords. Only `.env.example` is tracked.

---

## Deployment

### Backend → Render

**Option A — Blueprint (recommended):** Deploy using `render.yaml` (Render → New → Blueprint).

**Option B — Manual:**
1. Push repo to GitHub
2. Create a **Web Service** on Render:
   - **Root directory:** `backend`
   - **Build command:** `pip install -r requirements.txt`
   - **Start command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Health check path:** `/health`
3. Add a **PostgreSQL** database on Render
4. Set environment variables:
   - `DATABASE_URL` — Render Postgres connection string
   - `ALLOWED_ORIGINS` — your Vercel frontend URL

### Frontend → Vercel

1. Import the repo on [vercel.com](https://vercel.com)
2. Set **Root directory:** `frontend`, **Build:** `npm run build`, **Output:** `dist`
3. Set `VITE_API_URL` to your Render backend URL
4. `frontend/vercel.json` handles SPA routing for `/products`, `/orders`, etc.

### Docker Hub

```bash
docker login

docker build -t anushkamukati/inventory-backend:latest ./backend
docker push anushkamukati/inventory-backend:latest

docker build -t anushkamukati/inventory-frontend:latest ./frontend
docker push anushkamukati/inventory-frontend:latest
```

| Image    | Docker Hub Link |
|----------|-----------------|
| Backend  | https://hub.docker.com/r/anushkamukati/inventory-backend |
| Frontend | https://hub.docker.com/r/anushkamukati/inventory-frontend |

---

## Environment Variables

| Variable            | Service  | Description                                 |
|---------------------|----------|---------------------------------------------|
| `DATABASE_URL`      | backend  | PostgreSQL connection string                |
| `POSTGRES_USER`     | db       | PostgreSQL username                         |
| `POSTGRES_PASSWORD` | db       | PostgreSQL password                         |
| `POSTGRES_DB`       | db       | PostgreSQL database name                    |
| `ALLOWED_ORIGINS`   | backend  | Comma-separated CORS origins (default: `*`) |
| `VITE_API_URL`      | frontend | Backend URL (baked at build time)           |

---

## License

This project was built as an assessment submission for an Inventory & Order Management System.
