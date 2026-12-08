# MediSlot – Clinic Appointment Booking System

**Subject:** ITUE301 – Advanced Web Development Frameworks  
**University:** CHARUSAT (B.Tech Semester 5 Open-Book Practical Examination – Set B)

---

## 1. Project Overview

**MediSlot** is a full-stack MERN clinic appointment booking platform designed with role-based access control for **Patients**, **Doctors**, and **Admins**. Patients can register, browse available doctors with specializations and fees, book in-person or video consultations (with automatic 20% video discount), filter appointments client-side, and cancel booked slots. Doctors can sign in to a lazy-loaded **Doctor Panel** to toggle availability and advance patient appointments sequentially through the consultation workflow.

---

## 2. Technologies Used

- **Frontend:** React 18, Vite 5, React Router DOM v6, Axios, Context API, `React.lazy` & `Suspense`, CSS3
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcrypt`, `node-cache`, Node.js `EventEmitter`, `cors`, `dotenv`
- **Database:** MongoDB, Mongoose ODM

---

## 3. Features

- **Role-Based Authentication:** Secure registration (forced `patient` role), `bcrypt` password hashing, and 1-hour JWT authentication (`authGuard` & `authorize` middleware).
- **Controlled Booking & Live Fee Preview:** Real-time payable fee calculation during render (100% for in-person, 80% rounded to nearest rupee for video); backend enforces fee calculation and ignores client-sent fees.
- **Double-Booking Prevention & Slot Reuse:** Rejects conflicting non-cancelled slots with `HTTP 409`, while allowing cancelled slots to be booked again.
- **Client-Side Multi-Filter Appointments View:** Filter fetched appointments simultaneously by Status and Visit Type without extra API calls, with confirmation dialog before cancellation and in-place React state updates.
- **Route-Level Code Splitting:** `DoctorPanel` is lazy-loaded with `React.lazy()` and `Suspense` (`"Loading doctor tools..."`) so patient sessions do not download doctor tools upfront.
- **In-Memory Caching (`node-cache`):** Caches `GET /api/v1/doctors` for 60 seconds (`doctors:all`) with `X-Cache: MISS` / `HIT` headers and invalidates on `PATCH /api/v1/doctors/:id`.
- **Event-Driven Async Reminders (`EventEmitter`):** Emits `appointment-booked` after saving an appointment to simulate a 2-second SMS reminder asynchronously without blocking the `HTTP 201` response.

---

## 4. Project Folder Structure

```text
itue301-exam/
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── config/
│   │   ├── cache.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── appointmentController.js
│   │   ├── authController.js
│   │   └── doctorController.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   └── seed/
│       └── seedData.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── AppointmentCard.jsx
        │   ├── NavBar.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   └── AuthContext.jsx
        ├── pages/
        │   ├── BookAppointmentPage.jsx
        │   ├── DoctorPanel.jsx
        │   ├── LoginPage.jsx
        │   └── MyAppointmentsPage.jsx
        └── services/
            └── api.js
```

---

## 5. Prerequisites

- **Node.js** v18+ (tested on Node v24.13.0) and **npm**
- **MongoDB Community Server** (running locally on `127.0.0.1:27017` or MongoDB Atlas URI)
- **Postman** (for API, caching, and header testing)
- **MongoDB Compass** (optional GUI to inspect collections)

---

## 6. MongoDB Setup

1. Ensure the MongoDB service is running (`MongoDB Server` on Windows or `mongod`).
2. Configure `MONGO_URI=mongodb://127.0.0.1:27017/medislot` in `backend/.env`.
3. Run the seed script from `backend/` to insert 4 doctors (including 1 with `isAvailable: false`) and demo patient/doctor login accounts:
   ```bash
   cd backend
   npm run seed
   ```
   **Seeded Test Accounts:**
   - **Patient:** `patient@medislot.com` / `password123`
   - **Doctor:** `doctor@medislot.com` / `password123`

---

## 7. Environment Variables

Create `backend/.env` (from `backend/.env.example`):
```env
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=replace_with_a_strong_secret_key
PORT=5000
```

Create `frontend/.env` (from `frontend/.env.example`):
```env
VITE_API_URL=http://localhost:5000
```

> Never commit actual `.env` files to Git. `.env` is already listed in `.gitignore`.

---

## 8. Installation Commands

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

*(On Windows PowerShell if `npm.ps1` execution policy is restricted, use `npm.cmd` instead of `npm`.)*

---

## 9. Frontend Startup Instructions

```bash
cd frontend
npm run dev
```
The Vite development server starts at `http://localhost:5173`.

To build the production bundle and inspect chunks:
```bash
cd frontend
npm run build
```

---

## 10. Backend Startup Instructions

```bash
cd backend
npm start
# or:
node server.js
```
The Express server starts at `http://localhost:5000`.

---

## 11. API Endpoint Documentation

Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register a new user (always forces `role: "patient"`). Returns 1h JWT. |
| `POST` | `/auth/login` | Public | Authenticate user (`email`, `password`). Returns 1h JWT & user object. |
| `GET` | `/doctors` | Public | Fetch all doctors. Cached 60s (`X-Cache: MISS` or `HIT`). |
| `PATCH` | `/doctors/:id` | Doctor / Admin | Update doctor details/availability. Deletes `doctors:all` cache key. |
| `POST` | `/appointments` | Patient | Validate payload, verify doctor availability & slot, compute fee on server, emit `appointment-booked`, return `201`. |
| `GET` | `/appointments/my` | Patient | Fetch logged-in patient's appointments sorted newest first, populated with doctor `name` & `specialization`. |
| `GET` | `/appointments` | Doctor / Admin | Fetch clinic appointments for `DoctorPanel` status management. |
| `PATCH` | `/appointments/:id/cancel` | Patient (Owner) | Cancel an appointment only if `status === "booked"`. |
| `PATCH` | `/appointments/:id/status` | Doctor / Admin | Advance status strictly forward: `booked` → `checked-in` → `in-consultation` → `completed`. |

---

## 12. Test Instructions for Postman

1. **Auth & Role Verification:**
   - `POST /api/v1/auth/register` with `{ "name": "Asha Patel", "email": "asha@example.com", "password": "password123", "phone": "9876543210", "role": "admin" }` → Verify `201 Created` and returned `user.role === "patient"`.
   - `POST /api/v1/auth/login` with `{ "email": "doctor@medislot.com", "password": "password123" }` → Copy `token` for doctor tests.
   - `POST /api/v1/auth/login` with `{ "email": "patient@medislot.com", "password": "password123" }` → Copy `token` for patient tests.
2. **Doctors Cache (`MISS` → `HIT` → Invalidation):**
   - Send `GET /api/v1/doctors` → Check response header `X-Cache: MISS` and note response time.
   - Send `GET /api/v1/doctors` immediately again (3 times) → Check response header `X-Cache: HIT` and note response times.
   - Send `PATCH /api/v1/doctors/<doctorId>` with Bearer **doctor** token and `{ "isAvailable": false }` → Cache key `doctors:all` is deleted.
   - Send `GET /api/v1/doctors` again → Verify `X-Cache: MISS` and updated `isAvailable: false` (repeat 3 times across fresh cache expiries/invalidations to record 3 `MISS` values).
   - Restore availability with `{ "isAvailable": true }`.
3. **Appointment Booking (`201`) & Double-Booking (`409`):**
   - `POST /api/v1/appointments` with Bearer **patient** token:
     ```json
     {
       "doctorId": "<availableDoctorId>",
       "date": "2026-12-25",
       "timeSlot": "10:00",
       "visitType": "video"
     }
     ```
   - Verify `201 Created`, generated `appointmentNo`, and backend-calculated `fee` (80% of doctor's `consultationFee`).
   - Send the exact same `POST /api/v1/appointments` request again → Verify `409 Conflict`.
4. **Event-Driven Async Reminder Log Order:**
   - Watch the backend terminal immediately after sending `POST /api/v1/appointments`:
     1. `[REMINDER] start | ...`
     2. `[...] POST /api/v1/appointments 201 - Xms` (`requestLogger` logs HTTP 201 immediately)
     3. ~2 seconds later: `[REMINDER] done | ...`
5. **Cancellation & Forward-Only Status Transitions:**
   - `PATCH /api/v1/appointments/<id>/cancel` with Bearer **patient** token → `200 OK` (`status: "cancelled"`). Re-booking that slot now succeeds with `201`.
   - `PATCH /api/v1/appointments/<id>/status` with Bearer **doctor** token: test `{ "status": "completed" }` on a `booked` appointment → `400 Bad Request`; then advance `checked-in` → `in-consultation` → `completed` → `200 OK`.

---

## 13. Richardson Maturity Model Level

**Level 2 – HTTP Verbs & Status Codes**

MediSlot separates endpoints by domain resources (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/auth`) and uses semantic HTTP methods (`GET`, `POST`, `PATCH`) along with accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement Level 3 HATEOAS hypermedia links in JSON payloads.

---

## 14. Lazy Loading Bundle-Size Comparison

Observed from `npm run build` (`vite build`) in `frontend/`:

| Build Strategy | Main Entry Chunk (`index-*.js`) | Lazy Chunk (`DoctorPanel-*.js`) | Observation |
| :--- | :--- | :--- | :--- |
| **With `React.lazy()` (Implemented)** | `426.73 kB` (`143.42 kB` gzip) | `11.35 kB` (`3.35 kB` gzip) | `DoctorPanel` code is split into its own chunk and fetched only when navigating to `/doctor`. |
| **Without `React.lazy()` (Eager Baseline)** | *Record if testing eager import* | `0 kB` (bundled into main) | All doctor panel code is downloaded upfront by every patient on initial page load. |

---

## 15. Cache Response-Time Measurement Table

Collect actual measurements in Postman using `GET http://localhost:5000/api/v1/doctors` (use `PATCH /api/v1/doctors/:id` or wait 60s between `MISS` runs):

| Run | `X-Cache: MISS` Time (ms) | `X-Cache: HIT` Time (ms) |
| :--- | :---: | :---: |
| **Run 1** | _[Enter Postman ms]_ | _[Enter Postman ms]_ |
| **Run 2** | _[Enter Postman ms]_ | _[Enter Postman ms]_ |
| **Run 3** | _[Enter Postman ms]_ | _[Enter Postman ms]_ |
| **Average** | _[Average MISS ms]_ | _[Average HIT ms]_ |

**Interpretation Template:** Serving `GET /api/v1/doctors` from in-memory `node-cache` eliminates MongoDB query and network serialization overhead, noticeably reducing average response latency on `HIT` requests compared to database-backed `MISS` requests.

---

## 16. Scaling Analysis (Three Backend Instances Behind a Load Balancer)

When running three MediSlot Node.js instances behind a load balancer, `node-cache` lives in each process's local RAM, so cache updates or invalidations (`PATCH /api/v1/doctors/:id`) on one instance leave stale data on the other two. Similarly, in-process `EventEmitter` events only execute on the instance handling the `POST` request, meaning reminders are neither shared nor guaranteed across crashes or restarts. Simultaneous requests for the same doctor slot routed to different instances can also pass the read-before-write check concurrently and cause a double-booking race condition. To scale horizontally, use **Redis** as a shared distributed cache, a **shared message queue (e.g., RabbitMQ)** for background reminder jobs, **MongoDB atomic operations/transactions with a partial unique index** (`status !== 'cancelled'`) on `{ doctorId, date, timeSlot }`, and a **stateless backend architecture**.

---

## 17. Screenshot Checklist (Final Report)

- [ ] **1.** `MyAppointmentsPage` showing `AppointmentCard`s, coloured status badges, and both Status + Visit Type filters.
- [ ] **2.** Postman showing successful `POST /api/v1/appointments` with status `201 Created`.
- [ ] **3.** Postman showing `409 Conflict` for a double-booked slot.
- [ ] **4.** Terminal `vite build` output showing separate `DoctorPanel-*.js` chunk.
- [ ] **5.** Chrome DevTools Network tab under **Slow 3G** showing `DoctorPanel` chunk loads only when navigating to `/doctor`.
- [ ] **6.** Postman response headers showing `X-Cache: MISS` and `X-Cache: HIT`.
- [ ] **7.** Backend terminal logs showing `POST /api/v1/appointments 201` logged **before** `[REMINDER] done`.
- [ ] **8.** MongoDB Compass showing a saved `appointments` document in the `medislot` database.
