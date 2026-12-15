import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Forecast,
  Forecasts,
  FundingScore,
  Plan,
  RiskLevel,
  Scenario,
  Venture,
  VentureInput,
} from "./types";

export type VentureResults = {
  plan: Plan | null;
  forecasts: Forecasts;
  funding: FundingScore;
  riskLevel: RiskLevel;
  impactScore: number;
};

export type SavedVenture = {
  venture: Venture;
  plan: Plan | null;
  forecasts: Forecasts;
  fundingScore: number;
  fundingTips: string[];
  riskLevel: RiskLevel;
  impactScore: number | null;
};

const SCENARIOS: Scenario[] = ["best", "normal", "worst"];

function toRow(venture: VentureInput) {
  return {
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
  };
}

type VentureRow = ReturnType<typeof toRow> & {
  id: string;
  founder_id: string;
  created_at: string;
};

function fromRow(row: VentureRow): Venture {
  return {
    id: row.id,
    founderId: row.founder_id,
    createdAt: row.created_at,
    name: row.name,
    sector: row.sector,
    description: row.description,
    customers: row.customers,
    startupCost: row.startup_cost,
    price: row.price,
    unitCost: row.unit_cost,
    monthlySales: row.monthly_sales,
    monthlyCosts: row.monthly_costs,
    funding: row.funding,
    repaymentMonths: row.repayment_months,
    demandProof: row.demand_proof ?? "",
    householdIncome: row.household_income,
    jobs: row.jobs,
    womenLed: row.women_led,
    underserved: row.underserved,
    benefit: row.benefit ?? "",
    sdgs: row.sdgs,
  };
}

/** Saves as the logged-in founder, so the database checks they are allowed to. */
export async function insertVenture(db: SupabaseClient, venture: VentureInput) {
  const { data, error } = await db
    .from("ventures")
    .insert(toRow(venture))
    .select("id")
    .single();
  if (error) throw error;
  return data.id as string;
}

/** Needs the admin client: founders may not write their own results. */
export async function saveResults(
  admin: SupabaseClient,
  ventureId: string,
  { plan, forecasts, funding, riskLevel, impactScore }: VentureResults,
) {
  const writes = [
    admin.from("forecasts").insert(
      SCENARIOS.map((scenario) => {
        const f = forecasts[scenario];
        return {
          venture_id: ventureId,
          scenario,
          sales_factor: f.salesFactor,
          revenue: f.revenue,
          costs: f.costs,
          cash: f.cash,
          breakeven_month: f.breakevenMonth,
          can_repay: f.canRepay,
        };
      }),
    ),
    admin.from("scores").insert({
      venture_id: ventureId,
      funding_score: funding.score,
      funding_tips: funding.checks.filter((c) => !c.passed).map((c) => c.tip),
      risk_level: riskLevel,
      impact_score: impactScore,
    }),
  ];
  if (plan) {
    writes.push(
      admin.from("plans").insert({
        venture_id: ventureId,
        target_customer: plan.targetCustomer,
        risks: plan.risks,
        next_steps: plan.nextSteps,
      }),
    );
  }
  for (const { error } of await Promise.all(writes)) {
    if (error) throw error;
  }
}

/** Returns null when the venture does not exist or the viewer may not see it. */
export async function getSavedVenture(
  db: SupabaseClient,
  id: string,
): Promise<SavedVenture | null> {
  const isUuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);
  if (!isUuid) return null;

  const [venture, plan, forecasts, scores] = await Promise.all([
    db.from("ventures").select("*").eq("id", id).maybeSingle(),
    db.from("plans").select("*").eq("venture_id", id).maybeSingle(),
    db.from("forecasts").select("*").eq("venture_id", id),
    db.from("scores").select("*").eq("venture_id", id).maybeSingle(),
  ]);
  for (const { error } of [venture, plan, forecasts, scores]) {
    if (error) throw error;
  }
  if (!venture.data || !scores.data || forecasts.data?.length !== 3) return null;

  const byScenario = Object.fromEntries(
    forecasts.data.map((row): [Scenario, Forecast] => [
      row.scenario,
      {
        salesFactor: row.sales_factor,
        revenue: row.revenue,
        costs: row.costs,
        cash: row.cash,
        breakevenMonth: row.breakeven_month,
        canRepay: row.can_repay,
      },
    ]),
  ) as Forecasts;

  return {
    venture: fromRow(venture.data),
    plan: plan.data && {
      targetCustomer: plan.data.target_customer,
      risks: plan.data.risks,
      nextSteps: plan.data.next_steps,
    },
    forecasts: byScenario,
    fundingScore: scores.data.funding_score,
    fundingTips: scores.data.funding_tips,
    riskLevel: scores.data.risk_level,
    impactScore: scores.data.impact_score,
  };
}

/** Newest first. The database limits founders to their own ventures. */
export async function listVentures(db: SupabaseClient) {
  const { data, error } = await db
    .from("ventures")
    .select("id, name, sector, created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as { id: string; name: string; sector: string; created_at: string }[];
}
