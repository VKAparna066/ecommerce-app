# Fieldstone — E-Commerce Web Application

A full-stack online store with product catalog, cart, checkout, order tracking,
and role-based admin/user access.

- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT auth
- **Frontend:** React (Vite), React Router

---

## 1. Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- [MongoDB](https://www.mongodb.com/try/download/community) running locally
  (default `mongodb://localhost:27017`), or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

> **Note on transactions:** Checkout uses an atomic stock-decrement (not a
> multi-document transaction), so it works against a plain **standalone**
> MongoDB instance — no replica set required.

---

## 2. Backend setup

```bash
cd server
npm install
cp .env.example .env
```

Open `.env` and adjust if needed:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=change_this_to_a_long_random_secret_in_production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```

Seed the database with demo products, an admin account, and a regular user account:

```bash
npm run seed
```

This prints the demo login credentials when it finishes (also listed below).

Start the API server:

```bash
npm run dev      # with auto-reload (nodemon)
# or
npm start        # plain node
```

The API will be available at `http://localhost:5000/api`. Health check:
`GET http://localhost:5000/api/health`.

---

## 3. Frontend setup

In a separate terminal:

```bash
cd client
npm install
cp .env.example .env
```

The default `.env` points the frontend at `http://localhost:5000/api`, which
matches the backend's default port. Adjust `VITE_API_URL` if you changed the
backend port.

Start the frontend dev server:

```bash
npm run dev
```

Visit `http://localhost:5173` (Vite's default port) in your browser.

> If you run the backend on a different `CLIENT_URL`, update the backend's
> `.env` `CLIENT_URL` to match the frontend's actual origin, or CORS requests
> will be blocked.

---

## 4. Demo accounts (after running `npm run seed`)

| Role  | Email             | Password  |
|-------|-------------------|-----------|
| Admin | admin@example.com | admin123  |
| User  | user@example.com  | user123   |

Log in as **admin** to manage products and update order statuses at `/admin`.
Log in as **user** (or register a new account) to browse, add to cart, and
check out as a shopper.

---

## 5. Project structure

```
ecommerce-app/
├── server/                 # Express API
│   ├── config/db.js        # MongoDB connection
│   ├── middleware/         # auth (JWT + roles), error handling
│   ├── models/              # User, Product, Order (Mongoose schemas)
│   ├── routes/              # /api/auth, /api/products, /api/orders
│   ├── seed/seed.js          # demo data seeding script
│   └── server.js             # app entry point
│
└── client/                  # React frontend (Vite)
    └── src/
        ├── api/client.js     # axios instance with JWT interceptor
        ├── context/          # AuthContext, CartContext
        ├── components/       # Navbar, ProductCard, route guards, etc.
        └── pages/            # Home, Product detail, Cart, Checkout,
                               # Orders, Login/Register, Admin dashboard
```

---

## 6. Key features

- **Catalog:** search, category filters, product detail pages
- **Cart:** persisted in the browser (localStorage), quantity controls
- **Checkout:** shipping address form, order placement, atomic stock
  decrement with rollback on partial failure (no overselling under
  concurrent checkouts)
- **Auth:** JWT-based; passwords hashed with bcrypt; new signups are always
  created as `user` role (no client-side privilege escalation)
- **Role-based access:**
  - `user` — browse, cart, checkout, view own order history
  - `admin` — everything a user can do, plus full product CRUD and the
    ability to update any order's status
- **Order tracking:** users see their own order history and detail pages
  with status badges (pending → processing → shipped → delivered, or
  cancelled); admins see and manage all orders

---

## 7. API overview

| Method | Endpoint                  | Access        | Description                  |
|--------|----------------------------|---------------|-------------------------------|
| POST   | `/api/auth/register`       | Public        | Create a `user`-role account |
| POST   | `/api/auth/login`          | Public        | Log in, returns JWT          |
| GET    | `/api/auth/me`              | Private       | Current user profile         |
| GET    | `/api/products`             | Public        | List/search/filter products  |
| GET    | `/api/products/:id`         | Public        | Single product                |
| POST   | `/api/products`             | Admin         | Create product                |
| PUT    | `/api/products/:id`         | Admin         | Update product                |
| DELETE | `/api/products/:id`         | Admin         | Delete product                |
| POST   | `/api/orders`                | Private       | Place an order (checkout)     |
| GET    | `/api/orders/my`             | Private       | Current user's orders         |
| GET    | `/api/orders/:id`             | Owner/Admin   | Single order                   |
| GET    | `/api/orders`                 | Admin         | All orders (filter by status) |
| PUT    | `/api/orders/:id/status`      | Admin         | Update order status            |

---

## 8. Notes & next steps

This is a learning/demo project. A few things you'd want before any real
deployment:

- Add real payment processing (Stripe, etc.) — checkout currently only
  supports "cash on delivery" or a no-op "card" placeholder
- Add input validation/rate limiting middleware (e.g. `express-validator`,
  `express-rate-limit`)
- Add product image upload instead of URL-only
- Add pagination controls in the UI (the API already supports `page`/`limit`)
- Move the JWT secret and other config to a proper secrets manager in
  production
