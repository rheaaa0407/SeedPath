import Link from "next/link";
import { SeedRow } from "@/components/seed-row";
import baker from "@/examples/baker.json";
import { forecastAll } from "@/lib/forecast";
import { fundingScore } from "@/lib/funding";

export default function Home() {
  const { venture, plan } = baker;
  const { score, checks } = fundingScore(venture, forecastAll(venture), plan);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-14 px-5 py-12 sm:py-20">
      <div className="max-w-2xl">
        <h1 className="text-4xl leading-tight font-bold sm:text-5xl">
          Turn your business idea into a proposal investors can fund
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed">
          Tell us what you sell, what it costs and who buys it. You get a written
          plan, a 12-month forecast and a score that shows what to fix first.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/login?mode=signup&role=founder" className="button">
            Start my proposal
          </Link>
          <Link href="/login?mode=signup&role=investor" className="button button-quiet">
            I want to invest
          </Link>
        </div>
      </div>

      <section aria-labelledby="example" className="rounded-xl bg-white p-6 sm:p-8">
        <h2 id="example" className="text-2xl font-bold">
          {venture.name} scores {score} out of 100
        </h2>
        <p className="mt-2 mb-6 max-w-xl text-muted">
          This is an example. Each seed is one thing investors look for, and it
          sprouts when the proposal covers it.
        </p>
        <SeedRow checks={checks} />
      </section>
    </main>
  );
}
