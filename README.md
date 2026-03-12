# FIS Galaxy Roadmap Prototype (v0.5)

Web-first prototype built on Next.js + TypeScript with:
- Canonical capability/phase/scenario schema (`zod`)
- Local file-backed datastore (`data/store.json`)
- Interactive Galaxy + Domain Cluster views
- Multi-filter controls and shareable URL state
- Rule-based institution simulator and scenario builder lite

## Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Scripts

- `npm run dev` - local app
- `npm run build` - production build
- `npm run start` - production server
- `npm test` - unit/integration tests (Vitest)
- `npm run test:e2e` - Playwright tests

## API (v0.5)

- `GET /api/health`
- `GET /api/capabilities`
- `POST /api/capabilities`
- `PATCH /api/capabilities/:id`
- `POST /api/capabilities/bulk`
- `GET /api/phases`
- `POST /api/phases`
- `PATCH /api/phases/:id`
- `POST /api/phases/reorder`
- `GET /api/scenarios`
- `POST /api/scenarios`
- `GET /api/scenarios/:id`
- `POST /api/simulate`
- `GET /api/export/state?state=...`

## Notes

- Seed data is auto-generated on first store load with 35 capabilities across 7 domains and 5 phase values.
- Storage is local for prototype speed; interface boundaries are isolated for managed DB migration before semi-public Vercel usage.
