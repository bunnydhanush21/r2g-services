# R2G Services Ltd — Production Web Platform & Admin Suite

Complete, self-contained project folder for **R2G Services Ltd (Rave to Grave)** — featuring the Three.js Active Theory 3D metallic rotating emblem (`assets/r2g-logo.glb`), tour & events calendar, artist roster, 12-frame gallery lightbox, lead capture forms, unified REST backend (`backend/server.js`), Prisma/PostgreSQL database models, and the full **Admin Suite** (`/admin`).

## Project Structure

```text
r2g-services/
├── package.json              Build, verification, and server scripts
├── .env.example              Environment template (PORT, NODE_ENV, DATABASE_URL)
├── public/                   Clean source files (HTML, CSS, JS, Admin, Assets)
│   ├── index.html            Main platform with 3D WebGL emblem
│   ├── events.html           Events page
│   ├── artists.html          Artist roster page
│   ├── gallery.html          Gallery page
│   ├── about.html            Company overview
│   ├── contact.html          Contact & lead submission page
│   ├── admin/index.html      Admin Management Suite
│   ├── css/style.css         Design system stylesheet
│   ├── js/main.js            Navigation, reveals, parallax, preloader
│   └── assets/               Production photography + 3D GLB model
├── backend/
│   ├── server.js             Production HTTP + Gzip + Range + REST API server
│   ├── data.json             Persistent JSON datastore & static edge seed
│   ├── schema.sql            PostgreSQL DDL schema with triggers
│   └── react-components.tsx  React/Next.js Zod schemas & server actions
├── prisma/
│   └── schema.prisma         Prisma PostgreSQL schema
├── scripts/
│   ├── build.mjs             Production build compiler (outputs to dist/)
│   ├── verify.mjs            Post-build link, asset & JS syntax verifier
│   └── decrypt.mjs           Meshy GLB asset extraction utility
└── dist/                     Final compiled production build
```

## Production Commands

```bash
# 1. Build the final production bundle into dist/
npm run build

# 2. Verify all dist/ links, assets, manifests, and script syntax
npm run verify

# 3. Start the production server (serves dist/ with Gzip & security headers)
npm start

# Development mode (serves unminified public/ directly)
npm run dev
```

## Live Endpoints (Port 8000)

- **Main Platform**: `http://localhost:8000/`
- **Admin Suite**: `http://localhost:8000/admin`
- **API Health**: `http://localhost:8000/api/health`
- **REST API**: `/api/stats`, `/api/events`, `/api/artists`, `/api/gallery`, `/api/inquiries`, `/api/inquiries/export-csv`
