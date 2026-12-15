import { describe, expect, it } from "vitest";
import { forecastAll } from "./forecast";
import { fundingScore, riskLevel } from "./funding";

const venture = {
  startupCost: 200_000,
  price: 2_000,
  unitCost: 800,
  monthlySales: 100,
  monthlyCosts: 40_000,
  funding: 300_000,
  repaymentMonths: 12,
  demandProof: "40 pre-orders",
};
const plan = { targetCustomer: "Parents", risks: ["Oven"], nextSteps: ["Permit"] };

const score = (change: Partial<typeof venture> = {}, p: typeof plan | null = plan) => {
  const v = { ...venture, ...change };
  return fundingScore(v, forecastAll(v), p);
};
const missed = (result: ReturnType<typeof score>) =>
  result.checks.filter((c) => !c.passed).map((c) => c.label);

describe("fundingScore", () => {
  it("gives 100 when every check passes", () => {
    expect(score().score).toBe(100);
  });

  it.each([
    ["Costs filled in", { startupCost: 0 }, plan],
    ["Proof of demand", { demandProof: "  " }, plan],
    ["Plan complete", {}, null],
    ["Plan complete", {}, { ...plan, risks: [] }],
  ])("takes off 20 for: %s", (label, change, p) => {
    const result = score(change, p);
    expect(missed(result)).toEqual([label]);
    expect(result.score).toBe(80);
  });

  it("takes off 20 each for no breakeven and no worst-case repayment", () => {
    const result = score({ price: 900 });
    expect(missed(result)).toEqual([
      "Breaks even within 12 months",
      "Can repay if sales are slow",
    ]);
    expect(result.score).toBe(60);
  });
});

describe("riskLevel", () => {
  const yes = { canRepay: true };
  const no = { canRepay: false };
  it("follows the worst case first, then the normal case", () => {
    expect(riskLevel(yes, yes)).toBe("low");
    expect(riskLevel(yes, no)).toBe("medium");
    expect(riskLevel(no, no)).toBe("high");
  });
});
