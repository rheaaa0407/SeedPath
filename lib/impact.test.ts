
import { describe, expect, it } from "vitest";
import { forecastAll } from "./forecast";
import { impactScore } from "./impact";
import type { VentureInput } from "./types";
import baker from "../examples/baker.json";

const venture: VentureInput = baker.venture;

// Create a modified copy of the bakery and calculate its impact score.
const score = (change: Partial<VentureInput> = {}) => {
  const v = { ...venture, ...change };
  return impactScore(v, forecastAll(v));
};

// Return the labels of all failed checks.
const missed = (result: ReturnType<typeof score>) =>
  result.checks
    .filter((check) => !check.passed)
    .map((check) => check.label);

describe("impactScore", () => {
  // ==========================================
  // A. Basic scoring tests
  // ==========================================

  it("gives the baker example a score of 100", () => {
    expect(score().score).toBe(100);
    expect(missed(score())).toEqual([]);
  });

  it.each([
    [
      "Household income improvement",
      { householdIncome: 500_000 },
    ],
    [
      "Job creation",
      { jobs: 0 },
    ],
    [
      "Women-led or underserved founder",
      { womenLed: false, underserved: false },
    ],
    [
      "Community or environmental benefit",
      { benefit: "" },
    ],
    [
      "UN Sustainable Development Goals",
      { sdgs: [] },
    ],
  ] as [string, Partial<VentureInput>][])(
    "takes off 20 for failing: %s",
    (label, change) => {
      const result = score(change);

      expect(result.score).toBe(80);
      expect(missed(result)).toEqual([label]);
    },
  );

  it("gives 0 when all five checks fail", () => {
    const result = score({
      householdIncome: 500_000,
      jobs: 0,
      womenLed: false,
      underserved: false,
      benefit: "",
      sdgs: [],
    });

    expect(result.score).toBe(0);
    expect(missed(result)).toHaveLength(5);
  });

  // ==========================================
  // B. Household income edge cases
  // ==========================================

  it("passes when profit is exactly 20% of household income", () => {
    expect(
      score({ householdIncome: 400_000 }).score,
    ).toBe(100);
  });

  it("fails when profit is just below 20% of household income", () => {
    expect(
      score({ householdIncome: 400_001 }).score,
    ).toBe(80);
  });

  it("passes when profit is just above 20% of household income", () => {
    expect(
      score({ householdIncome: 399_999 }).score,
    ).toBe(100);
  });

  it("fails when monthly operating profit is zero", () => {
    expect(score({ price: 1_200 }).score).toBe(80);
  });

  it("fails when the business makes an operating loss", () => {
    expect(score({ price: 1_000 }).score).toBe(80);
  });

  it("passes with zero household income and positive profit", () => {
    expect(score({ householdIncome: 0 }).score).toBe(100);
  });

  it("passes with zero household income and zero profit under the specified rule", () => {
    expect(
      score({
        householdIncome: 0,
        price: 1_200,
      }).score,
    ).toBe(100);
  });

  it("fails with zero household income and negative profit", () => {
    expect(
      score({
        householdIncome: 0,
        price: 1_000,
      }).score,
    ).toBe(80);
  });

  // ==========================================
  // C. Founder background combinations
  // ==========================================

  it("passes when only womenLed is true", () => {
    expect(
      score({
        womenLed: true,
        underserved: false,
      }).score,
    ).toBe(100);
  });

  it("passes when only underserved is true", () => {
    expect(
      score({
        womenLed: false,
        underserved: true,
      }).score,
    ).toBe(100);
  });

  it("awards only 20 points when both womenLed and underserved are true", () => {
    const result = score({
      womenLed: true,
      underserved: true,
    });

    expect(result.score).toBe(100);
    expect(result.checks).toHaveLength(5);
  });

  // ==========================================
  // D. Job creation, benefit and SDG edge cases
  // ==========================================

  it("passes when exactly one job is created", () => {
    expect(score({ jobs: 1 }).score).toBe(100);
  });

  it("does not award extra points for multiple jobs", () => {
    expect(score({ jobs: 10 }).score).toBe(100);
  });

  it("fails when community benefit contains only whitespace", () => {
    expect(score({ benefit: "   \t\n" }).score).toBe(80);
  });

  it("passes when a valid benefit contains surrounding spaces", () => {
    expect(
      score({
        benefit: "   Donates food to the community.   ",
      }).score,
    ).toBe(100);
  });

  it("passes when exactly one SDG is selected", () => {
    expect(score({ sdgs: [1] }).score).toBe(100);
  });

  it("does not award extra points for selecting all 17 SDGs", () => {
    expect(
      score({
        sdgs: Array.from({ length: 17 }, (_, i) => i + 1),
      }).score,
    ).toBe(100);
  });

  // ==========================================
  // E. Additional correctness tests
  // ==========================================

  it("deducts 40 points when two checks fail", () => {
    const result = score({
      jobs: 0,
      sdgs: [],
    });

    expect(result.score).toBe(60);
    expect(missed(result)).toHaveLength(2);
  });

  it("gives 20 when only one check passes", () => {
    const result = score({
      householdIncome: 500_000,
      jobs: 0,
      womenLed: false,
      underserved: false,
      benefit: "",
      sdgs: [1],
    });

    expect(result.score).toBe(20);
    expect(missed(result)).toHaveLength(4);
  });

  it("uses the normal forecast rather than the best or worst case", () => {
    // Best-case profit: 104,000 cents.
    // Normal-case profit: 80,000 cents.
    // Worst-case profit: 44,000 cents.

    // Required profit: 100,000 cents.
    // Best passes, but normal fails.
    expect(
      score({ householdIncome: 500_000 }).score,
    ).toBe(80);

    // Required profit: 60,000 cents.
    // Normal passes, but worst fails.
    expect(
      score({ householdIncome: 300_000 }).score,
    ).toBe(100);
  });

  it("uses operating profit before loan repayment", () => {
    const result = score({
      repaymentMonths: 1,
    });

    expect(result.score).toBe(100);
    expect(result.score).toBe(score().score);
  });

  it("returns exactly five impact checks", () => {
    expect(score().checks).toHaveLength(5);
  });

  it("returns the correct labels for all five checks", () => {
    expect(
      score().checks.map((check) => check.label),
    ).toEqual([
      "Household income improvement",
      "Job creation",
      "Women-led or underserved founder",
      "Community or environmental benefit",
      "UN Sustainable Development Goals",
    ]);
  });

  it("provides a non-empty improvement tip for every failed check", () => {
    const result = score({
      householdIncome: 500_000,
      jobs: 0,
      womenLed: false,
      underserved: false,
      benefit: "",
      sdgs: [],
    });

    expect(result.checks).toHaveLength(5);

    for (const check of result.checks) {
      expect(check.passed).toBe(false);
      expect(check.tip.trim().length).toBeGreaterThan(0);
    }
  });

  it("calculates the correct score for all 32 combinations of checks", () => {
    for (let mask = 0; mask < 32; mask++) {
      const incomePass = Boolean(mask & 1);
      const jobsPass = Boolean(mask & 2);
      const founderPass = Boolean(mask & 4);
      const benefitPass = Boolean(mask & 8);
      const sdgsPass = Boolean(mask & 16);

      const result = score({
        householdIncome: incomePass ? 180_000 : 500_000,
        jobs: jobsPass ? 1 : 0,
        womenLed: founderPass,
        underserved: false,
        benefit: benefitPass ? "Helps the community." : "",
        sdgs: sdgsPass ? [1] : [],
      });

      const expectedChecks = [
        incomePass,
        jobsPass,
        founderPass,
        benefitPass,
        sdgsPass,
      ];

      const expectedScore =
        expectedChecks.filter(Boolean).length * 20;

      expect(result.score).toBe(expectedScore);
      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(100);

      expect(
        result.checks.map((check) => check.passed),
      ).toEqual(expectedChecks);
    }
  });
});
