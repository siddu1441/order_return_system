# ReturnHub — Order Returns System

ReturnHub is a full-stack web application designed for managing e-commerce order returns. It features a modern, Stripe/Linear-inspired light-first design system with dark mode support, distinct roles for customers and administrators, and a robust backend.

## 🚀 Setup and Run Instructions

### Prerequisites
- **Node.js** (v18+ recommended)
- **PostgreSQL** (Running locally on default port 5432)

### 1. Database Setup
Ensure PostgreSQL is running. Create a database named `order_returns`:
```bash
createdb order_returns -U postgres
# or via psql: CREATE DATABASE order_returns;
```

### 2. Backend Setup
Navigate to the `server` directory, install dependencies, and configure your environment.

```bash
cd server
npm install
```

Create a `.env` file in the `server` directory (or use the one provided) with the following variables:
```env
PORT=3001
DB_USER=postgres
DB_PASSWORD=your_db_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=order_returns
JWT_SECRET=supersecretjwtkey_change_in_production
```

**Initialize the Database:**
We've provided a utility script to create all tables and populate them with fresh demo data.
```bash
npm run reset
```

**Start the Backend:**
```bash
npm run dev
```
*The API will run on http://localhost:3001*

### 3. Frontend Setup
Open a new terminal window, navigate to the `client` directory, and install dependencies.

```bash
cd client
npm install
```

**Start the Frontend:**
```bash
npm run dev
```
*The app will run on http://localhost:5173*

### Demo Accounts
You can log in using the quick-action buttons on the login page, or manually with the following credentials (password is `password123` for all):
- **Admin**: `admin@example.com`
- **Customers**: `alice@example.com`, `bob@example.com`, `carol@example.com`

---

## 🛠️ Technology Stack

**Frontend:**
- **React** (via Vite) — UI library
- **Redux Toolkit** — Global state management (auth, returns)
- **React Router** — Client-side routing
- **Vanilla CSS (Variables)** — Custom, token-driven design system mimicking Stripe/Linear aesthetics
- **Axios** — API communication with request/response interceptors

**Backend:**
- **Node.js & Express** — RESTful API framework
- **PostgreSQL** — Relational database
- **pg (node-postgres)** — PostgreSQL client for Node
- **bcryptjs** — Password hashing
- **jsonwebtoken (JWT)** — Stateless authentication

---

## 💡 Assumptions Made During Development

1. **Scope of Returns**: A user can only request a return for an order within a 30-day window from the purchase date. Furthermore, an order can only have one active (pending or approved) return request at a time.
2. **Simplified Products**: For this prototype, products are deeply integrated into the orders table. In a fully normalized production system, `Products` would be its own entity.
3. **Database Reset**: It is assumed that reviewers/users will want to easily reset the application to a known state for demonstration purposes, hence the robust `reset-db.js` script.
4. **Theme Persistence**: Dark/Light mode preferences are assumed to be device-specific and are persisted in `localStorage` rather than synced to the user profile in the database.

---

## 🤖 AI Collaboration Note

**Tools Used**: This project was developed in pair-programming collaboration with the Antigravity IDE agent (powered by Google's Gemini models).

**How they helped**: The AI agent dramatically accelerated the development lifecycle by rapidly scaffolding the React frontend and Express backend. It was instrumental in engineering the database schema, generating robust PostgreSQL queries (including complex JOINs for the admin views), and crafting a premium, custom CSS design system from scratch using CSS variables. The AI also proactively audited the application to uncover and patch edge cases (like state-loss on refresh and async UI race conditions).

**Challenges encountered**: A notable challenge was coordinating the transition from a standard dark theme to a comprehensive, Stripe-inspired "light-first" design system. Changing the visual aesthetic required updating over 100 CSS tokens while ensuring that zero JSX class names broke in the process. Another hurdle involved debugging the JWT authentication flow—specifically, ensuring that expired tokens were gracefully handled by the Axios response interceptors without prematurely wiping out valid login validation errors during the authentication phase.
