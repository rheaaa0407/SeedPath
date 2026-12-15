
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
