# Smart Invoice Maker

Production ready Next.js 14 app for freelancers to create invoices quickly, export crisp PDFs, and optionally upgrade to Pro. No emojis and no em dashes used in UI.

## Stack
- Next.js 14 with App Router
- TypeScript, React, Tailwind CSS
- Prisma with SQLite
- NextAuth Credentials for optional local auth
- shadcn/ui components and lucide-react icons
- Zod validation
- Playwright based PDF render
- Gumroad license verification for Pro

## Scripts
- `pnpm dev` run dev server
- `pnpm build` build
- `pnpm start` start
- `pnpm seed` seed demo data
- `pnpm test` unit tests
- `pnpm test:e2e` Playwright e2e

## Env
Copy `.env.example` to `.env` and fill values.

## Run
1. `pnpm install`
2. `pnpm prisma migrate dev --name init`
3. `pnpm seed`
4. `pnpm dev`
5. Open http://localhost:3000

Demo user: `demo@example.com` and `demo123`.

## Gumroad License
Set `GUMROAD_PRODUCT_ID`, `GUMROAD_API_URL`, and optionally `GUMROAD_PERSONAL_TOKEN`.
The app checks licenses for Pro features. Validation is cached for 7 days.

## Privacy
No ads or trackers are embedded into invoices or exported PDFs. Ads only appear inside the app footer for free users.
