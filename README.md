# TrackOps — Job Application & Interview Tracker

A production-ready full-stack **Job Application & Interview Tracker** built with **React (Vite)**, **Tailwind CSS**, **Node.js**, **Express.js**, and **MongoDB (Mongoose)**.

## Developer Context
- **Developer:** Abhay Sharma
- **Education:** 3rd-year B.Tech in Computer Science & Engineering, Atria Institute of Technology, Bengaluru (Class of 2028)
- **Location:** Bengaluru, India
- **Focus Areas:** Full-Stack Web Development & Cybersecurity (SOC Analyst, Application Security)
- **Portfolio:** [abhay-sharma.com.np](https://abhay-sharma.com.np)

---

## Core Features
- **Authentication & Isolation:** JWT authentication (`HttpOnly` cookie + Bearer header support), `bcryptjs` password hashing, rate-limited auth routes, Zod schema validation, and strict per-user ownership checks.
- **Interactive Kanban Pipeline:** 4-column board (`Wishlist`, `Applied`, `Interview`, `Offer`) plus a collapsible `Rejected` archive powered by `@hello-pangea/dnd` with optimistic UI updates and automatic rollback on API failure.
- **URL-Synced Search & Filtering:** Search across company, role, and stack tags (`?search=`), filter by `priority`, `workMode`, and `dueSoon=true` (next 7 days) persisted via `useSearchParams`.
- **PDF Resume Management:** 5MB max `application/pdf` upload with Multer, PDF magic-byte verification (`%PDF-`), protected static serving under `/uploads/resumes`, and clean storage abstraction (`apps/api/src/modules/applications/storageService.js`) ready for S3/Cloudinary.
- **Notes, Deadlines & KPIs:** Slide-over drawer with Markdown notes editor/preview, datetime-local deadline reminders, 48-hour deadline & overdue alert banner, and top KPI stats strip.

---

## Project Structure
```text
job-tracker/
├── apps/
│   ├── web/
│   │   └── src/
│   │       ├── app/                 # App bootstrap, router, global styles
│   │       ├── features/
│   │       │   ├── applications/   # Dashboard, Kanban, application UI and helpers
│   │       │   └── auth/            # Auth state and login/register screens
│   │       └── shared/              # API client, shared UI, toast and developer info
│   └── api/
│       ├── src/
│       │   ├── config/              # Database connection
│       │   ├── modules/
│       │   │   ├── applications/   # Application model, routes, logic, upload/storage
│       │   │   └── auth/            # User model, auth routes, logic and validation
│       │   └── shared/              # Cross-module middleware
│       ├── seed.js
│       ├── tests/
│       └── uploads/resumes/
├── package.json     # Monorepo scripts
└── README.md
```

---

## Setup & Running Locally

1. **Configure environment variables:**
   - Copy `apps/api/.env.example` to `apps/api/.env` and set `MONGO_URI` and `JWT_SECRET`.
   - Copy `apps/web/.env.example` to `apps/web/.env` (`VITE_API_URL=http://localhost:5000/api`).

2. **Install dependencies:**
   ```bash
   npm run install:all
   ```

3. **Seed demo account & 8 sample applications:**
   ```bash
   npm run seed
   ```
   Demo credentials:
   - **Email:** `abhay@abhay-sharma.com.np`
   - **Password:** `DemoPassword123!`

4. **Start backend & frontend concurrently:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api`

5. **Run backend integration tests & frontend build:**
   ```bash
   npm test
   npm run build
   ```
