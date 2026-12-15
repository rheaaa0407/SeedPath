
import { describe, expect, it } from "vitest";
import { forecastAll } from "./forecast";
import { fundingScore, riskLevel } from "./funding";
import { impactScore } from "./impact";
import { matchScore } from "./matching";
import { ventureSchema } from "./validation";
import { preferencesSchema } from "./preferences";
import type { Preferences } from "./types";
import { SAMPLE_VENTURES } from "../examples/ventures";
import baker from "../examples/baker.json";

const samples = [
  {
    slug: "baker",
    founderName: "Aisyah",
    venture: baker.venture,
    plan: baker.plan,
  },
  ...SAMPLE_VENTURES,
];

const investorPreferences: Preferences = {
  sectors: [
    "Food and drink",
    "Fashion and tailoring",
    "Crafts",
  ],
  fundingMin: 100_000,
  fundingMax: 500_000,
  maxRisk: "low",
  impactFocus: [
    "Job creation",
    "Community or environmental benefit",
  ],
};

const expected = {
  baker: {
    profit: 80_000,
    funding: 100,
    impact: 100,
    risk: "low",
    match: 100,
  },
  tailor: {
    profit: 180_000,
    funding: 100,
    impact: 100,
    risk: "low",
    match: 100,
  },
  "phone-repair": {
    profit: 80_000,
    funding: 80,
    impact: 60,
    risk: "medium",
    match: 20,
  },
  "green-crafts": {
    profit: 63_000,
    funding: 100,
    impact: 80,
    risk: "low",
    match: 100,
  },
  "juice-stall": {
    profit: -70_000,
    funding: 40,
    impact: 0,
    risk: "high",
    match: 30,
  },
};

describe("SeedPath sample data", () => {
  // A. Sample data integrity

  it("contains exactly four additional ventures", () => {
    expect(SAMPLE_VENTURES).toHaveLength(4);
  });

  it("contains five ventures including the bakery", () => {
    expect(samples).toHaveLength(5);
  });

  it("has unique venture slugs", () => {
    expect(
      new Set(samples.map((sample) => sample.slug)).size,
    ).toBe(samples.length);
  });

  it("has unique business names", () => {
    expect(
      new Set(
        samples.map((sample) => sample.venture.name),
      ).size,
    ).toBe(samples.length);
  });

  it("has unique demo founder email addresses", () => {
    const emails = samples.map(
      (sample) => `seedpath-demo-${sample.slug}@example.com`,
    );

    expect(new Set(emails).size).toBe(samples.length);
  });

  // B. Validate every sample venture

  it.each(samples)(
    "accepts valid venture data for $slug",
    (sample) => {
      expect(
        ventureSchema.safeParse(sample.venture).success,
      ).toBe(true);
    },
  );

  // C. Validate saved business plans

  it.each(samples)(
    "contains a complete saved plan for $slug",
    (sample) => {
      expect(
        sample.plan.targetCustomer.trim().length,
      ).toBeGreaterThan(0);

      expect(sample.plan.risks.length).toBeGreaterThan(0);

      expect(
        sample.plan.nextSteps.length,
      ).toBeGreaterThan(0);

      for (const text of [
        ...sample.plan.risks,
        ...sample.plan.nextSteps,
      ]) {
        expect(text.trim().length).toBeGreaterThan(0);
      }
    },
  );

  // D. Verify all calculated results

  it.each(samples)(
    "calculates the expected scores for $slug",
    (sample) => {
      const venture = ventureSchema.parse(sample.venture);
      const forecasts = forecastAll(venture);

      const funding = fundingScore(
        venture,
        forecasts,
        sample.plan,
      );

      const impact = impactScore(venture, forecasts);

      const risk = riskLevel(
        forecasts.normal,
        forecasts.worst,
      );

      const match = matchScore(
        venture,
        forecasts,
        risk,
        investorPreferences,
      );

      const result =
        expected[sample.slug as keyof typeof expected];

      const profit =
        forecasts.normal.revenue[0] -
        forecasts.normal.costs[0];

      expect(profit).toBe(result.profit);
      expect(funding.score).toBe(result.funding);
      expect(impact.score).toBe(result.impact);
      expect(risk).toBe(result.risk);
      expect(match.score).toBe(result.match);
    },
  );

  // E. Forecast completeness

  it.each(samples)(
    "generates all three 12-month forecasts for $slug",
    (sample) => {
      const forecasts = forecastAll(sample.venture);

      for (const scenario of [
        "best",
        "normal",
        "worst",
      ] as const) {
        expect(
          forecasts[scenario].revenue,
        ).toHaveLength(12);

        expect(
          forecasts[scenario].costs,
        ).toHaveLength(12);

        expect(
          forecasts[scenario].cash,
        ).toHaveLength(12);

        expect(
          forecasts[scenario].cash.every(Number.isFinite),
        ).toBe(true);
      }
    },
  );

  // F. Demo investor and business variety

  it("accepts the demo investor preferences", () => {
    expect(
      preferencesSchema.safeParse(investorPreferences)
        .success,
    ).toBe(true);
  });

  it("includes all three risk levels", () => {
    const risks = samples.map((sample) => {
      const forecasts = forecastAll(sample.venture);

      return riskLevel(
        forecasts.normal,
        forecasts.worst,
      );
    });

    expect(new Set(risks)).toEqual(
      new Set(["low", "medium", "high"]),
    );
  });

  it("includes a financially weak venture", () => {
    const weakVentures = samples.filter((sample) => {
      const forecasts = forecastAll(sample.venture);

      return (
        fundingScore(
          sample.venture,
          forecasts,
          sample.plan,
        ).score <= 40
      );
    });

    expect(weakVentures.length).toBeGreaterThan(0);
  });

  it("includes ventures with different impact scores", () => {
    const scores = samples.map((sample) =>
      impactScore(
        sample.venture,
        forecastAll(sample.venture),
      ).score,
    );

    expect(new Set(scores).size).toBeGreaterThan(1);
  });

  it("includes ventures with different match scores", () => {
    const scores = samples.map((sample) => {
      const forecasts = forecastAll(sample.venture);

      return matchScore(
        sample.venture,
        forecasts,
        riskLevel(
          forecasts.normal,
          forecasts.worst,
        ),
        investorPreferences,
      ).score;
    });

    expect(new Set(scores).size).toBeGreaterThan(1);
  });
});
