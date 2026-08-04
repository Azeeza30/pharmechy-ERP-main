# 💊 MediCore ERP — Cloud-Based Pharmacy Management System

A production-quality, full-stack medicine management system for small pharmacies. Built as a monorepo with **React + TypeScript + Tailwind CSS** frontend and **Node.js + Express + MySQL** backend.

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **MySQL** 8+ ([Download](https://dev.mysql.com/downloads/))
- **npm** 9+ (included with Node.js)

### 1. Clone & Install Dependencies

```bash
git clone <repository-url>
cd "pharmechy ERP"
npm run install:all
```

### 2. Configure Environment

Copy the example env file and update with your MySQL credentials:

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=medicore_erp

JWT_SECRET=your_super_secret_key_change_me
JWT_EXPIRES_IN=24h
```

### 3. Set Up Database

Create the database in MySQL:

```sql
CREATE DATABASE medicore_erp;
```

Run migrations and seed data:

```bash
# From root directory
npm run db:migrate   # Creates all tables
npm run db:seed      # Populates sample data
```

### 4. Start Development Servers

```bash
npm run dev
```

This starts both servers concurrently:
- **Frontend**: http://localhost:5173 (Vite dev server)
- **Backend API**: http://localhost:5000

---

## 🔑 Default Login Credentials

| Role | Email | Password |
|------|-------|----------|
| **Administrator** | admin@medicore.com | admin123 |
| **Pharmacist (Staff)** | sarah@medicore.com | staff123 |
| **Supplier** | supplier@pharma.com | supplier123 |

> ⚠️ **Change these passwords** before deploying to production.

---

## 🏗️ Architecture

```
pharmechy ERP/
├── client/                          # React + TypeScript + Tailwind CSS
│   ├── src/
│   │   ├── components/ui/           # Reusable UI primitives
│   │   ├── components/layout/       # Sidebar, TopBar, PageLayout
│   │   ├── contexts/                # AuthContext, ToastContext
│   │   ├── hooks/                   # useAuth, useCountUp, useDebounce
│   │   ├── pages/                   # Route-level page components
│   │   ├── services/                # API client + per-module services
│   │   ├── types/                   # TypeScript interfaces
│   │   └── utils/                   # Formatters, validators, constants
│   ├── tailwind.config.ts           # Material Design 3 token integration
│   └── vite.config.ts
│
├── server/                          # Node.js + Express REST API
│   ├── src/
│   │   ├── config/                  # Database + environment config
│   │   ├── middleware/              # Auth, RBAC, validation, audit log
│   │   ├── modules/                 # Feature modules (routes/controller/service)
│   │   │   ├── auth/
│   │   │   ├── medicines/
│   │   │   ├── inventory/
│   │   │   ├── sales/
│   │   │   ├── purchases/
│   │   │   ├── suppliers/
│   │   │   ├── users/
│   │   │   ├── reports/
│   │   │   └── supplier-portal/
│   │   └── database/               # Migration + seed scripts
│   └── .env.example
│
├── database/
│   ├── migrations/                  # SQL schema
│   └── seeds/                       # Sample data
│
├── postman/                         # API testing collection
├── DEPLOYMENT.md                    # Cloud deployment guide
└── package.json                     # Monorepo workspace config
```

---

## 📋 Feature Overview

### 🔐 Authentication & Authorization
- JWT-based authentication with role-based access control (RBAC)
- Three roles: **Administrator**, **Pharmacist (Staff)**, **Supplier**
- Protected routes with automatic session management

### 📊 Dashboard
- Real-time KPIs with animated counters
- 30-day sales trend bar chart
- Sales by category breakdown
- System alerts (low stock, expiry warnings)
- Recent activity timeline

### 💊 Medicine Management
- Full CRUD with search, sort, and pagination
- Category-based organization (Antibiotics, Pain Relief, Cardiovascular, etc.)
- Stock level tracking with visual progress bars
- Expiry date monitoring with color-coded badges

### 📦 Inventory Tracker
- Batch-level stock tracking
- Expiry timeline view (grouped by urgency)
- Low-stock and out-of-stock alerts
- Batch disposal workflow for expired medicines

### 🛒 POS Terminal (Point of Sale)
- Product grid with category filtering
- Real-time cart management with quantity controls
- Automatic tax calculation (8%)
- Discount support
- Atomic stock deduction with automatic low-stock alerts
- Multiple payment methods (Cash, Card, UPI, Insurance)

### 🚚 Supplier Management
- Supplier directory with contact details
- Purchase history per supplier
- Active/inactive status management

### 📝 Purchase Orders
- Kanban-style board (Draft → Sent → Fulfilled)
- Multi-item purchase order creation
- Status transition controls
- Supplier assignment and tracking

### 📈 Reports & Analytics
- Daily and monthly sales reports
- Stock level reports
- Expired medicine reports
- Supplier purchase analysis
- CSV and PDF export capabilities

### 🌐 Supplier Portal
- Dedicated portal for supplier users
- View assigned purchase orders
- Update order fulfillment status
- Limited access scope (own orders only)

### ⚙️ Settings
- User management (Admin only)
- Activity audit log viewer

---

## 🔌 API Endpoints

Base URL: `http://localhost:5000/api`

| Module | Prefix | Key Endpoints |
|--------|--------|--------------|
| Auth | `/auth` | `POST /login`, `GET /me`, `POST /logout` |
| Medicines | `/medicines` | `GET /`, `POST /`, `PUT /:id`, `DELETE /:id`, `GET /stats` |
| Inventory | `/inventory` | `GET /`, `GET /expiry-tracker`, `GET /alerts`, `PUT /:id` |
| Sales | `/sales` | `GET /`, `POST /`, `GET /:id/receipt`, `GET /today` |
| Purchases | `/purchases` | `GET /`, `POST /`, `PATCH /:id/status` |
| Suppliers | `/suppliers` | `GET /`, `POST /`, `PUT /:id`, `DELETE /:id` |
| Users | `/users` | `GET /`, `POST /`, `PUT /:id`, `PATCH /:id/toggle-active` |
| Reports | `/reports` | `GET /dashboard`, `GET /daily-sales`, `GET /export/:type` |
| Supplier Portal | `/supplier-portal` | `GET /orders`, `PATCH /orders/:id/status`, `GET /profile` |

---

## 🛠️ Available Scripts

| Script | Description |
|--------|------------|
| `npm run dev` | Start both frontend and backend in development mode |
| `npm run dev:server` | Start only the Express API server |
| `npm run dev:client` | Start only the Vite dev server |
| `npm run db:migrate` | Run database migrations |
| `npm run db:seed` | Populate database with sample data |
| `npm run db:reset` | Re-run migrations + seed (destructive) |
| `npm run build` | Build frontend for production |
| `npm run install:all` | Install dependencies for root, server, and client |

---

## 🎨 Design System

The UI uses a **Material Design 3**-inspired token system:

| Token | Value | Usage |
|-------|-------|-------|
| Primary | `#005157` | Main brand, buttons, active states |
| Primary Container | `#0f6b72` | Sidebar active, hover states |
| Secondary | `#835400` | Accent, highlights |
| Secondary Container | `#fdb244` | Badges, warnings |
| Error | `#ba1a1a` | Errors, expired items |
| Background | `#f7fafa` | Page background |
| Surface | `#f7fafa` | Cards, panels |
| On Surface | `#181c1d` | Primary text |

Font: **Inter** (Google Fonts)

---

## 🚀 Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed cloud deployment guides for AWS, Azure, and GCP.

---

## 📄 License

This project is part of a capstone/academic submission. All rights reserved.
