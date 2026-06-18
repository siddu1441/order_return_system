<div align="center">

# ↩ ReturnHub

### Full-Stack Order Returns Management System

A production-ready web application where customers submit return requests for orders and admins review, approve, or reject them — built with React, Redux Toolkit, Node.js, Express, and PostgreSQL.

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Express](https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2.x-764ABC?style=flat-square&logo=redux&logoColor=white)](https://redux-toolkit.js.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

---

**[Features](#-features) · [Tech Stack](#-tech-stack) · [Quick Start](#-quick-start) · [API Reference](#-api-reference) · [Project Structure](#-project-structure) · [Business Rules](#-business-rules)**

</div>

---

## ✨ Features

### Customer Portal
- 📦 **Order Dashboard** — View all orders with product images, amounts, and dates
- ↩ **Return Requests** — Submit returns with reason and item condition selection
- ✅ **Eligibility Checks** — Visual indicators and tooltips for return eligibility (30-day window, duplicate detection)
- 📊 **Return History** — Track return request statuses in real time

### Admin Dashboard
- 🛡️ **Admin Review Panel** — Filterable table of all return requests across customers
- ⚡ **Quick Actions** — One-click approve/reject with optional admin notes
- 📋 **Full Detail View** — Status timeline, order information, and customer details

### Shared
- 🔐 **JWT Authentication** — Secure login with role-based access control
- 🌙 **Dark / Light Mode** — System-aware theme toggle persisted to localStorage
- 🔔 **Toast Notifications** — Animated feedback for all async actions
- 💀 **Loading Skeletons** — Shimmer animations during API calls
- 📱 **Fully Responsive** — Mobile-first design with hamburger navigation
- ♿ **Accessible** — Semantic HTML, ARIA labels, keyboard navigation, screen reader support

---

## 🛠 Tech Stack

| Layer | Technologies |
|:------|:-------------|
| **Frontend** | React 19, Redux Toolkit, React Router 7, Axios, Vite 8 |
| **Backend** | Node.js, Express 4, JWT (`jsonwebtoken`), `bcryptjs` |
| **Database** | PostgreSQL 14+ (raw SQL via `pg` — no ORM) |
| **Styling** | Vanilla CSS with 100+ design tokens, CSS custom properties, light/dark themes |
| **Design** | Stripe/Linear-inspired, Inter + JetBrains Mono fonts, glassmorphism navbar |

---

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [PostgreSQL](https://www.postgresql.org/download/) v14 or higher (running on port 5432)
- npm v9+

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/order-returns-system.git
cd order-returns-system
```

### 2. Set Up the Database

```bash
# Create a PostgreSQL database
createdb order_returns
```

### 3. Configure Environment Variables

```bash
# Server configuration
cp server/.env.example server/.env
```

Edit `server/.env` with your PostgreSQL credentials:

```env
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/order_returns
JWT_SECRET=your-secure-secret-key
PORT=3001
```

### 4. Install Dependencies & Initialize Database

```bash
# Install server dependencies and seed the database
cd server
npm install
npm run reset    # Creates tables + seeds demo data

# Install client dependencies
cd ../client
npm install
```

### 5. Start Development Servers

```bash
# Terminal 1 — Start the backend (port 3001)
cd server
npm run dev

# Terminal 2 — Start the frontend (port 5173)
cd client
npm run dev
```

### 6. Open the App

Navigate to **http://localhost:5173** — the app will open automatically.

---

## 🔑 Demo Accounts

All accounts use the password: **`password123`**

| Role | Name | Email | Notes |
|:-----|:-----|:------|:------|
| 🛡️ Admin | Admin Sarah | `admin@example.com` | Full access to all returns |
| 🛡️ Admin | Admin Marcus | `marcus@example.com` | Full access to all returns |
| 👤 Customer | Alice Johnson | `alice@example.com` | Has 2 orders, 1 pending return |
| 👤 Customer | Bob Williams | `bob@example.com` | Has 2 orders, 1 approved return |
| 👤 Customer | Carol Davis | `carol@example.com` | Has 2 orders, no returns yet |

> **💡 Tip:** The login page has quick-access buttons — **"Login as Admin"** and **"Login as Customer"** — for fast demo entry.

### Seed Data Overview

| Data | Count | Details |
|:-----|:------|:--------|
| **Users** | 5 | 2 admins + 3 customers |
| **Orders** | 6 | 4 within 30-day return window, 2 expired |
| **Returns** | 2 | 1 pending (Alice — defective headphones), 1 approved (Bob — wrong color AirPods) |

---

## 📡 API Reference

Base URL: `http://localhost:3001/api`

All endpoints (except login and health) require a JWT token in the `Authorization` header:
```
Authorization: Bearer <token>
```

### Authentication

| Method | Endpoint | Description |
|:-------|:---------|:------------|
| `POST` | `/auth/login` | Authenticate user, returns JWT + user object |

<details>
<summary>📋 Request / Response</summary>

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "name": "Admin Sarah",
    "email": "admin@example.com",
    "role": "admin",
    "created_at": "2026-03-20T12:00:00.000Z"
  }
}
```
</details>

### Orders

| Method | Endpoint | Auth | Description |
|:-------|:---------|:-----|:------------|
| `GET` | `/orders` | JWT | List orders (customers: own only, admins: all) |
| `GET` | `/orders/:id` | JWT | Get single order with return status |

### Returns

| Method | Endpoint | Auth | Description |
|:-------|:---------|:-----|:------------|
| `POST` | `/returns` | JWT | Submit a return request |
| `GET` | `/returns` | JWT | List returns (customers: own, admins: all) |
| `GET` | `/returns/:id` | JWT | Get single return with full details |
| `PATCH` | `/returns/:id` | Admin | Approve or reject a return |

<details>
<summary>📋 Create Return — Request / Response</summary>

**Request Body:**
```json
{
  "order_id": 1,
  "reason": "The noise cancellation is not working properly on the left ear cup.",
  "condition": "defective"
}
```

**Condition Enum:** `unopened` · `like_new` · `damaged` · `defective`

**Response (201):**
```json
{
  "id": 3,
  "order_id": 1,
  "user_id": 3,
  "reason": "The noise cancellation is not working properly on the left ear cup.",
  "condition": "defective",
  "status": "pending",
  "admin_notes": null,
  "created_at": "2026-06-18T12:00:00.000Z",
  "updated_at": "2026-06-18T12:00:00.000Z"
}
```
</details>

<details>
<summary>📋 Update Return Status (Admin) — Request / Response</summary>

**Request Body:**
```json
{
  "status": "approved",
  "admin_notes": "Verified defect. Approved for full refund."
}
```

**Status Enum:** `approved` · `rejected`

**Response (200):** Updated return object with joined order + user data.
</details>

### Error Response Format

All errors follow a consistent JSON shape:

```json
{
  "error": "Human-readable error message",
  "field": "fieldName"
}
```

| Status Code | Meaning |
|:------------|:--------|
| `200` | Success |
| `201` | Created |
| `400` | Validation error / bad request |
| `401` | Authentication required / invalid token |
| `403` | Insufficient permissions |
| `404` | Resource not found |
| `409` | Conflict (duplicate active return) |
| `500` | Internal server error |

### Health Check

| Method | Endpoint | Description |
|:-------|:---------|:------------|
| `GET` | `/health` | Returns `{ status: "ok", timestamp }` |

---

## 📁 Project Structure

```
order-returns-system/
│
├── server/                          # ── Backend (Express) ──────────────
│   ├── server.js                    # Express entry point, CORS, route mounting
│   ├── package.json                 # Dependencies & scripts
│   ├── reset-db.js                  # Drop/create tables + seed demo data
│   ├── .env.example                 # Environment variable template
│   │
│   ├── db/
│   │   ├── index.js                 # PostgreSQL Pool + query helper
│   │   ├── migrations.sql           # CREATE TABLE statements + indexes
│   │   └── seed.sql                 # INSERT seed data (static hashes)
│   │
│   ├── middleware/
│   │   ├── auth.js                  # JWT verification, requireAdmin, requireOwnership
│   │   ├── validate.js              # Request body validation (returns + status)
│   │   └── errorHandler.js          # Global error handler (pg codes → HTTP)
│   │
│   ├── controllers/
│   │   ├── orderController.js       # getOrders, getOrderById (with JOIN)
│   │   └── returnController.js      # CRUD + business rule enforcement
│   │
│   └── routes/
│       ├── authRoutes.js            # POST /login (bcrypt + JWT)
│       ├── orderRoutes.js           # GET /orders, GET /orders/:id
│       └── returnRoutes.js          # Full CRUD + admin middleware
│
├── client/                          # ── Frontend (React + Vite) ────────
│   ├── index.html                   # HTML shell with anti-FOUC theme script
│   ├── package.json                 # Dependencies & scripts
│   ├── vite.config.js               # Vite + React plugin configuration
│   ├── .env.example                 # VITE_API_URL template
│   │
│   ├── public/
│   │   ├── favicon.svg              # App favicon
│   │   └── icons.svg                # SVG icon sprite
│   │
│   └── src/
│       ├── main.jsx                 # Entry point (Redux Provider, Router)
│       ├── App.jsx                  # Route definitions + providers
│       ├── variables.css            # 100+ design tokens (light + dark)
│       ├── index.css                # 1,700 lines of component styles
│       │
│       ├── api/
│       │   └── apiClient.js         # Axios instance with JWT interceptor
│       │
│       ├── app/
│       │   └── store.js             # Redux store (auth, orders, returns)
│       │
│       ├── features/
│       │   ├── auth/
│       │   │   ├── authSlice.js     # Login thunk, logout, token persistence
│       │   │   └── Login.jsx        # Login page with demo quick-access
│       │   │
│       │   ├── orders/
│       │   │   ├── ordersSlice.js   # Fetch orders thunks
│       │   │   ├── OrderList.jsx    # Order grid with skeletons
│       │   │   └── OrderCard.jsx    # Order card with eligibility logic
│       │   │
│       │   └── returns/
│       │       ├── returnsSlice.js  # Full CRUD thunks
│       │       ├── ReturnForm.jsx   # Submit form with live validation
│       │       ├── ReturnList.jsx   # Customer cards / Admin table
│       │       ├── ReturnCard.jsx   # Return summary card
│       │       └── ReturnDetail.jsx # Detail view + admin review panel
│       │
│       └── components/
│           ├── Layout.jsx           # Page layout wrapper
│           ├── Navbar.jsx           # Navigation + theme toggle
│           ├── ProtectedRoute.jsx   # Auth + role guard
│           ├── StatusBadge.jsx      # Color-coded status pills
│           └── Toast.jsx            # Toast notification system (Context)
│
├── .gitignore
└── README.md
```

---

## 📐 Database Schema

```mermaid
erDiagram
    USERS ||--o{ ORDERS : places
    USERS ||--o{ RETURN_REQUESTS : submits
    ORDERS ||--o| RETURN_REQUESTS : "has (max 1 active)"

    USERS {
        serial id PK
        varchar name
        varchar email UK
        varchar password
        varchar role "customer | admin"
        timestamptz created_at
    }

    ORDERS {
        serial id PK
        integer user_id FK
        varchar product_name
        varchar product_image_url
        decimal amount
        date order_date
        timestamptz created_at
    }

    RETURN_REQUESTS {
        serial id PK
        integer order_id FK
        integer user_id FK
        text reason
        varchar condition "unopened | like_new | damaged | defective"
        varchar status "pending | approved | rejected"
        text admin_notes
        timestamptz created_at
        timestamptz updated_at
    }
```

> **Partial Unique Index:** Only one active return (`pending` or `approved`) is allowed per order — enforced at the database level via `CREATE UNIQUE INDEX ... WHERE status IN ('pending', 'approved')`.

---

## 📏 Business Rules

| # | Rule | Enforced At |
|:--|:-----|:------------|
| 1 | **30-day return window** — Only orders placed within the last 30 days are eligible | Server + Client |
| 2 | **One active return per order** — No duplicate pending/approved returns | Server + DB (partial unique index) |
| 3 | **Condition validation** — Must be `unopened`, `like_new`, `damaged`, or `defective` | Server + Client |
| 4 | **Reason minimum length** — At least 20 characters required | Server + Client |
| 5 | **Role guard** — Only admins can approve or reject returns | Server middleware |
| 6 | **Ownership guard** — Customers can only access their own data | Server middleware |
| 7 | **Immutable resolved returns** — Only `pending` returns can be updated | Server controller |
| 8 | **JWT expiry** — Tokens expire after 24 hours | Server (JWT) |

---

## 🎨 Design System

The UI is built on a comprehensive token-based design system with **100+ CSS custom properties**.

### Color Palette

| Token | Light Mode | Dark Mode | Usage |
|:------|:-----------|:----------|:------|
| `--color-primary` | `#6366F1` (Indigo) | `#818CF8` | Buttons, links, active states |
| `--color-success` | `#10B981` | `#10B981` | Approved badges, approve buttons |
| `--color-danger` | `#EF4444` | `#EF4444` | Rejected badges, reject buttons |
| `--color-warning` | `#F59E0B` | `#F59E0B` | Pending badges |
| `--color-surface` | `#FFFFFF` | `#151C2E` | Cards, panels |
| `--color-bg` | `#F8FAFC` | `#0B0F1A` | Page background |

### Typography

- **Primary:** [Inter](https://fonts.google.com/specimen/Inter) (300–900 weights)
- **Monospace:** [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) (IDs, codes)

### Animations

| Animation | Used For |
|:----------|:---------|
| `fadeIn` | Page transitions, card entrances |
| `scaleIn` | Login card appearance |
| `shimmer` | Loading skeleton placeholders |
| `spin` | Button loading spinners |
| `toastSlideIn / Out` | Toast notifications |
| `toastProgress` | Toast auto-dismiss countdown bar |

---

## 🔒 Security

- **Parameterized SQL** — All queries use `$1`, `$2` placeholders (no string interpolation)
- **Password Hashing** — bcrypt with 10 salt rounds
- **JWT Authentication** — Tokens signed with a configurable secret, 24-hour expiry
- **CORS** — Restricted to the frontend origin (`http://localhost:5173`)
- **No credential leakage** — Passwords stripped from all API responses
- **Environment variables** — All secrets configured via `.env` (never committed)
- **Input validation** — Server-side validation on all endpoints, client-side for UX
- **Global error handler** — Catches unhandled errors, returns generic messages (no stack traces)

---

## ⚙️ Environment Variables

### Server (`server/.env`)

| Variable | Default | Description |
|:---------|:--------|:------------|
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/order_returns` | PostgreSQL connection string |
| `JWT_SECRET` | `dev-secret-key-change-in-production` | Secret for signing JWT tokens |
| `PORT` | `3001` | Express server port |

### Client (`client/.env`)

| Variable | Default | Description |
|:---------|:--------|:------------|
| `VITE_API_URL` | `http://localhost:3001/api` | Backend API base URL |

---

## 📜 Available Scripts

### Server

| Script | Command | Description |
|:-------|:--------|:------------|
| `npm run dev` | `nodemon server.js` | Start with auto-reload |
| `npm start` | `node server.js` | Start production server |
| `npm run reset` | `node reset-db.js` | Drop tables, recreate, and seed demo data |

### Client

| Script | Command | Description |
|:-------|:--------|:------------|
| `npm run dev` | `vite` | Start dev server (port 5173) |
| `npm run build` | `vite build` | Build for production |
| `npm run preview` | `vite preview` | Preview production build |

---

## 🧩 Redux State Shape

```javascript
{
  auth: {
    user: { id, name, email, role } | null,
    token: "jwt..." | null,
    status: "idle" | "loading" | "succeeded" | "failed",
    error: "message" | null
  },
  orders: {
    items: [ { id, product_name, amount, order_date, return_status, ... } ],
    selectedOrder: { ... } | null,
    status: "idle" | "loading" | "succeeded" | "failed",
    error: "message" | null
  },
  returns: {
    items: [ { id, order_id, reason, condition, status, product_name, ... } ],
    selectedReturn: { ... } | null,
    status: "idle" | "loading" | "succeeded" | "failed",
    error: "message" | null
  }
}
```

---

## 🤖 AI Tools Used

This project was built with the assistance of **Google Gemini (Claude Opus 4.6)** through the **Antigravity IDE** — an agentic AI coding environment that acts as a pair programmer. The AI agent handled the initial scaffolding of both the backend (Express server, routes, controllers, middleware, database migrations) and the frontend (React components, Redux slices, CSS design system), working through parallel subagents that built the server and client simultaneously. It also generated the database seed data, wrote the comprehensive README and case study documentation, and performed cross-cutting integration fixes to ensure the frontend API calls aligned with backend route signatures and response shapes.

The AI significantly accelerated development by producing complete, working files rather than boilerplate stubs — every component, controller, and middleware was generated with full business logic, error handling, and edge case coverage from the start. Where it proved most valuable was in the tedious but critical areas: writing ~1,900 lines of token-driven CSS with light/dark theme support, crafting parameterized SQL queries with complex JOINs, and wiring up the Redux async thunk lifecycle across multiple slices. However, challenges arose during integration — the independently-built backend and frontend had mismatches that required manual correction: the backend's PATCH route used `/returns/:id/status` while the frontend called `/returns/:id`, frontend error handling read `err.response.data.message` when the backend returned `{ error: "..." }`, and the return form's condition values used title-case labels (`"Like New"`) instead of the database's snake_case enums (`"like_new"`). These integration gaps highlight that AI-generated code still requires careful human review, especially at the seams between independently developed system components.

---

<div align="center">

Built with ❤️ using React, Express, and PostgreSQL

**[⬆ Back to Top](#-returnhub)**

</div>
