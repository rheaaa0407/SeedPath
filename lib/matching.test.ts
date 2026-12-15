
import { describe, expect, it } from "vitest";
import { matchScore } from "./matching";
import { forecastAll } from "./forecast";
import { IMPACT_FOCUS } from "./constants";
import type {
  VentureInput,
  Preferences,
  RiskLevel,
} from "./types";
import baker from "../examples/baker.json";

const venture: VentureInput = baker.venture;

const preferences: Preferences = {
  sectors: [venture.sector],
  fundingMin: 100_000,
  fundingMax: 500_000,
  maxRisk: "low",
  impactFocus: ["Job creation"],
};

// Helper function for testing different inputs.
const score = (
  preferenceChanges: Partial<Preferences> = {},
  ventureChanges: Partial<VentureInput> = {},
  risk: RiskLevel = "low",
) => {
  const v = { ...venture, ...ventureChanges };

  return matchScore(
    v,
    forecastAll(v),
    risk,
    { ...preferences, ...preferenceChanges },
  );
};

describe("matchScore", () => {
  // A. Basic scoring

  it("scores 100 when all four criteria match", () => {
    expect(score().score).toBe(100);
  });

  it("scores 70 when only the venture sector changes", () => {
    expect(
      score({}, { sector: "Unselected sector" }).score,
    ).toBe(70);
  });

  it("scores 70 when only funding fails", () => {
    expect(score({ fundingMax: 200_000 }).score).toBe(70);
  });

  it("scores 80 when only risk fails", () => {
    expect(score({}, {}, "high").score).toBe(80);
  });

  it("scores 80 when only impact focus fails", () => {
    expect(score({}, { jobs: 0 }).score).toBe(80);
  });

  it("scores 0 when all four criteria fail", () => {
    expect(
      score(
        {
          sectors: [],
          fundingMin: 400_000,
          fundingMax: 500_000,
          maxRisk: "low",
          impactFocus: [],
        },
        {},
        "high",
      ).score,
    ).toBe(0);
  });

  // B. Funding boundaries

  it("accepts funding exactly at the minimum", () => {
    expect(
      score({ fundingMin: venture.funding }).score,
    ).toBe(100);
  });

  it("accepts funding exactly at the maximum", () => {
    expect(
      score({ fundingMax: venture.funding }).score,
    ).toBe(100);
  });

  it("rejects funding one cent below the minimum", () => {
    expect(
      score({ fundingMin: venture.funding + 1 }).score,
    ).toBe(70);
  });

  it("rejects funding one cent above the maximum", () => {
    expect(
      score({ fundingMax: venture.funding - 1 }).score,
    ).toBe(70);
  });

  it("accepts an exact funding amount when min equals max", () => {
    expect(
      score({
        fundingMin: venture.funding,
        fundingMax: venture.funding,
      }).score,
    ).toBe(100);
  });

  // C. All nine risk tolerance combinations

  it.each([
    ["low", "low", 100],
    ["low", "medium", 100],
    ["low", "high", 100],
    ["medium", "low", 80],
    ["medium", "medium", 100],
    ["medium", "high", 100],
    ["high", "low", 80],
    ["high", "medium", 80],
    ["high", "high", 100],
  ] as [RiskLevel, RiskLevel, number][])(
    "venture risk %s with investor limit %s scores %i",
    (risk, maxRisk, expectedScore) => {
      expect(
        score({ maxRisk }, {}, risk).score,
      ).toBe(expectedScore);
    },
  );

  // D. Social impact focus

  it.each([...IMPACT_FOCUS])(
    "supports impact focus: %s",
    (focus) => {
      expect(
        score({ impactFocus: [focus] }).score,
      ).toBe(100);
    },
  );

  it("does not award extra points for multiple impact matches", () => {
    const result = score({
      impactFocus: [...IMPACT_FOCUS],
    });

    expect(result.score).toBe(100);
    expect(result.checks[3].points).toBe(20);
  });

  it("passes if at least one selected impact focus is met", () => {
    expect(
      score(
        {
          impactFocus: [
            "Job creation",
            "UN Sustainable Development Goals",
          ],
        },
        { jobs: 0 },
      ).score,
    ).toBe(100);
  });

  it("fails if none of the selected impact focuses are met", () => {
    expect(
      score(
        {
          impactFocus: [
            "Job creation",
            "UN Sustainable Development Goals",
          ],
        },
        { jobs: 0, sdgs: [] },
      ).score,
    ).toBe(80);
  });

  it("awards no impact points for an empty focus list", () => {
    expect(
      score({ impactFocus: [] }).score,
    ).toBe(80);
  });

  it("does not match an unknown impact focus", () => {
    expect(
      score({ impactFocus: ["Unknown focus"] }).score,
    ).toBe(80);
  });

  // E. Sector preferences

  it("matches when the sector is one of several preferences", () => {
    expect(
      score({
        sectors: ["Retail", venture.sector],
      }).score,
    ).toBe(100);
  });

  it("awards no sector points for an empty sector list", () => {
    expect(score({ sectors: [] }).score).toBe(70);
  });

  it("does not award extra points for duplicate sectors", () => {
    expect(
      score({
        sectors: [venture.sector, venture.sector],
      }).score,
    ).toBe(100);
  });

  // F. Output correctness

  it("returns exactly four matching checks", () => {
    expect(score().checks).toHaveLength(4);
  });

  it("returns the correct points for each matching rule", () => {
    expect(
      score().checks.map((check) => check.points),
    ).toEqual([30, 30, 20, 20]);
  });

  it("returns a non-empty reason for every successful check", () => {
    const result = score();

    expect(result.reasons).toHaveLength(4);

    for (const reason of result.reasons) {
      expect(reason.trim().length).toBeGreaterThan(0);
    }
  });

  it("returns reasons even when all checks fail", () => {
    const result = score(
      {
        sectors: [],
        fundingMin: 400_000,
        fundingMax: 500_000,
        maxRisk: "low",
        impactFocus: [],
      },
      {},
      "high",
    );

    expect(result.reasons).toHaveLength(4);

    for (const check of result.checks) {
      expect(check.passed).toBe(false);
      expect(check.points).toBe(0);
      expect(check.reason.trim().length).toBeGreaterThan(0);
    }
  });

  // G. All 16 possible scoring combinations

  it("calculates the correct score for all 16 combinations", () => {
    for (let mask = 0; mask < 16; mask++) {
      const sectorPass = Boolean(mask & 1);
      const fundingPass = Boolean(mask & 2);
      const riskPass = Boolean(mask & 4);
      const impactPass = Boolean(mask & 8);

      const result = score(
        {
          sectors: sectorPass ? [venture.sector] : [],
          fundingMin: fundingPass ? 100_000 : 400_000,
          fundingMax: 500_000,
          maxRisk: "low",
          impactFocus: impactPass ? ["Job creation"] : [],
        },
        {},
        riskPass ? "low" : "high",
      );

      const expectedPoints = [
        sectorPass ? 30 : 0,
        fundingPass ? 30 : 0,
        riskPass ? 20 : 0,
        impactPass ? 20 : 0,
      ];

      const expectedScore = expectedPoints.reduce(
        (total, points) => total + points,
        0,
      );

      expect(result.score).toBe(expectedScore);

      expect(
        result.checks.map((check) => check.points),
      ).toEqual(expectedPoints);

      expect(
        result.checks.map((check) => check.passed),
      ).toEqual([
        sectorPass,
        fundingPass,
        riskPass,
        impactPass,
      ]);

      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(100);
    }
  });
});
