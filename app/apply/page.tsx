import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { listVentures } from "@/lib/ventures";
import { ApplyForm } from "./apply-form";

export const metadata: Metadata = { title: "New proposal" };

async function Apply() {
  await requireViewer("founder");
  const ventures = await listVentures(await createClient());

  return (
    <>
      {ventures.length > 0 && (
        <section aria-labelledby="saved" className="mb-12">
          <h2 id="saved" className="text-xl font-bold">
            Your proposals
          </h2>
          <ul className="mt-3 divide-y divide-line rounded-xl bg-white px-5">
            {ventures.map((venture) => (
              <li key={venture.id}>
                <Link
                  href={`/results/${venture.id}`}
                  className="flex flex-wrap justify-between gap-x-4 py-3 hover:underline"
                >
                  <span className="font-semibold">{venture.name}</span>
                  <span className="text-muted">{venture.sector}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <ApplyForm />
    </>
  );
}

export default function ApplyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12">
      <Suspense fallback={<p>Loading your proposals…</p>}>
        <Apply />
      </Suspense>
    </main>
  );
}
