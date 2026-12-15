import type { Metadata } from "next";
import { Suspense } from "react";
import { requireViewer } from "@/lib/auth";

export const metadata: Metadata = { title: "Ventures" };

// Placeholder so investors land somewhere after login. Task 15 replaces this page.
async function Dashboard() {
  await requireViewer("investor");
  return (
    <>
      <h1 className="text-3xl font-bold">Ventures</h1>
      <p className="mt-3">The investor dashboard isn&apos;t built yet.</p>
    </>
  );
}

export default function InvestorPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-12">
      <Suspense>
        <Dashboard />
      </Suspense>
    </main>
  );
}
