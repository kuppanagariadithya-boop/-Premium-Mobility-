# Code with Adithya — Premium Car Rental Platform

A full-stack automotive car rental web application built for **Code with Adithya** with React, TypeScript, Tailwind CSS, Framer Motion, React Hook Form + Zod, and an Express + SQLite REST API (plus a production-ready Supabase PostgreSQL + RLS migration schema).

---

## Completed Features

- **Home Page (`/`)**: Transparent-to-dark sticky navigation, full-screen cinematic automotive hero, floating availability search bar (`Pickup/Drop-off`, dates, category), featured vehicle showcase with category tabs, light editorial *Why Choose Us* contrast section, promotional banner, 3-step *How It Works* timeline, sample testimonial carousel (explicitly labeled as demo placeholders), final CTA, and 4-column footer.
- **Our Fleet (`/fleet`)**: Search by name/brand/model, filter by category, fuel type, transmission, seating capacity, and max daily price, sort by popularity or price (Low-High / High-Low), clear filters, and *Load More* pagination.
- **Vehicle Details (`/vehicles/:id`)**: Multi-image gallery switcher, full specs, availability & rental conditions, interactive rental duration & itemized cost calculator, and related vehicles.
- **Booking Request System (`/booking`)**: React Hook Form + Zod validation (prevents past dates, enforces `return_date > pickup_date`), automatic duration & tariff calculation, pre-submission summary review with edit capability, guest & authenticated submissions, and unique booking reference generation (`CWA-YYYYMMDD-XXXX`). Submitted requests are clearly tracked as *Pending* until team verification.
- **About Us (`/about`), Services (`/services`), Contact (`/contact`), Privacy (`/privacy`), Terms (`/terms`)**: Split showroom layout, 7 service cards with configurable offering badges and interactive detail modals, validated contact inquiry form (`POST /api/contact`), Google Maps embed, and WhatsApp integration.
- **Customer Authentication & Portal (`/login`, `/register`, `/dashboard`)**: Salted `scrypt` password hashing, HMAC-SHA256 signed tokens, password reset flow, customer profile management, booking history, and guest reference tracker.
- **Protected Admin Dashboard (`/admin`)**: Server-enforced RBAC (`requireAdmin` middleware) covering overview metrics, verified payment revenue tracking (reports *"No verified payment records yet"* until actual payments are recorded), full Vehicle CRUD + image upload (`POST /api/admin/upload`), Booking status workflow & payment recording, Customer history management, and Contact inquiry review.

---

## Quick Start (Local Development)

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables (optional for local dev)
Copy `.env.example` to `.env` if customizing ports, admin seed credentials, or business contact placeholders:
```bash
cp .env.example .env
```

### 3. Run Frontend + Backend together
```bash
npm run dev
```
- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:4000` (auto-creates `server/data/cwa_rentals.db` and seeds 10 sample vehicles + initial admin account)

### 4. Build & Type-check
```bash
npm run lint
npm run build
```

---

## Environment Variables

| Variable | Purpose | Default / Example |
|---|---|---|
| `PORT` | Express API port | `4000` |
| `JWT_SECRET` | HMAC-SHA256 signing secret (set strong 32+ char value in prod) | Local dev fallback |
| `CORS_ORIGIN` | Allowed frontend origins (comma-separated) | `http://localhost:5173` |
| `ADMIN_EMAIL` | Initial seeded administrator email | `admin@codewithadithya.example` |
| `ADMIN_PASSWORD` | Initial seeded administrator password (change in prod) | `ChangeMeAdmin!2026` |
| `VITE_API_BASE_URL` | Frontend API base path | `/api` |
| `VITE_BUSINESS_PHONE` | Configurable footer/contact phone placeholder | `+91 00000 00000` |
| `VITE_BUSINESS_EMAIL` | Configurable contact email | `concierge@codewithadithya.example` |
| `VITE_BUSINESS_WHATSAPP` | WhatsApp digits without `+` | `910000000000` |
| `VITE_BUSINESS_ADDRESS` | Showroom address string | Configurable placeholder |
| `VITE_BUSINESS_HOURS` | Operating hours string | `Mon - Sun: 08:00 AM - 09:00 PM` |
| `VITE_MAPS_QUERY` | Google Maps embed query | `Chennai,Tamil Nadu,India` |

---

## Database Setup & Supabase Migration

- **Local Development**: Automatically powered by Node.js built-in `node:sqlite` (`server/db.js`) writing to `server/data/cwa_rentals.db` with tables `users`, `vehicles`, `bookings`, `payments`, and `contact_messages`.
- **Supabase / PostgreSQL**: Run `supabase/schema.sql` in the Supabase SQL Editor to create all tables, foreign keys, check constraints, indexes, and Row Level Security (RLS) policies.

---

## Deployment Instructions

1. **Frontend (Vercel)**: Connect the repository root `code-with-adithya-rentals`, set build command `npm run build` and output directory `dist`. `vercel.json` handles SPA routing rewrites. Set `VITE_API_BASE_URL` to your hosted backend URL plus `/api` and configure `VITE_BUSINESS_*` values.
2. **Backend (Node 24+ Host / Render / Railway / Fly.io)**: Deploy `server/index.js` (`npm run server`) with `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `CORS_ORIGIN` configured.

---

## Items Requiring Real Business Configuration Before Commercial Launch

1. **Inventory & Pricing**: The 10 seeded vehicles and INR daily rates are flagged as demonstration data (`is_sample_data = true`). Update or replace them via `/admin/vehicles`.
2. **Testimonials & Brand Story**: Sample testimonial profiles and the brand story placeholder on `/about` should be replaced with verified reviews and company milestones.
3. **Contact & Maps**: Populate real phone, email, WhatsApp number, and physical address via `VITE_BUSINESS_*` and `VITE_MAPS_QUERY`.
4. **Transactional Email & Payment Gateway**: Connect an email provider (e.g., Resend/SMTP) in `/api/auth/forgot-password` and booking alerts, plus a payment gateway (e.g., Razorpay/Stripe) if online checkout is desired.

