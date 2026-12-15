
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  getPreferences,
  getDashboardVentures,
} from "@/lib/investors";
import DashboardView from "./dashboard-view";

export const metadata: Metadata = {
  title: "Discover ventures",
};

async function Dashboard() {
  const viewer = await requireViewer("investor");
  const supabase = await createClient();

  const preferences = await getPreferences(
    supabase,
    viewer.id,
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            Discover ventures
          </h1>

          <p className="mt-3 text-muted">
            Find businesses that align with your investment
            preferences.
          </p>
        </div>

        <Link
          href="/investor/preferences"
          className="button button-quiet"
        >
          Edit preferences
        </Link>
      </div>

      {!preferences ? (
        <section className="mt-8 rounded-xl border border-line bg-white p-8">
          <h2 className="text-xl font-bold">
            Set your investment preferences
          </h2>

          <p className="my-4 text-muted">
            Tell us which sectors, funding amounts, risk
            levels and social benefits you are interested in
            before we find suitable ventures for you.
          </p>

          <Link
            href="/investor/preferences"
            className="button"
          >
            Set preferences
          </Link>
        </section>
      ) : (
        <DashboardView
          ventures={await getDashboardVentures(
            supabase,
            viewer.id,
            preferences,
          )}
        />
      )}
    </>
  );
}

export default function InvestorPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-12">
      <Suspense fallback={<p>Loading ventures...</p>}>
        <Dashboard />
      </Suspense>
    </main>
  );
}
