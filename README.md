# College Event Hub

A complete, standalone **MERN** College Event Management System with **QR Ticket Check-in**, **In-App Notifications**, **Analytics**, and an **Automated Certificate Generation, Approval & QR Verification Module**.

Built with a **feature-based modular architecture** separating domain modules cleanly across both backend and frontend.

---

## 1. Tech Stack

- **Frontend:** React.js (Vite), JavaScript, React Router DOM, Tailwind CSS, Axios, Context API, Lucide React, Recharts, `html5-qrcode`
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, `bcryptjs`, `express-validator`, Multer, Cloudinary (with local disk fallback), `qrcode`, `pdf-lib`, `sharp`, `json2csv`

---

## 2. Project Structure

```text
college-event-hub/
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── config/          # env, db, cloudinary, multer
│       ├── middleware/      # auth (JWT + RBAC), validate, error handler
│       ├── utils/           # ApiError, asyncHandler, csv
│       ├── scripts/seed.js  # Demo data seeding script
│       ├── modules/
│       │   ├── auth/
│       │   ├── users/
│       │   ├── events/
│       │   ├── registrations/
│       │   ├── attendance/
│       │   ├── notifications/
│       │   ├── feedback/
│       │   ├── analytics/
│       │   └── certificates/
│       │       ├── template.model.js
│       │       ├── certificate.model.js
│       │       ├── template.service.js
│       │       ├── generation.service.js
│       │       ├── approval.service.js
│       │       ├── verification.service.js
│       │       ├── storage.service.js
│       │       ├── certificate.validation.js
│       │       ├── certificate.controller.js
│       │       └── certificate.routes.js
│       └── server.js
├── frontend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── components/ui/   # Loader, EmptyState, Modal, ConfirmDialog, Badge
│       ├── context/         # AuthContext, ToastContext
│       ├── layouts/         # PublicLayout, DashboardLayout
│       ├── routes/          # AppRoutes, ProtectedRoute
│       ├── utils/           # api (Axios), format
│       └── modules/
│           ├── auth/
│           ├── events/
│           ├── registrations/
│           ├── attendance/
│           ├── notifications/
│           ├── feedback/
│           ├── analytics/
│           └── certificates/
│               ├── pages/
│               ├── components/
│               ├── services/
│               └── hooks/
├── .gitignore
└── README.md
```

---

## 3. Setup & Startup Commands

### Backend
```bash
cd college-event-hub/backend
cp .env.example .env
npm install
npm run seed
npm run dev
```
Backend runs at: `http://localhost:5000`

### Frontend
```bash
cd college-event-hub/frontend
cp .env.example .env
npm install
npm run dev
```
Frontend runs at: `http://localhost:5173`

---

## 4. Demo Login Credentials (after `npm run seed`)

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@collegeeventhub.edu` | `Admin@12345` |
| **Student** | `aarav@student.edu` | `Password@123` |
| **Student** | `priya@student.edu` | `Password@123` |
| **Student** | `rohan@student.edu` | `Password@123` |
| **Student** | `sneha@student.edu` | `Password@123` |
| **Student** | `vikram@student.edu` | `Password@123` |

---

## 5. Key Architectural Notes

- **Authentication & Authorization:** Public signup (`POST /api/auth/register`) always assigns `role: "student"`. Admin accounts are created only via the seed script. Every protected endpoint independently verifies JWT and role.
- **Seat Allocation Transactions:** `registration.service.js` uses MongoDB multi-document transactions when running on a replica set / Atlas. If run on standalone local MongoDB, it safely falls back to an atomic conditional `findOneAndUpdate` (`registeredCount < maxSeats`) with automatic rollback on failure.
- **QR Ticket Attendance:** Tickets store a random `TKT-...` identifier (no sensitive user data). Admins can scan via camera (`html5-qrcode`) or enter ticket IDs manually.
- **Certificate Lifecycle:** `DRAFT → GENERATED → PENDING_APPROVAL → PUBLISHED` (or `REJECTED` / `REVOKED`). Templates store normalized coordinates (`0..1`) so PDF overlays (`pdf-lib` + `qrcode`) stay accurate at any resolution. Public verification (`/verify/:certificateId`) queries MongoDB and never exposes private student contact details.
- **Storage Fallback:** Event banners, certificate templates, and generated PDFs automatically use **Cloudinary** if credentials are configured in `.env`, or fall back cleanly to local disk (`backend/uploads/`) served via `/uploads`.
