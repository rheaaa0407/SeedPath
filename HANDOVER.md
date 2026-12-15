# Handover: investor side (tasks 12 to 20)

The entrepreneur side (tasks 1 to 11) is built. A founder can sign up, fill in the form, and get a written plan, a 12-month forecast, a funding score and tips. It has been run with the real database and AI.

Your part is everything the investor sees, plus the sample data, the deployment and the demo steps. The scoring rules are in [CLAUDE.md](CLAUDE.md). If this guide and CLAUDE.md ever disagree, follow CLAUDE.md.

## 1. Set up (about 15 minutes)

1. Install Node.js 24 and Git, then accept the GitHub invitation.
2. Clone the repository and run `npm install` inside it.
3. Run `cp .env.example .env.local` and fill in the four values. `.env.local` is never uploaded, so get them separately:
   - **The three Supabase values:** ask Person 1 to send them privately. Sharing one database means you both see the same ventures. The secret key gives full access to the data, so never post it, commit it or show it on screen.
   - **`GROQ_API_KEY`:** create your own free key at [console.groq.com](https://console.groq.com).
4. Run `npm test`. All 41 tests should pass.
5. Run `npm run dev` and open http://localhost:3000.
6. Create a founder account, click **Fill in the baker example**, then **Create my proposal**. Expect a funding score of 100, low risk and breakeven in month 3.
7. Log out and create an investor account with a different email. You land on a placeholder page, which you replace in task 15.

## 2. Build in this order

Tasks 12 and 13 come first because the dashboard shows their scores. Task 18 moves up so the dashboard has ventures to show.

### Task 12: impact score (`lib/impact.ts`)

`impactScore()` gives 20 points for each of these:

- Monthly profit is at least 20% of household income. Use the normal forecast: `revenue[0] - costs[0]`.
- At least 1 job created
- Women-led or underserved founder
- Community or environmental benefit filled in
- At least 1 UN goal

Copy the shape of `fundingScore()` in `lib/funding.ts`, which returns a score and a list of checks. Then connect it:

- `app/api/ventures/route.ts`: calculate it when a venture is saved.
- `lib/ventures.ts`: save it in `saveResults()` and read it in `getSavedVenture()`. The `scores.impact_score` column already exists.
- Ventures saved before this have an empty impact score. Fill them in, or delete them and submit them again.

**Done when:** tests cover each check, and the baker example scores 100.

### Task 13: match score (`lib/matching.ts`)

`matchScore()` compares a venture with an investor's `Preferences` (in `lib/types.ts`) and returns the score and the reasons.

| Rule | Points |
| --- | --- |
| Sector is one they selected | 30 |
| Funding is within their range | 30 |
| Risk is within their limit (low, then medium, then high) | 20 |
| At least one impact focus is met | 20 |

Decide the list of impact focus options here and put it in `lib/constants.ts`, because task 14 shows the same list. The five impact checks from task 12 make a good starting point.

**Done when:** this required test passes. A venture that meets all four rules scores 100, and changing only its sector to an unselected one gives 70.

### Task 14: preferences page (`app/investor/preferences/page.tsx`)

A form for sectors, funding range, maximum risk and impact focus, saved in `investor_preferences`. Use `SECTORS` from `lib/constants.ts` so sectors match exactly. Convert typed dollars with `dollarsToCents()` in `lib/money.ts`. Each investor has one row, so save with `upsert`.

**Done when:** preferences are still there after a refresh, and a minimum above the maximum is rejected.

### Task 15: dashboard (`app/investor/page.tsx`)

Replace the placeholder. Show a card for each venture with its funding, impact and match scores, and filters for sector, funding and score. Ask investors with no preferences to set them first, because there is no match score without them.

**Done when:** the filters work together, and an empty result says so.

### Task 18: sample data (`scripts/seed.ts`)

Add 4 more ventures (tailoring, a phone-repair stall and so on) and 1 investor account. Make them different enough that the scores, risks and filters have something to show. One weak venture is useful in the demo.

- Create accounts with the Supabase admin API (`auth.admin.createUser`), with `email_confirm: true` and the role in `user_metadata`.
- Calculate results with the real functions. Don't type in scores.
- Don't put passwords in the code. Read them from `.env.local`.
- Don't import `lib/supabase/admin.ts`, because it only works inside Next.js. Create the client in the script.
- Plain `node` can't follow the `@/` imports, so run it with `npx tsx --env-file=.env.local scripts/seed.ts`.

**Done when:** running it twice doesn't create duplicates.

### Task 16: venture details (`app/investor/[id]/page.tsx`)

Show the full proposal, all three scores and the match reasons, with Reviewing, Shortlisted and Declined buttons saved in `matches`. Most of the layout is already in `app/results/[id]/page.tsx`, so move the shared parts into `components/` instead of copying them. Use the lowercase values `reviewing`, `shortlisted` and `declined`.

**Done when:** the chosen status is still there after a refresh, and shows on the dashboard.

### Task 17: PDF summary (`app/api/pdf/[id]/route.ts`)

A one-page summary to download: the venture, the amount requested, the three scores, breakeven, risk, and the plan in short. You need to choose a PDF library. Check who is logged in with `getViewer()`, and load the venture with the normal server client so the database rules still apply.

**Done when:** it stays on one page with long answers, and a logged-out visitor can't download it.

### Task 19: AI backup (`lib/ai.ts`)

If the AI is slow or fails, use a saved reply. Today the app waits up to 40 seconds, then saves the proposal without a plan, which costs it 20 points. Shorten the wait and fall back to saved plans. The baker's is in `examples/baker.json`.

Only use a saved plan for the venture it was written for. A phone-repair stall must not get the baker's plan.

**Done when:** the demo ventures still get their plans with a wrong `GROQ_API_KEY`.

### Task 20: deploy and demo

1. Import the repository in Vercel and add the same four settings from `.env.local`.
2. In Supabase, under Authentication > URL Configuration, set the Site URL to the Vercel address.
3. Test the full demo on the live site, as a founder and as an investor.
4. Write the demo steps in `README.md`.

Supabase pauses free projects after about a week without activity. Open the dashboard the day before the interview, and run the whole demo once on the day.

## 3. Rules that are easy to break

- **The AI never produces numbers.** Forecasts, scores and matches come from our code.
- **Money is whole cents everywhere.** `$3,000` is `300000`. Use `formatMoney()` to show it.
- **Protect every investor page** with `await requireViewer("investor")`, inside `<Suspense>`. The placeholder `app/investor/page.tsx` shows the pattern. Without `<Suspense>`, the build can fail.
- **Use `lib/supabase/server.ts` by default.** It follows the database access rules. `admin.ts` skips them, so use it only to save results.
- **Next.js 16 is newer than most tutorials.** Its own guides are in `node_modules/next/dist/docs/`.
- **If you change the database,** update `supabase/schema.sql` too.
- **Commit messages and pull requests** name only the human author. The full rule is in CLAUDE.md.

## 4. Working together

Make a branch for each task, such as `task-12-impact-score`, and open a pull request into `main`. Before pushing, run:

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

## 5. Known limits

- Anyone can sign up as an investor and see every venture, including household income. This is fine with made-up data, but not for real users.
- Email confirmation is off so demo accounts work straight away. Turn it on for real users.
- The AI can still invent small details that aren't numbers. Read a plan before showing it.
- A founder can't edit or delete a saved proposal.
- "Costs filled in" passes when there is a startup cost and at least one running cost. CLAUDE.md doesn't define it, so this was our choice.
