
# 🌱 SeedPath

**Turning small business ideas into funding-ready opportunities.**

SeedPath is an AI-assisted, two-sided funding platform designed to bridge the gap between aspiring entrepreneurs from low-income households and impact investors seeking financially viable and socially beneficial businesses.

## The Problem

Aspiring entrepreneurs may have promising business ideas but lack the financial knowledge, resources and experience needed to prepare investment-ready proposals.

At the same time, impact investors need an efficient way to identify businesses that align with their financial requirements, risk tolerance and social impact objectives.

SeedPath aims to address both challenges through a single accessible platform.

## Our Solution

SeedPath transforms a founder's business idea into a structured proposal containing financial forecasts, funding readiness assessments, social impact scores and actionable business recommendations.

Investors can discover, compare and shortlist ventures based on their individual investment preferences.

The AI only writes and explains text. All financial forecasts, risk assessments, scores and investor matches are calculated using deterministic algorithms implemented in our own code.

## Key Features

### For Entrepreneurs

- Founder registration and authentication
- Guided business application form
- AI-assisted business plan generation
- 12-month financial forecasts
- Best-case, normal-case and worst-case sales scenarios
- Breakeven analysis
- Financial risk assessment
- Funding readiness score with improvement suggestions
- Social impact score with a detailed breakdown
- Downloadable one-page PDF business proposal

### For Impact Investors

- Investor registration and authentication
- Custom investment preferences
- Preferred business sectors
- Minimum and maximum funding amounts
- Maximum acceptable risk level
- Preferred social impact objectives
- Personalised investor matching scores
- Venture discovery dashboard
- Filtering by funding, sector and scores
- Detailed business proposals and financial forecasts
- Explanations for investment matches
- Reviewing, Shortlisted and Declined decisions
- Downloadable PDF investment summaries

### Platform Features

- Role-based authentication
- Persistent database storage
- Row-level security
- Responsive web interface
- AI backup mode for recognised fictional sample ventures
- Fictional demonstration data
- Automated unit tests

## Scoring System

SeedPath uses three independent scoring algorithms.

### 1. Funding Readiness Score

A score out of 100 that assesses how prepared a business is to seek funding.

The assessment considers financial calculations, business information and the availability of a written business plan.

Founders receive improvement suggestions for checks they have not satisfied.

### 2. Social Impact Score

A score out of 100 based on five equally weighted criteria.

| Criterion | Points |
| --- | ---: |
| Monthly operating profit is at least 20% of existing household income | 20 |
| Creates at least one job | 20 |
| Women-led or underserved founder | 20 |
| Provides a community or environmental benefit | 20 |
| Identifies relevant UN Sustainable Development Goals | 20 |
| **Total** | **100** |

### 3. Investor Matching Score

A personalised score out of 100 calculated using each investor's saved preferences.

| Criterion | Points |
| --- | ---: |
| Preferred business sector | 30 |
| Funding request within preferred range | 30 |
| Financial risk within acceptable tolerance | 20 |
| Alignment with preferred social impact objectives | 20 |
| **Total** | **100** |

Each match includes explanations showing which criteria were satisfied.

These scores are independent. A business with a strong investor match is not necessarily financially viable.

## Financial Forecasting

SeedPath generates three 12-month financial scenarios.

| Scenario | Monthly Sales Assumption |
| --- | --- |
| Best case | 120% of expected sales |
| Normal case | 100% of expected sales |
| Worst case | 70% of expected sales |

The model estimates revenue, costs, operating profit, cash position, repayment feasibility and breakeven month.

Operating profit is calculated before loan repayments.

All monetary values are stored as integer cents to avoid floating-point rounding errors in monetary storage.

### Financial Risk

| Risk Level | Meaning |
| --- | --- |
| Low | Can repay under normal and worst-case conditions |
| Medium | Can repay under normal conditions but not worst-case conditions |
| High | Cannot repay under normal conditions |

## AI Integration

SeedPath uses Groq to generate written business recommendations, including:

- Target customer descriptions
- Potential business risks
- Recommended next steps

Financial forecasts, scores and matching calculations are handled separately by deterministic application logic.

The AI does not determine financial viability or investment suitability.

### AI Backup Mode

If the AI service is unavailable, times out or returns an invalid response, SeedPath attempts to retrieve a matching saved plan from its fictional demonstration ventures.

If no matching saved plan exists, the calculated financial proposal remains available without the written plan.

Unrelated saved business plans are not returned as substitutes.

## System Architecture

```mermaid
flowchart TD
    F[Entrepreneur] --> UI[Next.js Web Application]
    I[Impact Investor] --> UI

    UI --> API[Server API Routes]

    API --> V[Input Validation]
    API --> A[AI Plan Generation]
    API --> E[Financial and Scoring Engine]
    API --> P[PDF Generation]

    A --> G[Groq API]
    A --> B[Saved Plan Backup]

    E --> FC[Financial Forecasts]
    E --> FS[Funding Score]
    E --> IS[Impact Score]
    E --> MS[Investor Matching]

    API --> DB[(Supabase Database)]
    UI --> AUTH[Supabase Authentication]
```

## Technology Stack

| Technology | Purpose |
| --- | --- |
| Next.js 16 | Full-stack web application |
| React 19 | User interface |
| TypeScript | Type-safe application development |
| Tailwind CSS 4 | Styling and responsive layouts |
| Supabase | Database and authentication |
| PostgreSQL | Relational data storage |
| Groq SDK | AI-assisted business plan generation |
| Recharts | Financial forecast visualisation |
| Zod | Input validation |
| pdf-lib | PDF proposal generation |
| Vitest | Automated unit testing |
| ESLint | Code quality checks |

## Getting Started

### Prerequisites

- Node.js 22.12 or newer
- npm
- Git
- Supabase project
- Groq API key for live AI generation

The development team uses Node.js 24.

### 1. Clone the repository

```bash
git clone https://github.com/rheaaa0407/SeedPath.git
cd SeedPath
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

Copy `.env.example` to `.env.local`.

Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

macOS or Linux:

```bash
cp .env.example .env.local
```

Fill in the required environment variables.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase public client key |
| `SUPABASE_SECRET_KEY` | Server-side privileged database operations |
| `GROQ_API_KEY` | Live AI business plan generation |
| `DEMO_FOUNDER_PASSWORD` | Password for fictional founder accounts |
| `DEMO_INVESTOR_PASSWORD` | Password for the fictional investor account |

Create a Supabase project at [supabase.com](https://supabase.com).

Create a Groq API key at [console.groq.com](https://console.groq.com).

**Never commit `.env.local` or expose the Supabase secret key and Groq API key in client-side code.**

### 4. Set up the database

For a new Supabase project, open its SQL editor and run:

[supabase/schema.sql](supabase/schema.sql)

This defines the database tables and access-control policies.

If using an existing shared development project, confirm that the schema has already been applied before making database changes.

New accounts must confirm their email before logging in unless email confirmation has been disabled in the Supabase authentication settings.

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demonstration Data

SeedPath includes five fictional sample ventures.

| Business | Business Type |
| --- | --- |
| Aisyah's Celebration Cakes | Home-based bakery |
| Community Tailoring | Tailoring services |
| Neighbourhood Phone Repairs | Electronics repair |
| GreenCycle Crafts | Sustainable crafts |
| FreshStart Juice Stall | Beverage retail |

The sample ventures demonstrate different financial outcomes, funding readiness scores, social impact scores and risk levels.

All demonstration businesses are fictional.

### Seed the demonstration database

Configure the Supabase credentials and demo account passwords in `.env.local`.

Run:

```bash
npx tsx --env-file=.env.local scripts/seed.ts
```

The script creates fictional founder accounts, their business proposals and a sample investor with saved investment preferences.

Only run the script against an authorised development or demonstration database.

### Try the baker example

1. Create a founder account and log in.
2. Select **Fill in the baker example**.
3. Select **Create my proposal**.
4. Review the generated financial forecasts and scores.
5. Download the business proposal as a PDF.

The expected bakery results are:

| Metric | Expected Result |
| --- | --- |
| Funding requested | $3,000 |
| Normal monthly operating profit | $800 |
| Funding readiness score | 100/100 |
| Social impact score | 100/100 |
| Breakeven | Month 3 |
| Financial risk | Low |

The original example and saved business plan are available in [examples/baker.json](examples/baker.json).

### Try the investor workflow

1. Create an investor account and log in.
2. Configure your investment preferences.
3. Browse the venture dashboard.
4. Compare financial, impact and matching scores.
5. Filter ventures according to your requirements.
6. Open a detailed business proposal.
7. Mark the venture as Reviewing, Shortlisted or Declined.
8. Download its PDF investment summary.

## Demo Steps

About five minutes. Use two browser windows, one of them private, so the founder and the investor can stay logged in together.

**Before you start**

1. Open the Supabase dashboard the day before. Free projects pause after about a week without activity.
2. Run through every step once on the live site.
3. Log in as `seedpath-demo-investor@example.com` in the private window. The password is the `DEMO_INVESTOR_PASSWORD` used when the data was seeded.

**Founder (window 1)**

1. Create a founder account.
2. Select **Fill in the baker example**, then **Create my proposal**.
3. Show the funding score of 100, the impact score of 100, breakeven in month 3 and low risk.
4. Point out the best, normal and worst sales lines on the chart. Explain that our code calculates every number and the AI only writes the plan.

**Investor (window 2)**

1. Refresh the dashboard. The new bakery appears with its three scores.
2. Filter by sector, then raise the minimum match score.
3. Compare **Community Tailoring** with **FreshStart Juice Stall**, the weak example, and show the match reasons.
4. Open a venture, mark it **Shortlisted**, and go back to see the label on its card.
5. Download the PDF summary.

If the AI is slow, the baker example uses its saved plan after 15 seconds, so the demo still works.

## Project Structure

```text
SeedPath/
├── app/
│   ├── api/
│   │   ├── ventures/
│   │   ├── preferences/
│   │   ├── matches/
│   │   └── pdf/
│   ├── investor/
│   │   ├── preferences/
│   │   └── [id]/
│   └── results/
├── components/
├── examples/
│   ├── baker.json
│   └── ventures.ts
├── lib/
│   ├── supabase/
│   ├── ai.ts
│   ├── ai-backup.ts
│   ├── auth.ts
│   ├── constants.ts
│   ├── dashboard.ts
│   ├── forecast.ts
│   ├── funding.ts
│   ├── impact.ts
│   ├── investors.ts
│   ├── matches.ts
│   ├── matching.ts
│   ├── money.ts
│   ├── pdf.ts
│   ├── preferences.ts
│   ├── types.ts
│   ├── validation.ts
│   └── ventures.ts
├── scripts/
│   ├── seed.ts
│   └── preview-pdf.ts
├── supabase/
│   └── schema.sql
├── proxy.ts
├── .env.example
├── CLAUDE.md
├── HANDOVER.md
└── README.md
```

## Security

SeedPath is designed around role-based access control.

- Founders can access their own ventures.
- Investors can browse available business proposals.
- Investment preferences and shortlist decisions belong to the individual investor.
- Matching scores are calculated on the server.
- Protected API routes verify the authenticated user.
- PDF downloads require authentication.
- Database access is restricted through Supabase row-level security policies.
- Privileged Supabase operations are performed on the server.

Live verification of these access-control rules is part of the final integration testing process.

## Testing

The automated test suite covers:

- Financial forecasting
- Funding readiness scoring
- Financial risk assessment
- Social impact scoring
- Investor matching
- Investment preference validation
- Dashboard filtering
- Fictional sample data
- Shortlist request validation
- Single-page PDF generation
- AI backup lookup
- Simulated AI service failures

Run all automated tests:

```bash
npm test
```

Run TypeScript verification:

```bash
npm run typecheck
```

Run linting:

```bash
npm run lint
```

Generate sample PDFs locally without connecting to Supabase:

```bash
npx tsx scripts/preview-pdf.ts
```

## Available Commands

| Command | Description |
| --- | --- |
| `npm ci` | Install locked dependencies |
| `npm run dev` | Start the development server |
| `npm test` | Run automated unit tests |
| `npm run typecheck` | Generate route types and check TypeScript |
| `npm run lint` | Check code quality |
| `npm run build` | Build the production application |
| `npm run start` | Start the production application |
| `npx tsx --env-file=.env.local scripts/seed.ts` | Seed fictional demonstration data |
| `npx tsx scripts/preview-pdf.ts` | Generate local PDF previews |

## Limitations

SeedPath is a prototype designed to demonstrate accessible business planning and impact investment discovery.

- Financial forecasts are estimates based on founder-provided assumptions.
- Sales scenarios do not represent every possible market condition.
- Social impact assessments are based on founder-provided information and are not independently verified.
- Investor matching indicates preference compatibility rather than investment suitability.
- AI-generated recommendations may require human review.
- Saved AI backup plans are limited to recognised fictional sample ventures.
- PDF summaries shorten long text to maintain a single-page layout.
- PDF generation has limited support for non-Latin writing systems.
- The platform does not process actual investments or financial transactions.

SeedPath does not provide professional financial or investment advice.

## Development Status

The core founder and investor features have been implemented locally.

Remaining milestones:

- Complete live Supabase integration testing
- Verify database access-control policies
- Verify the complete founder and investor workflows
- Seed the authorised demonstration database
- Complete production deployment
- Add application screenshots and a live demo link

## Project Documentation

- [CLAUDE.md](CLAUDE.md) — Project specification and task list
- [HANDOVER.md](HANDOVER.md) — Original development handover
- [Database Schema](supabase/schema.sql) — Tables and access-control policies

---

SeedPath — Making business planning more accessible and impact investment discovery more transparent.
