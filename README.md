# 🚀 **RedStreet Ledger – E-Commerce Order & Reporting System**

A full-stack high-volume reporting and order management system for **RedStreet Sneakers**, built with:

* **Laravel 11 + Octane (Swoole)**
* **React + Vite**
* **PostgreSQL**
* **Redis (cache, session, queues)**
* **Docker + NGINX (multi-container architecture)**
* **Excel/PDF export engine with Browsershot (Puppeteer)**
* **Real-time job monitoring**
* **Role-based access control (Admin, Staff, Viewer)**

---

# 📦 **Features**

### 🛒 **Order Management**

* Bulk CSV import (queued, async)
* Error-resilient import pipeline
* Region, date, and status filtering
* Paginated listing with search

### 📊 **Reports Module**

* Real-time preview with filters
* Export to **PDF** or **Excel**
* High-volume CSV fallback for >100k rows
* PDF generation via Browsershot (Chromium)

### ⚙️ **Queue Processing**

* Redis-powered queue worker
* Status tracking per job (/reports/jobs)
* Progress (percent, rows processed)
* Error logs for failed jobs

### 🔐 **Authentication & RBAC**

* Laravel Sanctum API tokens
* Breeze API authentication
* Roles: **Admin**, **Staff**, **Viewer**
* Admin: manage users + audit logs

### 👤 **User Profile**

* View personal details
* Change password (with validation + secure rehash)

### 📜 **Audit Logs**

* Tracks logins, imports, exports, user actions

### 🛠️ **DevOps / Infrastructure**

* Full Docker orchestration (backend, frontend, db, redis, queue, mailhog)
* ARM-compatible backend image (M1/M2/M3 Macs)
* NGINX reverse proxy for backend
* Storage sync + URL fixes

---

# 🏗️ **Architecture Overview**

```
e-commerce-ledger-app/
│
├── ecomm-backend/     # Laravel API + Octane + Queues
│   ├── Dockerfile
│   ├── .env.docker
│   ├── app/
│   ├── routes/
│   ├── config/
│   └── ...
│
├── ecomm-frontend/    # React + Vite admin dashboard
│   ├── Dockerfile
│   ├── src/
│   ├── public/
│   └── ...
│
├── nginx-backend.conf # Reverse proxy for Laravel Octane
├── docker-compose.yml # All services orchestrated
└── README.md          # You are here
```

---

# 🐳 **Docker Setup**

### **1️⃣ Build Containers (fresh build)**

```bash
docker compose down --volumes
docker compose build --no-cache backend
docker compose build --no-cache queue
docker compose up -d
```

### **2️⃣ Check Services**

```bash
docker ps
```

Services that should be running:

* `ledger_backend` (Laravel Octane)
* `ledger_backend_nginx` (NGINX)
* `ledger_queue`
* `ledger_frontend`
* `ledger_db`
* `ledger_redis`
* `ledger_mailhog`

---

# ⚙️ **Environment Configuration**

Backend env file:
`/ecomm-backend/.env.docker`

Key settings:

```
APP_URL=http://backend:8000
FILESYSTEM_DISK=public
SANCTUM_STATEFUL_DOMAINS=localhost:5173

DB_HOST=db
DB_PORT=5432

REDIS_HOST=redis

MAIL_HOST=mailhog
MAIL_PORT=1025
```

---

# 🌐 **Access URLs**

| Service         | URL                                            |
| --------------- | ---------------------------------------------- |
| **Frontend**    | [http://localhost:5173](http://localhost:5173) |
| **Backend API** | [http://localhost:8000](http://localhost:8000) |
| **Mailhog UI**  | [http://localhost:8025](http://localhost:8025) |
| **Postgres**    | localhost:5433                                 |
| **Redis**       | localhost:6379                                 |

---

# 🧪 **Useful Commands**

### **Migrate & Seed**

Inside backend container:

```bash
docker exec -it ledger_backend bash
php artisan migrate:fresh --seed
```

### **Queue Worker Logs**

```
docker logs -f ledger_queue
```

### **Backend Logs**

```
docker logs -f ledger_backend
```

---

# 📤 **Export System (PDF, XLSX, CSV)**

### Export Process:

1. User submits export (`/reports/export`)
2. Job queued → Redis queue
3. Worker processes rows with progress tracking
4. PDF uses Browsershot (Chromium inside container)
5. Final file stored in:
   `storage/app/public/exports/`
6. API exposes file via:
   `/reports/status/{id}`
7. Frontend polls until `download_url` is ready

### PDF Tech:

* Chromium (Debian Bookworm ARM64)
* Puppeteer (skip Chromium download)
* `Browsershot::html()->noSandbox()`

---

# 📥 **Import System (CSV → Database)**

* Chunked parsing (5,000 rows at a time)
* Validates region, customers, product relationships
* Tracks:

  * Total rows
  * Processed rows
  * Errors
  * Job timestamps
* Async import status via `/orders/import-status/{id}`

---

# 🛡️ **Security**

### Middleware:

* Sanctum
* Role-based route protection
* CSRF-protected session state for browser
* Signed temporary URLs (cloud-ready)
* Audit logging

### Passwords:

* Bcrypt hashing
* Password reset flow
* In-app change-password form

---

# 🧭 **Frontend Pages (React)**

### `/login`

Authentication page with secure password toggle

### `/`

Dashboard overview for orders & reports

### `/orders`

Paginated order list + CSV import

### `/reports`

Preview & export interface

### `/jobs`

Live job progress monitoring (imports/exports)

### `/admin-dashboard`

User management + audit logs

### `/profile`

User info + password change

---

# 🤝 **Admin Capabilities**

Admins can:

* Create users
* Update user roles
* Remove users
* View audit logs
* Access all reports
* Perform all imports/exports

---

# 📘 **API Endpoints (Summary)**

### Auth

```
POST /login
POST /logout
GET  /user
```

### Profile

```
GET  /profile
POST /profile/change-password
```

### Orders

```
GET  /orders
POST /orders/import
GET  /orders/import-status/{id}
```

### Reports

```
POST /reports/preview
POST /reports/export
GET  /reports/status/{id}
GET  /reports/jobs
```

### Admin

```
GET    /admin/users
POST   /admin/users
PUT    /admin/users/{id}
DELETE /admin/users/{id}
GET    /admin/audit-logs
```

---

# 🛠️ **Tech Stack**

| Layer          | Technology                   |
| -------------- | ---------------------------- |
| Backend        | Laravel 11 + Octane (Swoole) |
| Frontend       | React + Vite                 |
| Database       | PostgreSQL 16                |
| Cache/Queue    | Redis 7                      |
| Queue Workers  | Laravel Horizon/Queue        |
| Infrastructure | Docker, NGINX                |
| PDF Engine     | Browsershot + Chromium       |
| Excel Engine   | Maatwebsite/Excel            |
| Authentication | Laravel Sanctum              |
| Logs           | Audit Log + Activity Log     |

---

# ⭐ **Credits**

Developed for **RedStreet Sneakers**, optimized for large-scale order processing and high-volume report generation.

Developed by: **Giancarlo Nonato** 🔥