
import type {
  VentureInput,
  Preferences,
  RiskLevel,
  Forecasts,
} from "./types";
import { impactScore } from "./impact";
import { formatMoney } from "./money";

const RISK_ORDER: Record<RiskLevel, number> = {
  low: 0,
  medium: 1,
  high: 2,
};

/** Compare a venture against an investor's preferences. */
export function matchScore(
  venture: VentureInput,
  forecasts: Forecasts,
  risk: RiskLevel,
  preferences: Preferences,
) {
  // 1. Sector matching (30 points)
  const sectorMatch =
    preferences.sectors.includes(venture.sector);

  // 2. Funding range (30 points)
  const fundingMatch =
    venture.funding >= preferences.fundingMin &&
    venture.funding <= preferences.fundingMax;

  // 3. Risk tolerance (20 points)
  const riskMatch =
    RISK_ORDER[risk] <= RISK_ORDER[preferences.maxRisk];
  const riskName = risk[0].toUpperCase() + risk.slice(1);

  // 4. Social impact focus (20 points)
  const impact = impactScore(venture, forecasts);

  const matchedFocus = impact.checks
    .filter(
      (check) =>
        check.passed &&
        preferences.impactFocus.includes(check.label),
    )
    .map((check) => check.label);

  const impactMatch = matchedFocus.length > 0;

  const checks = [
    {
      label: "Sector",
      passed: sectorMatch,
      points: sectorMatch ? 30 : 0,
      reason: sectorMatch
        ? `${venture.sector} is a preferred sector.`
        : `${venture.sector} is not a preferred sector.`,
    },
    {
      label: "Funding",
      passed: fundingMatch,
      points: fundingMatch ? 30 : 0,
      reason: fundingMatch
        ? `${formatMoney(venture.funding)} is within your funding range.`
        : `${formatMoney(venture.funding)} is outside your funding range.`,
    },
    {
      label: "Risk",
      passed: riskMatch,
      points: riskMatch ? 20 : 0,
      reason: riskMatch
        ? `${riskName} risk is within your risk tolerance.`
        : `${riskName} risk exceeds your ${preferences.maxRisk} risk limit.`,
    },
    {
      label: "Impact focus",
      passed: impactMatch,
      points: impactMatch ? 20 : 0,
      reason: impactMatch
        ? `Matches your impact focus: ${matchedFocus.join(", ")}.`
        : "No selected impact focus is satisfied.",
    },
  ];

  return {
    score: checks.reduce(
      (total, check) => total + check.points,
      0,
    ),
    reasons: checks.map((check) => check.reason),
    checks,
  };
}
