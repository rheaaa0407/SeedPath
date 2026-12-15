
import { listVentures, getSavedVenture } from "./ventures";
import { impactScore } from "./impact";
import { matchScore } from "./matching";
import type { RiskLevel } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Preferences } from "./types";
import { preferencesSchema } from "./preferences";

/** Retrieve an investor's saved preferences. */
export async function getPreferences(
  supabase: SupabaseClient,
  investorId: string,
): Promise<Preferences | null> {
  const { data, error } = await supabase
    .from("investor_preferences")
    .select(
      "sectors, funding_min, funding_max, max_risk, impact_focus",
    )
    .eq("investor_id", investorId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  return preferencesSchema.parse({
    sectors: data.sectors,
    fundingMin: data.funding_min,
    fundingMax: data.funding_max,
    maxRisk: data.max_risk,
    impactFocus: data.impact_focus,
  });
}

/** Create or update an investor's preferences. */
export async function savePreferences(
  supabase: SupabaseClient,
  investorId: string,
  preferences: Preferences,
): Promise<void> {
  const validated = preferencesSchema.parse(preferences);

  const { error } = await supabase
    .from("investor_preferences")
    .upsert(
      {
        investor_id: investorId,
        sectors: validated.sectors,
        funding_min: validated.fundingMin,
        funding_max: validated.fundingMax,
        max_risk: validated.maxRisk,
        impact_focus: validated.impactFocus,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "investor_id",
      },
    );

  if (error) {
    throw new Error(error.message);
  }
}


/** Information required by the investor dashboard. */
export type DashboardVenture = {
  id: string;
  name: string;
  sector: string;
  description: string;
  funding: number;
  fundingScore: number;
  impactScore: number;
  matchScore: number;
  riskLevel: RiskLevel;
  matchReasons: string[];
  status: "reviewing" | "shortlisted" | "declined" | null;
};

/** Load completed ventures and rank them for an investor. */
export async function getDashboardVentures(
  supabase: SupabaseClient,
  investorId: string,
  preferences: Preferences,
): Promise<DashboardVenture[]> {
  const ventures = await listVentures(supabase);

  const { data: matches, error } = await supabase
    .from("matches")
    .select("venture_id, status")
    .eq("investor_id", investorId);

  if (error) {
    throw new Error(error.message);
  }

  const savedVentures = await Promise.all(
    ventures.map(({ id }) => getSavedVenture(supabase, id)),
  );

  const dashboardVentures: DashboardVenture[] = [];

  for (const saved of savedVentures) {
    // Skip ventures whose results are incomplete.
    if (!saved) continue;

    const { venture, forecasts, riskLevel } = saved;

    // Older ventures may not have a saved impact score.
    const impact =
      saved.impactScore ??
      impactScore(venture, forecasts).score;

    const match = matchScore(
      venture,
      forecasts,
      riskLevel,
      preferences,
    );

    const existingMatch = matches?.find(
      (item) => item.venture_id === venture.id,
    );

    dashboardVentures.push({
      id: venture.id,
      name: venture.name,
      sector: venture.sector,
      description: venture.description,
      funding: venture.funding,
      fundingScore: saved.fundingScore,
      impactScore: impact,
      matchScore: match.score,
      riskLevel,
      matchReasons: match.reasons,
      status: existingMatch?.status ?? null,
    });
  }

  // Highest match score first.
  return dashboardVentures.sort(
    (a, b) =>
      b.matchScore - a.matchScore ||
      b.fundingScore - a.fundingScore ||
      a.name.localeCompare(b.name),
  );
}


export type MatchStatus =
  | "reviewing"
  | "shortlisted"
  | "declined";

/** Retrieve an investor's saved decision for a venture. */
export async function getMatchStatus(
  supabase: SupabaseClient,
  investorId: string,
  ventureId: string,
): Promise<MatchStatus | null> {
  const { data, error } = await supabase
    .from("matches")
    .select("status")
    .eq("investor_id", investorId)
    .eq("venture_id", ventureId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data?.status ?? null;
}

/** Save an investor's decision and matching results. */
export async function saveMatch(
  supabase: SupabaseClient,
  investorId: string,
  ventureId: string,
  score: number,
  reasons: string[],
  status: MatchStatus,
): Promise<void> {
  const { error } = await supabase
    .from("matches")
    .upsert(
      {
        investor_id: investorId,
        venture_id: ventureId,
        score,
        reasons,
        status,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "investor_id,venture_id",
      },
    );

  if (error) {
    throw new Error(error.message);
  }
}
