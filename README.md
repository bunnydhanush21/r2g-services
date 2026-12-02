# R2G Services Ltd (Rave to Grave) — Platform & How-To Manual

This repository hosts the **R2G Services Ltd (Rave to Grave)** electronic music curation platform, 3D WebGL emblem, REST API backend, and Admin Management Suite.

The entire clean, self-contained production project lives inside [`r2g-services/`](./r2g-services/) (and is also packaged in `r2g-services.zip`).

---

## Quick Start

```bash
cd r2g-services
npm run prod
```

* **Public Website**: `http://localhost:8000/`
* **Admin Suite**: `http://localhost:8000/admin`
* **Live Production (GitHub Pages)**: https://bunnydhanush21.github.io/r2g-services/
* **Live Admin Suite (GitHub Pages)**: https://bunnydhanush21.github.io/r2g-services/admin/

---

## Full Manual

See [`r2g-services/README.md`](./r2g-services/README.md) for the complete step-by-step manual covering:
1. Running locally (`npm run prod`, `npm start`, `npm run dev`)
2. Managing Events, Flyers (4:5 & 1:1 validator), Artist Roster, Showcase Gallery, and Client Leads in `/admin`
3. Updating website content, images, and the 3D `r2g-logo.glb` emblem
4. Building (`npm run build`) and verifying (`npm run verify`) the `dist/` production bundle
5. GitHub Pages CI/CD (`.github/workflows/deploy.yml`), VPS deployment, and PostgreSQL/Prisma migration
6. REST API endpoints and troubleshooting
