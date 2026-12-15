
import { matchSchema } from "@/lib/matches";
import { getViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  getPreferences,
  saveMatch,
} from "@/lib/investors";
import { getSavedVenture } from "@/lib/ventures";
import { matchScore } from "@/lib/matching";

export async function POST(request: Request) {
  const viewer = await getViewer();

  if (!viewer) {
    return Response.json(
      { error: "Please log in first." },
      { status: 401 },
    );
  }

  if (viewer.role !== "investor") {
    return Response.json(
      { error: "Only investors can manage shortlists." },
      { status: 403 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = matchSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json(
      { error: "Invalid venture or shortlist status." },
      { status: 400 },
    );
  }

  const { ventureId, status } = parsed.data;

  try {
    const supabase = await createClient();

    const preferences = await getPreferences(
      supabase,
      viewer.id,
    );

    if (!preferences) {
      return Response.json(
        { error: "Set your investment preferences first." },
        { status: 400 },
      );
    }

    const saved = await getSavedVenture(
      supabase,
      ventureId,
    );

    if (!saved) {
      return Response.json(
        { error: "Venture not found." },
        { status: 404 },
      );
    }

    // Calculate the match on the server.
    const match = matchScore(
      saved.venture,
      saved.forecasts,
      saved.riskLevel,
      preferences,
    );

    await saveMatch(
      supabase,
      viewer.id,
      ventureId,
      match.score,
      match.reasons,
      status,
    );

    return Response.json({
      success: true,
      status,
    });
  } catch (error) {
    console.error("Could not save match:", error);

    return Response.json(
      { error: "Could not save your decision. Please try again." },
      { status: 500 },
    );
  }
}
