
import { describe, expect, it } from "vitest";
import { preferencesSchema } from "./preferences";
import { SECTORS, IMPACT_FOCUS } from "./constants";
import type { Preferences } from "./types";

const validPreferences: Preferences = {
  sectors: [SECTORS[0]],
  fundingMin: 100_000,
  fundingMax: 500_000,
  maxRisk: "medium",
  impactFocus: ["Job creation"],
};

// Validate a modified copy of the preferences.
const validate = (changes: Record<string, unknown> = {}) =>
  preferencesSchema.safeParse({
    ...validPreferences,
    ...changes,
  });

describe("preferencesSchema", () => {
  // A. Valid preferences

  it("accepts valid preferences", () => {
    const result = validate();

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data).toEqual(validPreferences);
    }
  });

  it("accepts equal minimum and maximum funding", () => {
    expect(
      validate({
        fundingMin: 300_000,
        fundingMax: 300_000,
      }).success,
    ).toBe(true);
  });

  it("accepts zero funding", () => {
    expect(
      validate({
        fundingMin: 0,
        fundingMax: 0,
      }).success,
    ).toBe(true);
  });

  it("accepts the maximum supported funding amount", () => {
    expect(
      validate({
        fundingMax: 1_000_000_000,
      }).success,
    ).toBe(true);
  });

  // B. Invalid funding

  it("rejects minimum funding greater than maximum funding", () => {
    expect(
      validate({
        fundingMin: 600_000,
        fundingMax: 500_000,
      }).success,
    ).toBe(false);
  });

  it("rejects negative minimum funding", () => {
    expect(
      validate({ fundingMin: -1 }).success,
    ).toBe(false);
  });

  it("rejects negative maximum funding", () => {
    expect(
      validate({ fundingMax: -1 }).success,
    ).toBe(false);
  });

  it("rejects funding above the supported limit", () => {
    expect(
      validate({
        fundingMax: 1_000_000_001,
      }).success,
    ).toBe(false);
  });

  it("rejects fractional cents", () => {
    expect(
      validate({ fundingMin: 100_000.5 }).success,
    ).toBe(false);
  });

  it("rejects funding provided as a string", () => {
    expect(
      validate({ fundingMin: "100000" }).success,
    ).toBe(false);
  });

  // C. Sector preferences

  it("rejects an unknown sector", () => {
    expect(
      validate({
        sectors: ["Invalid sector"],
      }).success,
    ).toBe(false);
  });

  it("accepts an empty sector list", () => {
    expect(
      validate({ sectors: [] }).success,
    ).toBe(true);
  });

  it("removes duplicate sectors", () => {
    const result = validate({
      sectors: [SECTORS[0], SECTORS[0]],
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.sectors).toEqual([SECTORS[0]]);
    }
  });

  it("accepts all supported sectors", () => {
    expect(
      validate({ sectors: [...SECTORS] }).success,
    ).toBe(true);
  });

  // D. Risk tolerance

  it.each(["low", "medium", "high"])(
    "accepts risk level: %s",
    (maxRisk) => {
      expect(validate({ maxRisk }).success).toBe(true);
    },
  );

  it("rejects an invalid risk level", () => {
    expect(
      validate({ maxRisk: "extreme" }).success,
    ).toBe(false);
  });

  // E. Social impact focus

  it("rejects an unknown impact focus", () => {
    expect(
      validate({
        impactFocus: ["Invalid impact focus"],
      }).success,
    ).toBe(false);
  });

  it("accepts an empty impact focus list", () => {
    expect(
      validate({ impactFocus: [] }).success,
    ).toBe(true);
  });

  it("removes duplicate impact focuses", () => {
    const result = validate({
      impactFocus: ["Job creation", "Job creation"],
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.impactFocus).toEqual([
        "Job creation",
      ]);
    }
  });

  it("accepts all supported impact focuses", () => {
    expect(
      validate({
        impactFocus: [...IMPACT_FOCUS],
      }).success,
    ).toBe(true);
  });

  // F. Missing or malformed data

  it.each([
    "sectors",
    "fundingMin",
    "fundingMax",
    "maxRisk",
    "impactFocus",
  ])("rejects missing required field: %s", (field) => {
    const input: Record<string, unknown> = {
      ...validPreferences,
    };

    delete input[field];

    expect(
      preferencesSchema.safeParse(input).success,
    ).toBe(false);
  });

  it("rejects an empty object", () => {
    expect(
      preferencesSchema.safeParse({}).success,
    ).toBe(false);
  });

  it("rejects null input", () => {
    expect(
      preferencesSchema.safeParse(null).success,
    ).toBe(false);
  });
});
