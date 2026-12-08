# SwiftParcel — Courier Booking & Tracking System

**Course:** ITUE301 — Advanced Web Development Frameworks (Set A)  
**Student ID:** 24DIT026  
**Repository:** `itue301-exam-24DIT026-A`  

SwiftParcel is a full-stack courier booking and parcel tracking platform built with React (Vite), Express.js, and MongoDB (Mongoose). Customers can register, log in, book parcels with live price estimation, track parcels, filter by status, and cancel bookings. Delivery agents can update parcel statuses step-by-step and toggle courier hub availability.

---

## Project Structure

```text
itue301-exam-24DIT026-A/
├── backend/
│   ├── cache/hubCache.js
│   ├── config/db.js
│   ├── events/parcelEvents.js
│   ├── listeners/notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── seed.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AgentPanel.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyParcelsPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── .gitignore
└── README.md
```

---

## Setup & Run Instructions

### 1. MongoDB Setup
1. Ensure MongoDB Server is running locally on `mongodb://127.0.0.1:27017` (or use an Atlas URI).
2. Copy `.env.example` values into `backend/.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_secret_key
   ```
3. Seed sample hubs and user accounts (`Customer`, `Hub` collections):
   ```bash
   cd backend
   npm install
   node seed.js
   ```
   - Seeded Customer: `prisha@swiftparcel.com` / `Customer@123` (`role: "customer"`)
   - Seeded Agent: `agent@swiftparcel.com` / `Agent@123` (`role: "agent"`)

### 2. Backend Run Instructions
```bash
cd backend
npm install
npm start
# or: node server.js
```
The API server listens on `http://localhost:5000`.

### 3. Frontend Run Instructions
Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api/v1
```
Then install and start Vite:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Task 3: Richardson Maturity Model Level

This API reaches **Level 2** of the Richardson Maturity Model.  
Resources are modeled with clear, noun-based URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/parcels/:id/cancel`), and operations use appropriate HTTP methods (`GET`, `POST`, `PATCH`) along with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing Level 3 HATEOAS hypermedia links.

---

## Task 2: Lazy Loading Bundle-Size Measurements (`npm run build`)

| Build Configuration | Main JS Bundle (`index-*.js`) | Gzip Size | Lazy Chunk (`AgentPanel-*.js`) |
| --- | --- | --- | --- |
| Before `React.lazy` (static import) | `176.78 kB` | `57.00 kB` | None (bundled in main) |
| After `React.lazy` + `Suspense` | `175.11 kB` | `56.81 kB` | `2.97 kB` (`gzip: 1.34 kB`) |

Moving `AgentPanel` to `React.lazy(() => import('./pages/AgentPanel'))` splits agent-only code out of the initial bundle so customers never download `/agent` code unless that route is visited.

---

## Task 5: Cache Performance (`GET /api/v1/hubs`)

Measured via `requestLogger` server response times (`node-cache`, 60-second TTL, key `hubs:all`):

| Request # | Cache MISS (`X-Cache: MISS`) | Cache HIT (`X-Cache: HIT`) |
| --- | --- | --- |
| Run 1 | `26 ms` | `2 ms` |
| Run 2 (after `PATCH` invalidation) | `4 ms` | `1 ms` |
| Run 3 (after `PATCH` invalidation) | `4 ms` | `1 ms` |
| **Average** | **`11.33 ms`** | **`1.33 ms`** |

**Interpretation:** Cache hits are roughly **8.5x faster** on average because `node-cache` serves the hub list directly from Node.js RAM instead of querying MongoDB over TCP and deserializing documents.

---

## Task 5: Multi-Instance Scaling Analysis

When running 3 backend instances behind a load balancer, an in-memory `node-cache` causes **cache inconsistency** because each instance maintains its own isolated RAM cache—invalidating `hubs:all` on Instance 1 leaves stale hub data cached on Instances 2 and 3. Similarly, an in-process `EventEmitter` only notifies listeners within the same Node.js process and loses pending events if that process crashes or restarts. To achieve **stateless service design**, replace `node-cache` with a shared external cache such as **Redis**, and replace the local `EventEmitter` with a durable message broker/queue such as **RabbitMQ** or **Redis + BullMQ**, allowing any backend instance to serve identical cached state and offload asynchronous notifications reliably.
