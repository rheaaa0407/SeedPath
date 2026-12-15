
import { describe, expect, it } from "vitest";
import {
  filterVentures,
  DEFAULT_FILTERS,
  type DashboardFilters,
} from "./dashboard";
import type { DashboardVenture } from "./investors";

const ventures: DashboardVenture[] = [
  {
    id: "baker",
    name: "Celebration Cakes",
    sector: "Food and drink",
    description: "Home bakery",
    funding: 300_000,
    fundingScore: 100,
    impactScore: 100,
    matchScore: 100,
    riskLevel: "low",
    matchReasons: [],
    status: "shortlisted",
  },
  {
    id: "tailor",
    name: "Community Tailoring",
    sector: "Tailoring",
    description: "Clothing repairs",
    funding: 450_000,
    fundingScore: 80,
    impactScore: 80,
    matchScore: 70,
    riskLevel: "low",
    matchReasons: [],
    status: "reviewing",
  },
  {
    id: "repair",
    name: "Phone Repair Hub",
    sector: "Repairs",
    description: "Phone repair services",
    funding: 600_000,
    fundingScore: 60,
    impactScore: 40,
    matchScore: 40,
    riskLevel: "medium",
    matchReasons: [],
    status: null,
  },
  {
    id: "weak",
    name: "Weak Venture",
    sector: "Retail",
    description: "Test venture with weak scores",
    funding: 800_000,
    fundingScore: 0,
    impactScore: 0,
    matchScore: 0,
    riskLevel: "high",
    matchReasons: [],
    status: "declined",
  },
];

// Apply filters and return the matching venture IDs.
const filter = (changes: Partial<DashboardFilters> = {}) =>
  filterVentures(ventures, {
    ...DEFAULT_FILTERS,
    ...changes,
  }).map((venture) => venture.id);

describe("filterVentures", () => {
  // A. Default behaviour

  it("returns all ventures with default filters", () => {
    expect(filter()).toEqual([
      "baker",
      "tailor",
      "repair",
      "weak",
    ]);
  });

  it("returns an empty array when there are no ventures", () => {
    expect(
      filterVentures([], DEFAULT_FILTERS),
    ).toEqual([]);
  });

  // B. Sector filtering

  it("filters by a selected sector", () => {
    expect(
      filter({ sector: "Food and drink" }),
    ).toEqual(["baker"]);
  });

  it("returns no results for an unmatched sector", () => {
    expect(
      filter({ sector: "Unknown sector" }),
    ).toEqual([]);
  });

  // C. Funding filtering

  it("filters by minimum funding", () => {
    expect(
      filter({ fundingMin: 450_000 }),
    ).toEqual(["tailor", "repair", "weak"]);
  });

  it("filters by maximum funding", () => {
    expect(
      filter({ fundingMax: 450_000 }),
    ).toEqual(["baker", "tailor"]);
  });

  it("filters by both funding boundaries", () => {
    expect(
      filter({
        fundingMin: 400_000,
        fundingMax: 650_000,
      }),
    ).toEqual(["tailor", "repair"]);
  });

  it("includes funding exactly at the minimum", () => {
    expect(
      filter({ fundingMin: 800_000 }),
    ).toEqual(["weak"]);
  });

  it("includes funding exactly at the maximum", () => {
    expect(
      filter({ fundingMax: 300_000 }),
    ).toEqual(["baker"]);
  });

  it("excludes funding one cent below the minimum", () => {
    expect(
      filter({ fundingMin: 300_001 }),
    ).toEqual(["tailor", "repair", "weak"]);
  });

  it("excludes funding one cent above the maximum", () => {
    expect(
      filter({ fundingMax: 299_999 }),
    ).toEqual([]);
  });

  it("supports an exact funding amount", () => {
    expect(
      filter({
        fundingMin: 450_000,
        fundingMax: 450_000,
      }),
    ).toEqual(["tailor"]);
  });

  it("returns no results for a reversed funding range", () => {
    expect(
      filter({
        fundingMin: 600_000,
        fundingMax: 300_000,
      }),
    ).toEqual([]);
  });

  it("treats zero minimum funding as valid", () => {
    expect(
      filter({ fundingMin: 0 }),
    ).toHaveLength(4);
  });

  it("treats zero maximum funding as an active filter", () => {
    expect(
      filter({ fundingMax: 0 }),
    ).toEqual([]);
  });

  // D. Score filtering

  it("filters by minimum funding score", () => {
    expect(
      filter({ minFundingScore: 80 }),
    ).toEqual(["baker", "tailor"]);
  });

  it("filters by minimum impact score", () => {
    expect(
      filter({ minImpactScore: 80 }),
    ).toEqual(["baker", "tailor"]);
  });

  it("filters by minimum match score", () => {
    expect(
      filter({ minMatchScore: 70 }),
    ).toEqual(["baker", "tailor"]);
  });

  it("includes zero scores with default filters", () => {
    expect(filter()).toContain("weak");
  });

  it("excludes zero scores when the threshold is positive", () => {
    expect(
      filter({ minMatchScore: 1 }),
    ).not.toContain("weak");
  });

  it.each([
    "minFundingScore",
    "minImpactScore",
    "minMatchScore",
  ] as const)(
    "supports a perfect score threshold for %s",
    (key) => {
      expect(
        filter({ [key]: 100 }),
      ).toEqual(["baker"]);
    },
  );

  // E. Combined filters

  it("combines sector and funding filters", () => {
    expect(
      filter({
        sector: "Tailoring",
        fundingMax: 500_000,
      }),
    ).toEqual(["tailor"]);
  });

  it("combines funding and score filters", () => {
    expect(
      filter({
        fundingMin: 400_000,
        minMatchScore: 60,
      }),
    ).toEqual(["tailor"]);
  });

  it("combines all three score filters", () => {
    expect(
      filter({
        minFundingScore: 60,
        minImpactScore: 70,
        minMatchScore: 80,
      }),
    ).toEqual(["baker"]);
  });

  it("requires every active filter to pass", () => {
    expect(
      filter({
        sector: "Food and drink",
        fundingMin: 400_000,
      }),
    ).toEqual([]);
  });

  it("combines every supported filter", () => {
    expect(
      filter({
        sector: "Tailoring",
        fundingMin: 400_000,
        fundingMax: 500_000,
        minFundingScore: 80,
        minImpactScore: 80,
        minMatchScore: 70,
      }),
    ).toEqual(["tailor"]);
  });

  // F. Data integrity

  it("does not modify the original ventures", () => {
    const original = structuredClone(ventures);

    filter({
      sector: "Food and drink",
      minMatchScore: 90,
    });

    expect(ventures).toEqual(original);
  });

  it("does not modify the supplied filters", () => {
    const filters: DashboardFilters = {
      ...DEFAULT_FILTERS,
      minMatchScore: 70,
    };

    const original = { ...filters };

    filterVentures(ventures, filters);

    expect(filters).toEqual(original);
  });

  it("preserves the original ordering of matching ventures", () => {
    const reversed = [...ventures].reverse();

    const result = filterVentures(reversed, {
      ...DEFAULT_FILTERS,
      minMatchScore: 70,
    });

    expect(
      result.map((venture) => venture.id),
    ).toEqual(["tailor", "baker"]);
  });

  it("returns a new array rather than the original array", () => {
    expect(
      filterVentures(ventures, DEFAULT_FILTERS),
    ).not.toBe(ventures);
  });

  it("preserves venture details and shortlist status", () => {
    const result = filterVentures(ventures, {
      ...DEFAULT_FILTERS,
      sector: "Food and drink",
    });

    expect(result[0]).toEqual(ventures[0]);
    expect(result[0].status).toBe("shortlisted");
  });
});
