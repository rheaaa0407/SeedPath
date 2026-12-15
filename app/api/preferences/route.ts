
import { getViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { savePreferences } from "@/lib/investors";
import { preferencesSchema } from "@/lib/preferences";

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
      { error: "Only investors can save investment preferences." },
      { status: 403 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = preferencesSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json(
      {
        error:
          parsed.error.issues[0]?.message ??
          "Please check your preferences.",
      },
      { status: 400 },
    );
  }

  try {
    const supabase = await createClient();

    await savePreferences(
      supabase,
      viewer.id,
      parsed.data,
    );

    return Response.json({ success: true });
  } catch (error) {
    console.error("Could not save preferences:", error);

    return Response.json(
      { error: "Preferences could not be saved. Please try again." },
      { status: 500 },
    );
  }
}
