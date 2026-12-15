
import type { Forecasts, VentureInput } from "./types";

const POINTS_PER_CHECK = 20;

type ImpactInput = Pick<
  VentureInput,
  | "householdIncome"
  | "jobs"
  | "womenLed"
  | "underserved"
  | "benefit"
  | "sdgs"
>;

/** Five social impact checks worth 20 points each. */
export function impactScore(
  venture: ImpactInput,
  forecasts: Pick<Forecasts, "normal">,
) {
  const monthlyProfit =
    forecasts.normal.revenue[0] - forecasts.normal.costs[0];

  const checks = [
    {
      label: "Household income improvement",
      passed: monthlyProfit >= venture.householdIncome * 0.2,
      tip: "Aim for monthly profit of at least 20% of current household income.",
    },
    {
      label: "Job creation",
      passed: venture.jobs >= 1,
      tip: "Consider whether the business could create employment for others.",
    },
    {
      label: "Women-led or underserved founder",
      passed: venture.womenLed || venture.underserved,
      tip: "You may optionally indicate whether the business is women-led or underserved.",
    },
    {
      label: "Community or environmental benefit",
      passed: venture.benefit.trim() !== "",
      tip: "Describe how the business benefits the community or environment.",
    },
    {
      label: "UN Sustainable Development Goals",
      passed: venture.sdgs.length > 0,
      tip: "Identify any UN Sustainable Development Goals supported by the business.",
    },
  ];

  return {
    score: checks.filter((check) => check.passed).length * POINTS_PER_CHECK,
    checks,
  };
}
