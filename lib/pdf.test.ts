
import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { generateProposalPdf } from "./pdf";
import { forecastAll } from "./forecast";
import { fundingScore, riskLevel } from "./funding";
import { impactScore } from "./impact";
import type { SavedVenture } from "./ventures";
import type { VentureInput, Plan } from "./types";
import { SAMPLE_VENTURES } from "../examples/ventures";
import baker from "../examples/baker.json";

// Build a saved venture without connecting to Supabase.
function createSavedVenture(
  input: VentureInput = baker.venture,
  plan: Plan | null = baker.plan,
): SavedVenture {
  const forecasts = forecastAll(input);

  const funding = fundingScore(
    input,
    forecasts,
    plan,
  );

  return {
    venture: {
      ...input,
      id: "550e8400-e29b-41d4-a716-446655440000",
      founderId: "550e8400-e29b-41d4-a716-446655440001",
      createdAt: "2026-12-15T00:00:00Z",
    },
    plan,
    forecasts,
    fundingScore: funding.score,
    fundingTips: funding.checks
      .filter((check) => !check.passed)
      .map((check) => check.tip),
    riskLevel: riskLevel(
      forecasts.normal,
      forecasts.worst,
    ),
    impactScore: impactScore(input, forecasts).score,
  };
}

// Check that the generated PDF is valid and has one page.
async function verifyPdf(
  saved: SavedVenture,
  match: number | null = 100,
) {
  const bytes = await generateProposalPdf(saved, match);

  expect(bytes).toBeInstanceOf(Uint8Array);
  expect(bytes.length).toBeGreaterThan(0);

  const pdf = await PDFDocument.load(bytes);

  expect(pdf.getPageCount()).toBe(1);

  return pdf;
}

describe("generateProposalPdf", () => {
  it("generates a valid PDF for the bakery", async () => {
    await verifyPdf(createSavedVenture());
  });

  it("uses A4 page dimensions", async () => {
    const pdf = await verifyPdf(createSavedVenture());

    const { width, height } = pdf
      .getPage(0)
      .getSize();

    expect(width).toBeCloseTo(595.28, 1);
    expect(height).toBeCloseTo(841.89, 1);
  });

  it("includes SeedPath in the document title", async () => {
    const pdf = await verifyPdf(createSavedVenture());

    expect(pdf.getTitle()).toContain("SeedPath");
  });

  it("includes the venture name in the document title", async () => {
    const pdf = await verifyPdf(createSavedVenture());

    expect(pdf.getTitle()).toContain(
      "Aisyah's Celebration Cakes",
    );
  });

  it("handles very long venture names and descriptions", async () => {
    const saved = createSavedVenture({
      ...baker.venture,
      name: "Very long business name ".repeat(100),
      description: "Business description ".repeat(500),
      customers: "Potential customer ".repeat(200),
    });

    await verifyPdf(saved);
  });

  it("handles very long business plans", async () => {
    const plan: Plan = {
      targetCustomer: "Target customer ".repeat(500),
      risks: Array.from(
        { length: 20 },
        () => "Potential business risk ".repeat(100),
      ),
      nextSteps: Array.from(
        { length: 20 },
        () => "Recommended business step ".repeat(100),
      ),
    };

    await verifyPdf(
      createSavedVenture(baker.venture, plan),
    );
  });

  it("handles unusually long individual words", async () => {
    const saved = createSavedVenture({
      ...baker.venture,
      description: "A".repeat(5000),
    });

    await verifyPdf(saved);
  });

  it("generates a PDF without an AI plan", async () => {
    await verifyPdf(
      createSavedVenture(baker.venture, null),
    );
  });

  it("generates a PDF without an investor match score", async () => {
    await verifyPdf(createSavedVenture(), null);
  });

  it("accepts an investor match score of zero", async () => {
    await verifyPdf(createSavedVenture(), 0);
  });

  it("handles a missing stored impact score", async () => {
    const saved = createSavedVenture();

    await verifyPdf({
      ...saved,
      impactScore: null,
    });
  });

  it("handles punctuation and unsupported Unicode characters", async () => {
    const saved = createSavedVenture({
      ...baker.venture,
      name: "Café – Mei’s Bakery",
      description: "Fresh cakes 🍰 — café treats. 蛋糕",
    });

    await verifyPdf(saved);
  });

  it("handles negative profits and high risk", async () => {
    const saved = createSavedVenture({
      ...baker.venture,
      monthlySales: 0,
    });

    expect(saved.riskLevel).toBe("high");

    await verifyPdf(saved, 0);
  });

  it.each(SAMPLE_VENTURES)(
    "generates a single-page PDF for $slug",
    async (sample) => {
      await verifyPdf(
        createSavedVenture(
          sample.venture,
          sample.plan,
        ),
      );
    },
  );

  it("does not modify the original venture data", async () => {
    const saved = createSavedVenture();
    const original = structuredClone(saved);

    await verifyPdf(saved);

    expect(saved).toEqual(original);
  });

  it("handles maximum-length content across all sections", async () => {
    const saved = createSavedVenture(
      {
        ...baker.venture,
        name: "Long business name ".repeat(100),
        description: "Detailed description ".repeat(300),
      },
      {
        targetCustomer: "Target customer ".repeat(200),
        risks: Array(10).fill(
          "Detailed risk explanation ".repeat(200),
        ),
        nextSteps: Array(10).fill(
          "Detailed recommendation ".repeat(200),
        ),
      },
    );

    await verifyPdf(saved);
  });
});

