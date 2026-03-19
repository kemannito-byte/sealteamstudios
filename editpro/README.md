# EditPro — Post-Production Partner Platform

A full-stack photo/video editing service platform inspired by Pixieset.
Built with **React + Vite** (frontend), **Express** (backend), **MongoDB** (database).

---

## Project Structure

```
editpro/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/      # Shared UI components
│   │   ├── context/         # Auth context
│   │   ├── pages/           # Route-level pages
│   │   │   └── portal/      # Client + admin portal pages
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css        # Design tokens + global styles
│   ├── index.html
│   └── vite.config.js
│
├── server/                  # Express backend
│   ├── models/              # Mongoose models
│   │   ├── User.js
│   │   ├── Project.js
│   │   └── Invoice.js
│   ├── routes/              # REST API routes
│   │   ├── auth.js
│   │   ├── projects.js
│   │   ├── upload.js
│   │   ├── invoices.js
│   │   └── services.js
│   ├── middleware/
│   │   └── auth.js          # JWT auth + admin guard
│   ├── seed.js              # Demo data seeder
│   ├── index.js             # Server entry point
│   └── .env.example
│
└── package.json             # Root scripts (concurrently)
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB running locally (`mongod`) OR a MongoDB Atlas URI

### 1. Install dependencies

```bash
# From project root
npm run install:all
```

This installs root, client, and server dependencies in one command.

### 2. Configure environment

```bash
cd server
cp .env.example .env
# Edit .env — set MONGO_URI, JWT_SECRET, SMTP credentials
```

Minimal `.env` for local dev:
```
PORT=4000
MONGO_URI=mongodb://localhost:27017/editpro
JWT_SECRET=change_this_to_a_random_string
CLIENT_URL=http://localhost:5173
```

### 3. Seed demo data

```bash
cd server
node seed.js
```

Creates:
- **Admin**: `admin@demo.com` / `admin1234`
- **Client**: `client@demo.com` / `demo1234`
- 3 sample projects + 2 invoices

### 4. Run development servers

```bash
# From project root — starts both frontend and backend
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000

---

## Pages & Routes

### Public Website
| Route | Page |
|-------|------|
| `/` | Home — hero, before/after slider, ROI calculator, testimonials |
| `/services` | Services — filterable by photo/video |
| `/how-it-works` | 4-step process with visual timeline |
| `/pricing` | 3 pricing tiers + ROI calculator |
| `/about` | About + software stack |
| `/login` | Sign in |
| `/register` | Sign up + start free trial |

### Client Portal (`/portal/*`)
| Route | Page |
|-------|------|
| `/portal` | Dashboard — Kanban board, stats, recent activity |
| `/portal/projects` | Project list with filters |
| `/portal/projects/new` | Create new project |
| `/portal/projects/:id` | Project detail — files, messages, revisions |
| `/portal/invoices` | Invoice list + payment |
| `/portal/settings` | Profile, password, notifications |

### Admin Portal (`/admin/*`)
| Route | Page |
|-------|------|
| `/admin` | Admin dashboard — all client projects |
| `/admin/projects` | All projects table with inline status update |
| `/admin/projects/:id` | Project detail with delivery upload + status controls |
| `/admin/invoices` | All invoices — mark paid, create new |
| `/admin/settings` | Settings |

---

## API Reference

### Auth
```
POST   /api/auth/register      Create account
POST   /api/auth/login         Login → returns JWT
GET    /api/auth/me            Get current user
PUT    /api/auth/profile       Update profile
PUT    /api/auth/password      Change password
```

### Projects
```
GET    /api/projects           List (filtered by role)
GET    /api/projects/:id       Get single project
POST   /api/projects           Create project
PUT    /api/projects/:id       Update project
POST   /api/projects/:id/messages    Add message
POST   /api/projects/:id/revisions   Request revision
GET    /api/projects/admin/stats     Admin stats
```

### File Upload
```
POST   /api/upload/raw/:projectId     Upload raw files (client)
POST   /api/upload/deliver/:projectId Upload delivered files (admin)
GET    /api/upload/download/:pid/:fn  Download file
```

### Invoices
```
GET    /api/invoices           List invoices
GET    /api/invoices/:id       Get invoice
POST   /api/invoices           Create invoice (admin)
PUT    /api/invoices/:id       Update invoice (admin)
POST   /api/invoices/:id/pay   Mark as paid
```

### Services
```
GET    /api/services           List services (public)
GET    /api/services/:id       Get service details
```

---

## Key Features

### Client Portal
- **Kanban board** — Received → In Progress → Review → Completed
- **File upload** with drag-and-drop (react-dropzone), supports RAW, TIFF, JPG, MP4, MOV, ProRes
- **Project messaging** — threaded chat per project
- **Revision requests** — limited rounds per package, structured form
- **Download area** with 30-day expiry
- **Invoice payment** — pay on delivery flow

### Admin Portal
- **All projects table** with inline status dropdown
- **Deliver files** to clients via upload
- **Progress control** — set % completion and status
- **Client view** — see client details on each project
- **Invoice management** — create, send, mark paid

### Public Site
- **Before/After slider** — interactive drag comparison
- **ROI calculator** — live sliders showing value of outsourcing
- **Services catalogue** — filterable, priced
- **Testimonials, stats, CTAs**

---

## Design System

CSS custom properties in `client/src/index.css`:

```css
--ink, --ink-2, --ink-3      /* Text hierarchy */
--gold, --gold-light          /* Brand accent */
--cream, --paper, --white     /* Backgrounds */
--font-display: 'Cormorant Garamond'
--font-body: 'DM Sans'
```

Utility classes: `.btn`, `.btn-primary`, `.btn-secondary`, `.card`, `.badge-{status}`, `.input`, `.form-group`, `.skeleton`

---

## Deployment

### Frontend (Vercel / Netlify)
```bash
cd client
npm run build
# Deploy dist/ folder
# Set VITE_API_URL env var if backend is on different domain
```

### Backend (Railway / Render / VPS)
```bash
cd server
npm start
# Set all .env vars in platform dashboard
```

### MongoDB
Use [MongoDB Atlas](https://cloud.mongodb.com) free tier for production.
Set `MONGO_URI` to your Atlas connection string.

---

## Extending

### Add Stripe payments
```bash
cd server && npm install stripe
```
Add `stripeCustomerId` to User model (already present).
Create `/api/payments/create-intent` route using Stripe SDK.
Add Stripe.js to client checkout flow.

### Add email notifications
Nodemailer is already installed. Configure `SMTP_*` vars in `.env`.
Create an `emailService.js` util and call it from project status update routes.

### Add MASV / WeTransfer large file transfer
Replace the multer local storage with MASV API for files > 1GB.
MASV SDK: `npm install @masv/sdk`

### Add Cloudinary for image previews
```bash
cd server && npm install cloudinary
```
Generate watermarked preview URLs before delivering final files.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite 5, React Router 6 |
| Styling | Pure CSS with custom properties |
| File upload | react-dropzone + multer |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| Backend | Express 4 |
| Database | MongoDB + Mongoose |
| Notifications | react-hot-toast |
| Icons | lucide-react |

---

## License
MIT — use freely for your business.
