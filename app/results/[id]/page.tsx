import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ForecastChart } from "@/components/forecast-chart";
import { SeedRow } from "@/components/seed-row";
import { requireViewer } from "@/lib/auth";
import { fundingScore } from "@/lib/funding";
import { formatMoney } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";
import type { RiskLevel } from "@/lib/types";
import { getSavedVenture } from "@/lib/ventures";

export const metadata: Metadata = { title: "Proposal" };

const RISK: Record<RiskLevel, { title: string; detail: string }> = {
  low: { title: "Low", detail: "Can repay even if sales are 30% lower" },
  medium: { title: "Medium", detail: "Can repay at normal sales, but not if they are 30% lower" },
  high: { title: "High", detail: "Cash runs out even at normal sales" },
};

async function Results({ params }: Pick<PageProps<"/results/[id]">, "params">) {
  await requireViewer();
  const { id } = await params;
  const saved = await getSavedVenture(await createClient(), id);
  if (!saved) notFound();

  const { venture, plan, forecasts } = saved;
  const { checks } = fundingScore(venture, forecasts, plan);
  const risk = RISK[saved.riskLevel];
  const { breakevenMonth, revenue, costs } = forecasts.normal;

  const facts = [
    { label: "Asking for", value: formatMoney(venture.funding), detail: `Repaid over ${venture.repaymentMonths} months` },
    { label: "Profit in a normal month", value: formatMoney(revenue[0] - costs[0]), detail: "Before repayments" },
    {
      label: "Breaks even",
      value: breakevenMonth ? `Month ${breakevenMonth}` : "Not in year 1",
      detail: `${breakevenMonth ? "Earns back" : "Doesn't earn back"} the ${formatMoney(venture.startupCost)} startup cost`,
    },
    { label: "Risk", value: risk.title, detail: risk.detail },
  ];

  return (
    <div className="grid gap-8">
      <div>
        <h1 className="text-3xl font-bold sm:text-4xl">{venture.name}</h1>
        <p className="mt-1 text-muted">{venture.sector}</p>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed">{venture.description}</p>
      </div>

      <section aria-labelledby="score" className="rounded-xl bg-white p-6 sm:p-8">
        <h2 id="score" className="mb-6 text-2xl font-bold">
          Funding score: {saved.fundingScore} out of 100
        </h2>
        <SeedRow checks={checks} />
        {saved.fundingTips.length > 0 && (
          <div className="mt-8">
            <h3 className="text-lg font-bold">How to raise your score</h3>
            <ul className="mt-2 grid max-w-2xl list-disc gap-2 pl-5">
              {saved.fundingTips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section aria-labelledby="forecast" className="rounded-xl bg-white p-6 sm:p-8">
        <h2 id="forecast" className="text-2xl font-bold">
          12-month forecast
        </h2>
        <dl className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(({ label, value, detail }) => (
            <div key={label}>
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="mt-0.5 text-2xl font-semibold">{value}</dd>
              <dd className="mt-0.5 text-sm text-muted">{detail}</dd>
            </div>
          ))}
        </dl>
        <ForecastChart
          forecasts={forecasts}
          startingCash={venture.funding - venture.startupCost}
        />
      </section>

      <section aria-labelledby="plan" className="rounded-xl bg-white p-6 sm:p-8">
        <h2 id="plan" className="text-2xl font-bold">
          Business plan
        </h2>
        {plan ? (
          <div className="mt-5 grid max-w-2xl gap-7 leading-relaxed">
            <div>
              <h3 className="text-lg font-bold">Target customer</h3>
              <p className="mt-2">{plan.targetCustomer}</p>
            </div>
            <div>
              <h3 className="text-lg font-bold">Risks and how to reduce them</h3>
              <ul className="mt-2 grid list-disc gap-2 pl-5">
                {plan.risks.map((risk) => (
                  <li key={risk}>{risk}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-bold">Next steps</h3>
              <ol className="mt-2 grid list-decimal gap-2 pl-5">
                {plan.nextSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
            <p className="text-sm text-muted">
              AI wrote this section from the founder&apos;s answers. SeedPath
              calculated every figure in the forecast and score.
            </p>
          </div>
        ) : (
          <p className="mt-3 max-w-2xl">
            The written plan couldn&apos;t be created this time. The forecast and
            score above are still correct. Submit the form again to write the plan.
          </p>
        )}
      </section>
    </div>
  );
}

export default function ResultsPage({ params }: PageProps<"/results/[id]">) {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-12">
      <Suspense fallback={<p>Loading the proposal…</p>}>
        <Results params={params} />
      </Suspense>
    </main>
  );
}
