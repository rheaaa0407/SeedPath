
import type { DashboardVenture } from "./investors";

export type DashboardFilters = {
  sector: string;
  fundingMin: number | null;
  fundingMax: number | null;
  minFundingScore: number;
  minImpactScore: number;
  minMatchScore: number;
};

export const DEFAULT_FILTERS: DashboardFilters = {
  sector: "all",
  fundingMin: null,
  fundingMax: null,
  minFundingScore: 0,
  minImpactScore: 0,
  minMatchScore: 0,
};

/** Return ventures satisfying every active filter. */
export function filterVentures(
  ventures: DashboardVenture[],
  filters: DashboardFilters,
): DashboardVenture[] {
  return ventures.filter((venture) => {
    const sectorMatches =
      filters.sector === "all" ||
      venture.sector === filters.sector;

    const fundingMinMatches =
      filters.fundingMin === null ||
      venture.funding >= filters.fundingMin;

    const fundingMaxMatches =
      filters.fundingMax === null ||
      venture.funding <= filters.fundingMax;

    return (
      sectorMatches &&
      fundingMinMatches &&
      fundingMaxMatches &&
      venture.fundingScore >= filters.minFundingScore &&
      venture.impactScore >= filters.minImpactScore &&
      venture.matchScore >= filters.minMatchScore
    );
  });
}
