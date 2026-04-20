## AI Content Generator (Next.js + Tailwind)

Starter web app for persona-based, brand-guided, platform-optimized content creation with auto-scheduling workflows.

### Features included

- Persona settings (voice, style, writing direction)
- Brand guide settings (logo URL, font family, color palette)
- Multi-platform optimization targets:
  - TikTok
  - Instagram feed
  - Instagram story
  - Facebook
  - LinkedIn
  - X
- Auto-scheduling tab with cron + timezone inputs
- API routes for `personas`, `brand-kits`, `generate`, and `schedule`

### Current architecture

- Frontend: Next.js App Router + Tailwind CSS
- Backend: Next.js Route Handlers in `src/app/api/*`
- Data: Prisma ORM + SQLite (`prisma/schema.prisma`, `src/lib/prisma.ts`)
- AI integration layer: `src/lib/ai-providers.ts`
- Content optimization logic: `src/lib/content-optimizer.ts`
- Scheduling: stub implementation ready for Google Cloud Scheduler integration

### Run locally

```bash
npm install
npx prisma migrate dev
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Environment variables

Copy `.env.example` to `.env` and fill:

- `VEO_API_KEY` for Google Veo 3.1 calls
- `NANO_BANANA_API_KEY` for Nano Banana 2 calls
- `USE_MOCK_AI=true` only if you want local mock generation without provider keys

### API quick test

- `POST /api/personas`
- `POST /api/brand-kits`
- `POST /api/generate`
- `POST /api/schedule`
- `GET /api/personas`
- `GET /api/brand-kits`
- `GET /api/generate`
- `GET /api/schedule`

### Next integrations

1. Replace provider endpoint payload parsing with official final API contracts
2. Move SQLite to Postgres/Supabase/Firestore for production
3. Replace scheduler stub with Google Cloud Scheduler + Pub/Sub
4. Add OAuth and posting connectors for each social platform
5. Add media upload and render pipeline for short-form videos

### Notes

- This is a functional MVP scaffold for fast iteration.
- SQLite persists app data between restarts.
- Cron scheduling endpoint currently creates local stub jobs only.

### Helpful docs

- [Next.js docs](https://nextjs.org/docs)
- [Tailwind docs](https://tailwindcss.com/docs)
- [Google Cloud Scheduler docs](https://cloud.google.com/scheduler/docs)
