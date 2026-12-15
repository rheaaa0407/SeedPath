
import { createClient } from "@supabase/supabase-js";
import { forecastAll } from "../lib/forecast";
import { fundingScore, riskLevel } from "../lib/funding";
import { impactScore } from "../lib/impact";
import { saveResults } from "../lib/ventures";
import { savePreferences } from "../lib/investors";
import { ventureSchema } from "../lib/validation";
import { preferencesSchema } from "../lib/preferences";
import type { Role, Preferences } from "../lib/types";
import { SAMPLE_VENTURES } from "../examples/ventures";
import baker from "../examples/baker.json";

// Read required configuration without exposing secrets.
function requiredEnv(name: string): string {
  const value = process.env[name];

  if (!value?.trim()) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
}

const url = requiredEnv("NEXT_PUBLIC_SUPABASE_URL");
const secretKey = requiredEnv("SUPABASE_SECRET_KEY");

const founderPassword = requiredEnv(
  "DEMO_FOUNDER_PASSWORD",
);

const investorPassword = requiredEnv(
  "DEMO_INVESTOR_PASSWORD",
);

if (
  founderPassword.length < 12 ||
  investorPassword.length < 12
) {
  throw new Error(
    "Demo passwords must contain at least 12 characters.",
  );
}

// Standalone admin client for this script only.
const admin = createClient(url, secretKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

// Include the existing bakery and four new ventures.
const samples = [
  {
    slug: "baker",
    founderName: "Aisyah",
    venture: baker.venture,
    plan: baker.plan,
  },
  ...SAMPLE_VENTURES,
];

// Demo investor preferences.
const investorPreferences: Preferences = {
  sectors: [
    "Food and drink",
    "Fashion and tailoring",
    "Crafts",
  ],
  fundingMin: 100_000,
  fundingMax: 500_000,
  maxRisk: "low",
  impactFocus: [
    "Job creation",
    "Community or environmental benefit",
  ],
};

/** Reuse an existing demo account or create a new one. */
async function ensureUser(
  email: string,
  password: string,
  fullName: string,
  role: Role,
): Promise<string> {
  let page = 1;

  while (true) {
    const { data, error } =
      await admin.auth.admin.listUsers({
        page,
        perPage: 100,
      });

    if (error) throw error;

    const existing = data.users.find(
      (user) =>
        user.email?.toLowerCase() === email.toLowerCase(),
    );

    if (existing) {
      const { data: profile, error: profileError } =
        await admin
          .from("profiles")
          .select("role")
          .eq("id", existing.id)
          .single();

      if (profileError) throw profileError;

      if (profile.role !== role) {
        throw new Error(
          `Existing account has an unexpected role: ${email}`,
        );
      }

      console.log(`Reusing account: ${email}`);
      return existing.id;
    }

    if (data.users.length < 100) break;

    page++;
  }

  const { data, error } =
    await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        role,
        full_name: fullName,
      },
    });

  if (error) throw error;

  if (!data.user) {
    throw new Error(`Could not create account: ${email}`);
  }

  console.log(`Created account: ${email}`);

  return data.user.id;
}

/** Create a sample venture without duplicating existing data. */
async function seedVenture(
  sample: (typeof samples)[number],
) {
  const venture = ventureSchema.parse(sample.venture);

  const email =
    `seedpath-demo-${sample.slug}@example.com`;

  const founderId = await ensureUser(
    email,
    founderPassword,
    sample.founderName,
    "founder",
  );

  // Check only this specific demo founder and venture.
  const { data: existing, error: existingError } =
    await admin
      .from("ventures")
      .select("id")
      .eq("founder_id", founderId)
      .eq("name", venture.name)
      .maybeSingle();

  if (existingError) throw existingError;

  if (existing) {
    console.log(`Skipping existing venture: ${venture.name}`);
    return;
  }

  // Calculate everything with the real algorithms.
  const forecasts = forecastAll(venture);
  const funding = fundingScore(
    venture,
    forecasts,
    sample.plan,
  );

  const risk = riskLevel(
    forecasts.normal,
    forecasts.worst,
  );

  const impact = impactScore(venture, forecasts);

  // Create the venture under the fictional founder account.
  const { data: inserted, error: insertError } =
    await admin
      .from("ventures")
      .insert({
        founder_id: founderId,
        name: venture.name,
        sector: venture.sector,
        description: venture.description,
        customers: venture.customers,
        startup_cost: venture.startupCost,
        price: venture.price,
        unit_cost: venture.unitCost,
        monthly_sales: venture.monthlySales,
        monthly_costs: venture.monthlyCosts,
        funding: venture.funding,
        repayment_months: venture.repaymentMonths,
        demand_proof: venture.demandProof || null,
        household_income: venture.householdIncome,
        jobs: venture.jobs,
        women_led: venture.womenLed,
        underserved: venture.underserved,
        benefit: venture.benefit || null,
        sdgs: venture.sdgs,
      })
      .select("id")
      .single();

  if (insertError) throw insertError;

  try {
    await saveResults(admin, inserted.id, {
      plan: sample.plan,
      forecasts,
      funding,
      riskLevel: risk,
      impactScore: impact.score,
    });
  } catch (error) {
    // Remove only the newly created demo venture if
    // saving its results fails.
    const { error: cleanupError } = await admin
      .from("ventures")
      .delete()
      .eq("id", inserted.id)
      .eq("founder_id", founderId);

    if (cleanupError) {
      console.error(
        "Could not clean up incomplete demo venture:",
        inserted.id,
      );
    }

    throw error;
  }

  console.log(`Created venture: ${venture.name}`);
  console.log(`  Funding score: ${funding.score}/100`);
  console.log(`  Impact score: ${impact.score}/100`);
  console.log(`  Risk: ${risk}`);
}

/** Create the demo investor and initial preferences. */
async function seedInvestor() {
  const investorId = await ensureUser(
    "seedpath-demo-investor@example.com",
    investorPassword,
    "Demo Investor",
    "investor",
  );

  const { data: existing, error } = await admin
    .from("investor_preferences")
    .select("investor_id")
    .eq("investor_id", investorId)
    .maybeSingle();

  if (error) throw error;

  if (existing) {
    console.log("Keeping existing investor preferences.");
    return;
  }

  await savePreferences(
    admin,
    investorId,
    investorPreferences,
  );

  console.log("Created demo investor preferences.");
}

async function main() {
  // Validate all sample inputs before writing anything.
  for (const sample of samples) {
    ventureSchema.parse(sample.venture);
  }

  preferencesSchema.parse(investorPreferences);

  console.log("Starting SeedPath demo seeding...\n");

  for (const sample of samples) {
    await seedVenture(sample);
  }

  await seedInvestor();

  console.log("\nSeeding completed successfully.");

  console.log("\nDemo founder accounts:");

  for (const sample of samples) {
    console.log(
      `  seedpath-demo-${sample.slug}@example.com`,
    );
  }

  console.log("\nDemo investor account:");
  console.log("  seedpath-demo-investor@example.com");

  console.log(
    "\nPasswords are stored in your .env.local file.",
  );
}

main().catch((error) => {
  console.error(
    "Seeding failed:",
    error instanceof Error ? error.message : error,
  );

  process.exitCode = 1;
});
