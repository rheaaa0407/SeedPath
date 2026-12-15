import type {
  Forecast,
  Forecasts,
  FundingScore,
  Plan,
  RiskLevel,
  VentureInput,
} from "./types";

const POINTS_PER_CHECK = 20;

/** Five checks worth 20 points each. Every missed check comes with a tip. */
export function fundingScore(
  venture: Pick<
    VentureInput,
    "startupCost" | "unitCost" | "monthlyCosts" | "demandProof"
  >,
  forecasts: Pick<Forecasts, "normal" | "worst">,
  plan: Plan | null,
): FundingScore {
  const checks = [
    {
      label: "Costs filled in",
      passed:
        venture.startupCost > 0 && venture.unitCost + venture.monthlyCosts > 0,
      tip: "Add your startup cost and your running costs. Investors doubt a plan that costs nothing to run.",
    },
    {
      label: "Breaks even within 12 months",
      passed: forecasts.normal.breakevenMonth !== null,
      tip: "At normal sales you don't earn back the startup cost within a year. Try a higher price, lower costs or a smaller launch.",
    },
    {
      label: "Proof of demand",
      passed: venture.demandProof.trim() !== "",
      tip: "Show that people want this: past orders, a waiting list, a survey or messages from customers.",
    },
    {
      label: "Can repay if sales are slow",
      passed: forecasts.worst.canRepay,
      tip: "If sales are 30% lower, cash runs out before the year ends. Ask for a longer repayment period or cut monthly costs.",
    },
    {
      label: "Plan complete",
      passed:
        plan !== null &&
        plan.targetCustomer.trim() !== "" &&
        plan.risks.length > 0 &&
        plan.nextSteps.length > 0,
      tip: "The written plan is missing its target customer, risks or next steps. Submit the form again to write it.",
    },
  ];

  return {
    score: checks.filter((check) => check.passed).length * POINTS_PER_CHECK,
    checks,
  };
}

export function riskLevel(
  normal: Pick<Forecast, "canRepay">,
  worst: Pick<Forecast, "canRepay">,
): RiskLevel {
  if (worst.canRepay) return "low";
  if (normal.canRepay) return "medium";
  return "high";
}
