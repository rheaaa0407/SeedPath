# SeedPath: veNTUre mini-project for SHG Academy

## What this is
SeedPath is a two-sided web platform. An entrepreneur from a low-income family enters a business idea and gets a funding-ready proposal. An impact investor sees every proposal on a dashboard, scored on financial viability and social impact, and shortlists the ones that match what they fund. We build a working, demo-ready version (with a real UI) before applying, so we can demo it live in the interview.

## Key design rule
The AI only writes and explains text. All numbers (forecasts, scores, matches) come from our own code, so every figure is traceable and the AI cannot invent financial numbers.

## Stack
- Frontend: Next.js (TypeScript) + Tailwind + Recharts
- Backend: Next.js API routes (keep API keys on the server)
- Database and login: Supabase (Postgres), separate logins for founders and investors
- AI: Groq API running OpenAI's open gpt-oss-120b model, returns the business plan as JSON
- Hosting: Vercel

## Git rules
Commits and PRs must not mention Claude, must not include co-author or attribution lines, and must not list Claude as a collaborator. Only the human author appears.

## Scoring rules (money stored as whole cents)
- Forecast: 12 months, sales factors 1.2 (best), 1.0 (normal), 0.7 (worst). Repayment = funding / repaymentMonths, no interest (demo simplification). Starting cash = funding - startupCost. Breakeven month = first month where cumulative operating profit (before repayment) covers startupCost. canRepay = cash never drops below zero.
- Funding score (0-100), 20 each: costs filled in, normal breakeven by month 12, proof of demand, worst case can repay, plan complete. Show a tip for every missed item.
- riskLevel: low if worst case can repay, medium if only normal case can, otherwise high.
- Impact score (0-100), 20 each: monthly profit at least 20% of household income, at least 1 job created, women-led or underserved founder, community or environmental benefit, at least 1 UN SDG.
- Match score (0-100): sector 30, funding in range 30, risk within investor limit 20, at least one impact focus met 20. Return the reasons too.

## Person 1 (goes first): entrepreneur side
1. Create the repo with Next.js (TypeScript, Tailwind) and connect a Supabase project.
2. `supabase/schema.sql`: create `profiles` (role `founder` or `investor`), `ventures`, `plans`, `forecasts`, `scores`, `investor_preferences`, `matches`. Founders see only their own ventures, investors see all.
3. `lib/types.ts`: define `Venture`, `Plan`, `Forecast`, `Preferences`.
4. `app/login/page.tsx`: login for both roles.
5. `app/apply/page.tsx`: intake form with `name`, `sector`, `description`, `customers`, `startupCost`, `price`, `unitCost`, `monthlySales`, `monthlyCosts`, `funding`, `repaymentMonths`, `demandProof`, `householdIncome`, `jobs`, `womenLed`, `underserved`, `benefit`, `sdgs`. Reject empty required fields and negative numbers.
6. `lib/forecast.ts`: `forecast(venture, salesFactor)` returning revenue, costs, cash, `breakevenMonth`, `canRepay`.
7. `lib/funding.ts`: `fundingScore()`.
8. `lib/funding.ts`: `riskLevel()`.
9. `lib/ai.ts`: `generatePlan(venture)` returning `targetCustomer`, `risks`, `nextSteps` as JSON.
10. `app/api/ventures/route.ts`: save the form, run tasks 6-9, save results.
11. `app/results/[id]/page.tsx`: plan, forecast chart, score and tips.

Handover: push to GitHub with `.env.example`, run instructions and one saved baker example.

## Person 2 (starts after handover): investor side
12. `lib/impact.ts`: `impactScore()`.
13. `lib/matching.ts`: `matchScore()` with reasons.
14. `app/investor/preferences/page.tsx`: sectors, funding range, maximum risk, impact focus.
15. `app/investor/page.tsx`: dashboard with venture cards, all three scores, filters for sector, funding and score.
16. `app/investor/[id]/page.tsx`: details plus Reviewing / Shortlisted / Declined buttons, saved in `matches`.
17. `app/api/pdf/[id]/route.ts`: downloadable one-page investor summary.
18. `scripts/seed.ts`: 4 more sample ventures (home baker, tailoring, phone-repair stall, etc.) and 1 investor account.
19. `lib/ai.ts`: backup mode that uses saved AI replies if the API is slow.
20. Deploy to Vercel, test the full demo, write demo steps in `README.md`.

## Test case for task 6 (must pass)
Funding $3,000, startup $2,000, price $20, unit cost $8, 100 sales/month, monthly costs $400, 12 repayment months. Breakeven month: best 2, normal 3, worst 5. Worst case can repay.

## Test case for task 13 (must pass)
A venture meeting all four match rules scores 100. Changing only its sector to an unselected one gives 70.
