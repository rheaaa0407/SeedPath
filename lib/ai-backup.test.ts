
import { describe, expect, it } from "vitest";
import { getBackupPlan } from "./ai-backup";
import baker from "../examples/baker.json";
import { SAMPLE_VENTURES } from "../examples/ventures";

describe("getBackupPlan", () => {
  it("returns the saved bakery plan", () => {
    expect(getBackupPlan(baker.venture))
      .toEqual(baker.plan);
  });

  it.each(SAMPLE_VENTURES)(
    "returns the saved plan for $slug",
    (sample) => {
      expect(getBackupPlan(sample.venture))
        .toEqual(sample.plan);
    },
  );

  it("ignores differences in capitalisation", () => {
    const venture = {
      ...baker.venture,
      name: baker.venture.name.toUpperCase(),
      description: baker.venture.description.toUpperCase(),
    };

    expect(getBackupPlan(venture))
      .toEqual(baker.plan);
  });

  it("ignores unnecessary whitespace", () => {
    const venture = {
      ...baker.venture,
      name: `  ${baker.venture.name}  `,
      description: baker.venture.description
        .replace(/ /g, "   "),
    };

    expect(getBackupPlan(venture))
      .toEqual(baker.plan);
  });

  it("rejects an unknown business", () => {
    const venture = {
      ...baker.venture,
      name: "Unknown Business",
    };

    expect(getBackupPlan(venture)).toBeNull();
  });

  it("rejects a different sector", () => {
    expect(
      getBackupPlan({
        ...baker.venture,
        sector: "Different sector",
      }),
    ).toBeNull();
  });

  it("rejects a different business description", () => {
    expect(
      getBackupPlan({
        ...baker.venture,
        description: "A completely different business.",
      }),
    ).toBeNull();
  });

  it("rejects a different target customer", () => {
    expect(
      getBackupPlan({
        ...baker.venture,
        customers: "Different customers",
      }),
    ).toBeNull();
  });

  it("rejects different demand evidence", () => {
    expect(
      getBackupPlan({
        ...baker.venture,
        demandProof: "Different evidence",
      }),
    ).toBeNull();
  });

  it("rejects a different community benefit", () => {
    expect(
      getBackupPlan({
        ...baker.venture,
        benefit: "Different benefit",
      }),
    ).toBeNull();
  });

  it("allows changes to financial figures", () => {
    expect(
      getBackupPlan({
        ...baker.venture,
        funding: baker.venture.funding + 100_000,
        monthlySales: baker.venture.monthlySales + 20,
      }),
    ).toEqual(baker.plan);
  });

  it("returns an independent copy of the saved plan", () => {
    const plan = getBackupPlan(baker.venture);

    expect(plan).not.toBeNull();

    plan!.risks.push("Additional risk");
    plan!.nextSteps.push("Additional step");

    expect(getBackupPlan(baker.venture))
      .toEqual(baker.plan);
  });
});
