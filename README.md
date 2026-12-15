# SeedPath

A two-sided web platform. Entrepreneurs from low-income families enter a business idea and get a funding-ready proposal. Impact investors see every proposal on a dashboard, scored on financial viability and social impact, and shortlist the ones that match what they fund.

The AI only writes and explains text. Forecasts, scores and matches all come from our own code. The full spec and task list are in [CLAUDE.md](CLAUDE.md). What is left to build is in [HANDOVER.md](HANDOVER.md).

## Run it locally

You need Node.js 22.12 or newer (we develop on 24).

1. Install packages: `npm install`
2. Copy the env template: `cp .env.example .env.local`
3. Create a project at [supabase.com](https://supabase.com), run [supabase/schema.sql](supabase/schema.sql) in its SQL editor, and put its URL, publishable key and secret key in `.env.local`
4. Create an API key at [console.groq.com](https://console.groq.com) and add it to `.env.local` as `GROQ_API_KEY`
5. Start the app: `npm run dev`, then open http://localhost:3000

Without the Supabase secret key, proposals can't be saved. Without a Groq key, proposals are saved without the written plan and lose its 20 points.

New accounts must confirm their email before logging in, unless you turn off "Confirm email" in the Supabase dashboard under Authentication > Sign In / Providers > Email.

## Try the baker example

1. Create a founder account and log in.
2. Click **Fill in the baker example**, then **Create my proposal**.
3. You should see a funding score of 100, low risk and breakeven in month 3.

The example lives in [examples/baker.json](examples/baker.json), with a saved plan to use when the AI isn't available.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm test` | Run the tests in `lib/**/*.test.ts` |
| `npm run typecheck` | Check types |
| `npm run lint` | Check code style |
| `npm run build` | Build for production |

## Layout

- `app/`: pages and API routes
- `components/`: shared interface pieces
- `lib/types.ts`: the shared types. All money is whole cents
- `lib/forecast.ts`, `lib/funding.ts`: forecast, funding score and risk level
- `lib/ai.ts`: writes the plan. It never sees the founder's figures, and drops any sentence with a number the founder didn't write
- `lib/validation.ts`: form rules, used in the browser and on the server
- `lib/ventures.ts`: reads and writes ventures and their results
- `lib/auth.ts`: who is logged in. Start protected pages with `requireViewer("investor")` or `requireViewer("founder")`
- `lib/supabase/`: Supabase clients. Use `client.ts` in Client Components, `server.ts` on the server, and `admin.ts` only to save results
- `supabase/schema.sql`: database tables and access rules
- `proxy.ts`: refreshes the login session on each request

Pages that read the logged-in user must do it inside `<Suspense>`. See `app/investor/page.tsx` for the pattern.
