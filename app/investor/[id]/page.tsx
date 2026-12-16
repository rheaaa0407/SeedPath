
import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getSavedVenture } from "@/lib/ventures";
import {
  getPreferences,
  getMatchStatus,
} from "@/lib/investors";
import { matchScore } from "@/lib/matching";
import { VentureProposal } from "@/components/venture-proposal";
import ShortlistButtons from "./shortlist-buttons";

export const metadata: Metadata = {
  title: "Venture details",
};

async function VentureDetails({
  params,
}: Pick<PageProps<"/investor/[id]">, "params">) {
  const viewer = await requireViewer("investor");
  const { id } = await params;
  const supabase = await createClient();

  // Check the venture first: a mistyped id would make the status lookup fail.
  const saved = await getSavedVenture(supabase, id);
  if (!saved) notFound();

  const [preferences, status] = await Promise.all([
    getPreferences(supabase, viewer.id),
    getMatchStatus(supabase, viewer.id, id),
  ]);

  const match = preferences
    ? matchScore(
        saved.venture,
        saved.forecasts,
        saved.riskLevel,
        preferences,
      )
    : null;

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/investor"
          className="button button-quiet"
        >
          ← Back to ventures
        </Link>

        <Link
          href="/investor/preferences"
          className="button button-quiet"
        >
          Edit preferences
        </Link>
      </div>

      {/* Investor matching results */}
      <section className="rounded-xl border border-line bg-white p-6 sm:p-8">
        {match ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold">
                  Investment match
                </h2>

                <p className="mt-2 text-sm text-muted">
                  Based on your investment preferences.
                </p>
              </div>

              <div className="text-4xl font-bold text-leaf">
                {match.score}
                <span className="text-lg text-muted">
                  /100
                </span>
              </div>
            </div>

            <div
              className="mt-5 h-3 overflow-hidden rounded-full bg-ground"
              role="progressbar"
              aria-label="Investor match score"
              aria-valuenow={match.score}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-leaf"
                style={{ width: `${match.score}%` }}
              />
            </div>

            <div className="mt-6 grid gap-3">
              {match.checks.map((check) => (
                <div
                  key={check.label}
                  className="flex items-start justify-between gap-4 rounded-lg border border-line p-4"
                >
                  <div>
                    <p className="font-semibold">
                      <span
                        className={
                          check.passed
                            ? "text-leaf"
                            : "text-error"
                        }
                      >
                        {check.passed ? "✓" : "✗"}
                      </span>{" "}
                      {check.label}
                    </p>

                    <p className="mt-1 text-sm text-muted">
                      {check.reason}
                    </p>
                  </div>

                  <span className="whitespace-nowrap font-bold">
                    +{check.points}
                  </span>
                </div>
              ))}
            </div>

            <ShortlistButtons
              ventureId={id}
              initialStatus={status}
            />
          </>
        ) : (
          <>
            <h2 className="text-xl font-bold">
              Set your investment preferences
            </h2>

            <p className="my-4 text-muted">
              Set your preferences to see how closely
              this business matches your investment goals.
            </p>

            <Link
              href="/investor/preferences"
              className="button"
            >
              Set preferences
            </Link>
          </>
        )}
      </section>

      {/* Shared business proposal */}
      <VentureProposal saved={saved} />
    </div>
  );
}

export default function InvestorVenturePage({
  params,
}: PageProps<"/investor/[id]">) {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-12">
      <Suspense fallback={<p>Loading venture details...</p>}>
        <VentureDetails params={params} />
      </Suspense>
    </main>
  );
}
