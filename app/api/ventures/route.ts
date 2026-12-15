import { generatePlan } from "@/lib/ai";
import { getViewer } from "@/lib/auth";
import { forecastAll } from "@/lib/forecast";
import { fundingScore, riskLevel } from "@/lib/funding";
import { impactScore } from "@/lib/impact";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors, ventureSchema } from "@/lib/validation";
import { insertVenture, saveResults } from "@/lib/ventures";

// Writing the plan can take a while.
export const maxDuration = 60;

const fail = (status: number, error: string, extra = {}) =>
  Response.json({ error, ...extra }, { status });

export async function POST(request: Request) {
  const viewer = await getViewer();
  if (!viewer) return fail(401, "Log in to save your proposal.");
  if (viewer.role !== "founder") {
    return fail(403, "Only founder accounts can create proposals.");
  }

  const parsed = ventureSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return fail(400, "Some answers need fixing.", {
      fields: fieldErrors(parsed.error),
    });
  }
  const venture = parsed.data;

  const admin = createAdminClient();
  if (!admin) {
    console.error("SUPABASE_SECRET_KEY is missing from .env.local");
    return fail(503, "Saving isn't set up yet: the Supabase secret key is missing.");
  }

  const forecasts = forecastAll(venture);
  // The numbers don't depend on the AI, so a failed plan only costs its own points.
  const plan = await generatePlan(venture).catch((error: unknown) => {
    console.error("Could not write the plan:", error);
    return null;
  });

  let id: string | undefined;
  try {
    id = await insertVenture(await createClient(), venture);
    await saveResults(admin, id, {
      plan,
      forecasts,
      funding: fundingScore(venture, forecasts, plan),
      riskLevel: riskLevel(forecasts.normal, forecasts.worst),
      impactScore: impactScore(venture, forecasts).score,
    });
  } catch (error) {
    console.error("Could not save the venture:", error);
    // Don't leave a venture behind without its results.
    if (id) await admin.from("ventures").delete().eq("id", id);
    return fail(500, "Your proposal wasn't saved. Try again in a moment.");
  }

  return Response.json({ id }, { status: 201 });
}
