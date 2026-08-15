# WishMate 🎂 — Never Miss a Moment That Matters

> **WishMate** is a privacy-conscious birthday reminder and optional auto-wishing platform built with Next.js 16, TypeScript, Tailwind CSS v4, and Supabase.

---

## 🌟 Solution Overview

Forgetting an important birthday of a friend, family member, or colleague can be embarrassing. At the same time, giving third-party tools access to your personal social media passwords, WhatsApp accounts, or email accounts poses severe security and privacy risks.

**WishMate** solves this with a privacy-first approach:

1. **Privacy-conscious data storage**: Store birthdays, notes, and preferences securely with database Row-Level Security (RLS).
2. **Authorized integrations only**: We never ask for or store Instagram, WhatsApp, Gmail, or social media passwords. Automatic messaging uses official APIs (like Resend for email or Meta Cloud API for WhatsApp).
3. **Graceful Fallback**: If no messaging integration is configured or auto-send is disabled, WishMate operates as a full-featured reminder application, notifying you in advance so you can wish them manually.

---

## 🚀 Features

- **🔒 Privacy First & Row-Level Security**: Every user's data is strictly isolated using Supabase RLS. Client-provided user IDs are never trusted.
- **🎂 Smart Birthday Tracking**: Track birthdays with or without a birth year. Easily see upcoming ages and days remaining.
- **📅 Interactive Calendar**: Monthly calendar grid with recurring annual birthday indicators, custom leap-day handling, and single-click date inspection.
- **🔔 Timely Reminders & Cron Scheduler**: Secure, idempotent daily processing that schedules email or push reminders before or on the birthday.
- **✉️ Authorized Auto-Wishes**: Optionally send automated, personalized birthday wishes via official providers (e.g. Resend Email) with consent confirmation.
- **💬 Reusable Message Templates**: Manage customized templates with safe placeholder injection (`{{name}}`, `{{age}}`, `{{relationship}}`).
- **📊 Activity & Delivery Logs**: Full audit trail of scheduled reminders, successful deliveries, retries, and failures.
- **⚙️ Preferences & Customization**: Configure your timezone, default reminder time, days-before offset, and Feb 29 leap-day preference (Feb 28 vs Mar 1).
- **📦 Data Export & Account Deletion**: Export all your data as JSON or perform permanent account deletion with explicit typed confirmation.

---

## 🛠️ Technology Stack

- **Framework**: Next.js 16 (App Router with Turbopack)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS v4
- **Database & Auth**: Supabase PostgreSQL + Supabase Auth (`@supabase/ssr`)
- **Validation**: Zod
- **Icons**: Lucide React
- **Email Delivery**: Resend SDK
- **Testing**: Vitest + Testing Library
- **Scheduler**: Protected Cron API Endpoint (`/api/cron/process`)

---

## 🏗️ Architecture Overview

```mermaid
flowchart TD
    subgraph Client [Browser Client]
        A[Next.js Frontend] --> B[Supabase Auth Client]
    end

    subgraph Server [Next.js App Server]
        C[Middleware / Route Guard]
        D[Server API Routes]
        E[Validation & Calculations]
    end

    subgraph Database [Supabase Cloud]
        F[(PostgreSQL + RLS)]
    end

    subgraph Scheduler [Protected Cron]
        G[Vercel Cron / Scheduler] -->|POST /api/cron/process + Bearer Secret| H[Job Processor]
    end

    subgraph Messaging [Official Providers]
        H --> I[Resend Email Provider]
        H --> J[Browser Push Provider]
        H --> K[Fallback Reminder Log]
    end

    A -->|HTTPS| C
    C --> D
    D --> E
    D -->|Row-Level Security| F
    H -->|Service Role| F
```

---

## 📁 Project Structure

```text
wishmate/
├── app/
│   ├── (dashboard)/
│   │   ├── activity/          # Activity history page
│   │   ├── birthdays/         # Birthday list, add, detail, edit pages
│   │   ├── calendar/          # Interactive monthly calendar
│   │   ├── dashboard/         # User dashboard & summary stats
│   │   ├── settings/          # Profile, preferences, integrations, export, deletion
│   │   └── templates/         # Message template manager
│   ├── api/
│   │   ├── activity/          # Activity logs API
│   │   ├── birthdays/         # Birthday CRUD API
│   │   ├── calendar/          # Calendar data API
│   │   ├── cron/process/      # Protected cron scheduler endpoint
│   │   ├── dashboard/         # Dashboard statistics API
│   │   ├── health/            # Application health check
│   │   ├── integrations/      # Provider status check API
│   │   ├── settings/          # Profile & data export/deletion API
│   │   └── templates/         # Template CRUD API
│   ├── auth/callback/         # Supabase auth redirect callback
│   ├── forgot-password/       # Password reset request
│   ├── login/                 # User login page
│   ├── privacy/               # Privacy policy
│   ├── register/              # Account registration
│   ├── reset-password/        # Password reset form
│   ├── terms/                 # Terms of service
│   ├── globals.css            # Tailwind v4 theme & global styles
│   ├── layout.tsx             # Root layout with Toast provider
│   └── page.tsx               # Public landing page
├── components/
│   ├── layout/                # Navbar, Footer, DashboardLayout
│   └── ui/                    # Toast notification system
├── lib/
│   ├── auth/                  # Supabase server & client initialization
│   ├── birthdays/             # Pure calculation & date math functions
│   ├── database/              # Seed scripts & DB helpers
│   ├── notifications/         # Idempotent job scheduler & processor
│   ├── providers/             # Provider abstraction (Email, Mock, Push)
│   ├── templates/             # Template renderer with HTML escaping
│   ├── validation/            # Zod validation schemas
│   ├── env.ts                 # Environment variable validation
│   └── types.ts               # Complete TypeScript interface definitions
├── supabase/
│   └── migrations/
│       ├── 001_initial_schema.sql
│       ├── 002_rls_policies.sql
│       └── 003_seed_templates.sql
├── tests/
│   └── unit/                  # Vitest unit tests (calculations, templates, schemas)
├── .env.example
├── LICENSE
├── README.md
├── SECURITY.md
├── vercel.json
└── vitest.config.ts
```

---

## 💻 Local Setup Instructions

### 1. Prerequisites
- Node.js >= 20.0.0
- npm >= 10.0.0

### 2. Clone repository & install dependencies
```bash
git clone https://github.com/your-username/wishmate.git
cd wishmate
npm install
```

### 3. Environment Variables
Copy `.env.example` to `.env.local` and configure your credentials:

```bash
cp .env.example .env.local
```

Required minimum variables for local development:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
CRON_SECRET=your-local-cron-secret
```

### 4. Apply Database Migrations
Run the SQL files in `supabase/migrations/` in order on your Supabase SQL Editor:
1. `001_initial_schema.sql`
2. `002_rls_policies.sql`
3. `003_seed_templates.sql`

### 5. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Testing Commands

WishMate includes a unit test suite covering date math, December-to-January rollover, leap years, template rendering, and Zod schemas:

```bash
# Run unit tests with Vitest
npm test

# Run TypeScript type check
npm run type-check

# Run ESLint
npm run lint

# Production build test
npm run build
```

---

## 🔒 Security and Privacy Design

- **Third-Party Passwords**: WishMate *never* requests or stores passwords for Instagram, WhatsApp, Gmail, or any other third-party platform.
- **Row-Level Security**: PostgreSQL RLS policies ensure authenticated users can only `SELECT`, `INSERT`, `UPDATE`, or `DELETE` records matching their own `auth.uid()`.
- **Protected Scheduler**: The `/api/cron/process` endpoint is protected by a Bearer token matching `CRON_SECRET`.
- **Safe Template Rendering**: Placeholders (`{{name}}`, `{{age}}`, `{{relationship}}`) are sanitized and HTML-escaped to prevent XSS. Unrecognized placeholders are stripped.

---

## ⚠️ Important Limitation Notice

```text
WishMate does not request or store third-party social-media passwords. Automatic messages require an officially supported and authorized integration (such as Resend for Email or Meta Cloud API for WhatsApp). Without an active integration, WishMate operates as a full-featured reminder application so the user can send the wish manually.
```

---

## 📜 License

Distributed under the MIT License. See [`LICENSE`](file:///d:/Desktop/wishmate/LICENSE) for details.
