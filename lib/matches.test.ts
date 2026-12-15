
import { describe, expect, it } from "vitest";
import { matchSchema } from "./matches";

const validId = "550e8400-e29b-41d4-a716-446655440000";

const validRequest = {
  ventureId: validId,
  status: "reviewing",
};

describe("matchSchema", () => {
  // A. Valid statuses

  it.each([
    "reviewing",
    "shortlisted",
    "declined",
  ])("accepts status: %s", (status) => {
    const result = matchSchema.safeParse({
      ventureId: validId,
      status,
    });

    expect(result.success).toBe(true);
  });

  // B. Invalid statuses

  it("rejects an unsupported status", () => {
    expect(
      matchSchema.safeParse({
        ...validRequest,
        status: "approved",
      }).success,
    ).toBe(false);
  });

  it("rejects incorrect status capitalisation", () => {
    expect(
      matchSchema.safeParse({
        ...validRequest,
        status: "Shortlisted",
      }).success,
    ).toBe(false);
  });

  it("rejects an empty status", () => {
    expect(
      matchSchema.safeParse({
        ...validRequest,
        status: "",
      }).success,
    ).toBe(false);
  });

  // C. Invalid venture IDs

  it("rejects an invalid venture UUID", () => {
    expect(
      matchSchema.safeParse({
        ...validRequest,
        ventureId: "invalid-id",
      }).success,
    ).toBe(false);
  });

  it("rejects an empty venture ID", () => {
    expect(
      matchSchema.safeParse({
        ...validRequest,
        ventureId: "",
      }).success,
    ).toBe(false);
  });

  // D. Missing information

  it("rejects a missing venture ID", () => {
    expect(
      matchSchema.safeParse({
        status: "reviewing",
      }).success,
    ).toBe(false);
  });

  it("rejects a missing status", () => {
    expect(
      matchSchema.safeParse({
        ventureId: validId,
      }).success,
    ).toBe(false);
  });

  it("rejects null input", () => {
    expect(
      matchSchema.safeParse(null).success,
    ).toBe(false);
  });

  // E. Prevent unexpected client fields from being used

  it("strips client-supplied scores and investor IDs", () => {
    const result = matchSchema.parse({
      ...validRequest,
      score: 100,
      investorId: "another-investor",
      reasons: ["Fake matching reason"],
    });

    expect(result).toEqual(validRequest);
  });
});
