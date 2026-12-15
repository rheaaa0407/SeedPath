
import { getViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getSavedVenture } from "@/lib/ventures";
import { getPreferences } from "@/lib/investors";
import { matchScore } from "@/lib/matching";
import { generateProposalPdf } from "@/lib/pdf";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const viewer = await getViewer();

  if (!viewer) {
    return Response.json(
      { error: "Please log in to download a proposal." },
      { status: 401 },
    );
  }

  const { id } = await params;

  try {
    const supabase = await createClient();

    const saved = await getSavedVenture(
      supabase,
      id,
    );

    if (!saved) {
      return Response.json(
        { error: "Proposal not found." },
        { status: 404 },
      );
    }

    // Founders may only download their own ventures.
    if (
      viewer.role === "founder" &&
      saved.venture.founderId !== viewer.id
    ) {
      return Response.json(
        { error: "You cannot access this proposal." },
        { status: 403 },
      );
    }

    // Investor matches depend on the current investor.
    let investorMatch: number | null = null;

    if (viewer.role === "investor") {
      const preferences = await getPreferences(
        supabase,
        viewer.id,
      );

      if (preferences) {
        investorMatch = matchScore(
          saved.venture,
          saved.forecasts,
          saved.riskLevel,
          preferences,
        ).score;
      }
    }

    const pdfBytes = await generateProposalPdf(
      saved,
      investorMatch,
    );

    // Create a safe filename for the download.
    const filename =
      saved.venture.name
        .replace(/[^a-zA-Z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80)
        .toLowerCase() || "proposal";

    return new Response(
      new Uint8Array(pdfBytes),
      {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition":
            `attachment; filename="seedpath-${filename}.pdf"`,
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  } catch (error) {
    console.error("PDF generation failed:", error);

    return Response.json(
      { error: "Could not generate the PDF. Please try again." },
      { status: 500 },
    );
  }
}
