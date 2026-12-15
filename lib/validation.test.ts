import { describe, expect, it } from "vitest";
import baker from "@/examples/baker.json";
import { withoutInventedNumbers } from "./ai";
import { forecastAll } from "./forecast";
import { fundingScore, riskLevel } from "./funding";
import { dollarsToCents, formatMoney } from "./money";
import { fieldErrors, ventureSchema } from "./validation";

const errorsFor = (change: object) => {
  const result = ventureSchema.safeParse({ ...baker.venture, ...change });
  return result.success ? {} : fieldErrors(result.error);
};

describe("ventureSchema", () => {
  it.each(["name", "description", "customers"])("rejects an empty %s", (field) => {
    expect(errorsFor({ [field]: "   " })).toEqual({ [field]: "Fill this in." });
  });

  it.each([
    "startupCost",
    "price",
    "unitCost",
    "monthlySales",
    "monthlyCosts",
    "funding",
    "repaymentMonths",
    "householdIncome",
    "jobs",
  ])("rejects a negative or missing %s", (field) => {
    expect(Object.keys(errorsFor({ [field]: -1 }))).toEqual([field]);
    expect(Object.keys(errorsFor({ [field]: undefined }))).toEqual([field]);
    expect(Object.keys(errorsFor({ [field]: NaN }))).toEqual([field]);
  });

  it("rejects unknown sectors, zero repayment months and goal 18", () => {
    expect(
      Object.keys(errorsFor({ sector: "Casino", repaymentMonths: 0, sdgs: [18] })),
    ).toEqual(["sector", "repaymentMonths", "sdgs"]);
  });

  it("allows demand proof, benefit and goals to be left out", () => {
    expect(errorsFor({ demandProof: undefined, benefit: "", sdgs: undefined })).toEqual({});
  });
});

describe("baker example", () => {
  it("is valid and scores 100 with low risk", () => {
    const venture = ventureSchema.parse(baker.venture);
    const forecasts = forecastAll(venture);
    expect(fundingScore(venture, forecasts, baker.plan).score).toBe(100);
    expect(riskLevel(forecasts.normal, forecasts.worst)).toBe("low");
  });

  it("has a plan without invented numbers", () => {
    const text = [baker.plan.targetCustomer, ...baker.plan.risks, ...baker.plan.nextSteps];
    for (const t of text) expect(withoutInventedNumbers(t, "")).toBe(t);
  });
});

describe("money", () => {
  it.each([
    ["1,250.50", 125_050],
    ["12.5", 1_250],
    ["0", 0],
    ["19.99", 1_999],
    ["-5", null],
    ["abc", null],
    ["", null],
    ["1.234", null],
  ])("reads %j as %j cents", (text, cents) => {
    expect(dollarsToCents(text)).toBe(cents);
  });

  it("formats cents", () => {
    expect(formatMoney(300_000)).toBe("$3,000");
    expect(formatMoney(-1_250)).toBe("-$12.50");
  });
});
