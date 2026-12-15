
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { VentureProposal } from "@/components/venture-proposal";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getSavedVenture } from "@/lib/ventures";

export const metadata: Metadata = {
  title: "Proposal",
};

async function Results({
  params,
}: Pick<PageProps<"/results/[id]">, "params">) {
  await requireViewer();

  const { id } = await params;

  const saved = await getSavedVenture(
    await createClient(),
    id,
  );

  if (!saved) notFound();

  return <VentureProposal saved={saved} />;
}

export default function ResultsPage({
  params,
}: PageProps<"/results/[id]">) {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-12">
      <Suspense fallback={<p>Loading the proposal…</p>}>
        <Results params={params} />
      </Suspense>
    </main>
  );
}
