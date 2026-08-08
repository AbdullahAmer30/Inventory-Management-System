# Inventory Management System (MERN Stack)

A full-stack inventory management app built with MongoDB, Express, React, and Node.js.

## Features
- JWT authentication (register/login)
- **Role-based authorization** — admin and staff accounts get different capabilities and different portals:
  | Capability | Staff | Admin |
  |---|---|---|
  | View dashboard, products, stock logs | ✅ | ✅ |
  | Adjust stock (In / Out) | ✅ | ✅ |
  | Add / edit / delete products | ❌ | ✅ |
  | Add / edit / delete categories | ❌ | ✅ |
  | Manage user accounts & roles | ❌ | ✅ |

  Enforced on **both** ends: the backend rejects staff requests to catalog/user-management routes with `403`
  regardless of what the frontend shows (see `adminOnly` middleware), and the frontend hides those controls and
  routes (`AdminRoute`) so staff see a simpler, view-and-adjust-only portal.
- Product CRUD with SKU, category, price, quantity, low-stock threshold
- Category management
- Stock In / Stock Out adjustments with a full movement log
- Dashboard: total products, total units, inventory value, low-stock alerts
- Product search and filtering (by name/SKU, category, low stock only)

## Tech Stack
- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs
- **Frontend:** React 18 (Vite), React Router, Axios, plain CSS

## Project Structure
```
inventory-management-system/
  backend/     Express API + MongoDB models
  frontend/    React (Vite) client
```

## Prerequisites
- Node.js 18+
- A MongoDB instance (local install or a free MongoDB Atlas cluster)

## 1. Backend Setup
```bash
cd backend
cp .env.example .env
# edit .env: set MONGO_URI (and a strong JWT_SECRET)
npm install
npm run dev        # starts on http://localhost:5000
```

Optional — seed demo data (an admin user, a staff user, and sample products):
```bash
node seed.js
# admin login: admin@example.com / admin123
# staff login: staff@example.com / staff123
```

## 2. Frontend Setup
```bash
cd frontend
cp .env.example .env
# VITE_API_URL should point at your backend, e.g. http://localhost:5000/api
npm install
npm run dev         # starts on http://localhost:5173
```

Open http://localhost:5173, register an account (or use the seeded admin), and start managing inventory.

## API Overview
| Method | Route                          | Description                  |
|--------|--------------------------------|-------------------------------|
| POST   | /api/auth/register             | Create account                |
| POST   | /api/auth/login                | Login, returns JWT            |
| GET    | /api/auth/me                   | Current user (auth required)  |
| GET    | /api/products                  | List products (search/filter) |
| POST   | /api/products                  | Create product                |
| GET    | /api/products/:id               | Get one product               |
| PUT    | /api/products/:id               | Update product                |
| DELETE | /api/products/:id               | Delete product                |
| PATCH  | /api/products/:id/stock         | Adjust stock (IN/OUT)         |
| GET    | /api/products/:id/logs          | Stock logs for a product      |
| GET    | /api/products/logs/all          | All stock logs                |
| GET    | /api/products/stats/summary     | Dashboard stats               |
| GET    | /api/categories                | List categories (any authenticated user) |
| POST   | /api/categories                | Create category — **admin only**  |
| PUT    | /api/categories/:id             | Update category — **admin only**  |
| DELETE | /api/categories/:id             | Delete category — **admin only**  |
| GET    | /api/users                     | List all users — **admin only**   |
| PUT    | /api/users/:id/role             | Change a user's role — **admin only** |
| DELETE | /api/users/:id                  | Remove a user account — **admin only** |

All routes above require an `Authorization: Bearer <token>` header. Routes marked **admin only** also require
the logged-in user's role to be `admin` — staff tokens get a `403 Forbidden`. Product/category create, update,
delete, and all `/api/users` routes are admin-only; everything else (viewing, stock in/out) works for both roles.

## Deploying for a live demo
This build was created in a sandbox without internet access, so it couldn't be deployed to a public URL here. It's ready to deploy as-is:
- **Backend:** Render, Railway, or Fly.io (set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` env vars). MongoDB: use MongoDB Atlas free tier.
- **Frontend:** Vercel or Netlify — set `VITE_API_URL` to your deployed backend URL, build command `npm run build`, output directory `dist`.

## Notes
- Passwords are hashed with bcrypt; never store plaintext.
- JWT is stored in `localStorage` on the client for simplicity — fine for a demo/starter project; consider httpOnly cookies for production hardening.
