
import type { Metadata } from "next";
import { Suspense } from "react";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getPreferences } from "@/lib/investors";
import PreferencesForm from "./preferences-form";

export const metadata: Metadata = {
  title: "Investment preferences",
};

async function PreferencesContent() {
  const viewer = await requireViewer("investor");
  const supabase = await createClient();

  const preferences = await getPreferences(
    supabase,
    viewer.id,
  );

  return (
    <>
      <h1 className="text-3xl font-bold">
        Investment preferences
      </h1>

      <p className="mt-3 text-muted">
        Tell us what kinds of businesses you would like to
        support. We will use your preferences to find
        suitable ventures.
      </p>

      <PreferencesForm initialPreferences={preferences} />
    </>
  );
}

export default function PreferencesPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12">
      <Suspense fallback={<p>Loading preferences...</p>}>
        <PreferencesContent />
      </Suspense>
    </main>
  );
}
