
import { writeFile } from "node:fs/promises";
import { generateProposalPdf } from "../lib/pdf";
import { forecastAll } from "../lib/forecast";
import { fundingScore, riskLevel } from "../lib/funding";
import { impactScore } from "../lib/impact";
import type { SavedVenture } from "../lib/ventures";
import baker from "../examples/baker.json";

async function main() {
  const venture = baker.venture;
  const forecasts = forecastAll(venture);

  const funding = fundingScore(
    venture,
    forecasts,
    baker.plan,
  );

  const saved: SavedVenture = {
    venture: {
      ...venture,
      id: "preview-venture",
      founderId: "preview-founder",
      createdAt: new Date().toISOString(),
    },
    plan: baker.plan,
    forecasts,
    fundingScore: funding.score,
    fundingTips: funding.checks
      .filter((check) => !check.passed)
      .map((check) => check.tip),
    riskLevel: riskLevel(
      forecasts.normal,
      forecasts.worst,
    ),
    impactScore: impactScore(
      venture,
      forecasts,
    ).score,
  };

  const bytes = await generateProposalPdf(saved, 100);

  await writeFile("preview-proposal.pdf", bytes);

  console.log("Created preview-proposal.pdf");

  // Also generate a stress-test PDF with long answers.
  const longVenture: SavedVenture = {
    ...saved,
    venture: {
      ...saved.venture,
      name: "Long business name ".repeat(100),
      description: "Detailed business description ".repeat(300),
    },
    plan: {
      targetCustomer: "Target customer ".repeat(200),
      risks: Array(3).fill(
        "Detailed business risk ".repeat(200),
      ),
      nextSteps: Array(3).fill(
        "Recommended next step ".repeat(200),
      ),
    },
  };

  const longPdf = await generateProposalPdf(
    longVenture,
    100,
  );

  await writeFile("preview-long-proposal.pdf", longPdf);

  console.log("Created preview-long-proposal.pdf");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
