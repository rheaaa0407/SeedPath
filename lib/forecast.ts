import type { Forecast, Forecasts, VentureInput } from "./types";

export const MONTHS = 12;
export const SALES_FACTORS = { best: 1.2, normal: 1, worst: 0.7 } as const;

type ForecastInput = Pick<
  VentureInput,
  | "startupCost"
  | "price"
  | "unitCost"
  | "monthlySales"
  | "monthlyCosts"
  | "funding"
  | "repaymentMonths"
>;

/** A 12-month forecast in whole cents. Repayments have no interest (demo simplification). */
export function forecast(venture: ForecastInput, salesFactor: number): Forecast {
  const monthlyRevenue = Math.round(
    venture.price * venture.monthlySales * salesFactor,
  );
  const monthlyCosts =
    Math.round(venture.unitCost * venture.monthlySales * salesFactor) +
    venture.monthlyCosts;

  // Rounding the running total keeps the repayments adding up to exactly the funding.
  const repaidBy = (month: number) =>
    Math.round(
      (venture.funding * Math.min(month, venture.repaymentMonths)) /
        venture.repaymentMonths,
    );

  const startingCash = venture.funding - venture.startupCost;
  const cash: number[] = [];
  let breakevenMonth: number | null = null;

  for (let month = 1; month <= MONTHS; month++) {
    const operatingProfit = (monthlyRevenue - monthlyCosts) * month;
    cash.push(startingCash + operatingProfit - repaidBy(month));
    if (breakevenMonth === null && operatingProfit >= venture.startupCost) {
      breakevenMonth = month;
    }
  }

  return {
    salesFactor,
    revenue: Array<number>(MONTHS).fill(monthlyRevenue),
    costs: Array<number>(MONTHS).fill(monthlyCosts),
    cash,
    breakevenMonth,
    canRepay: startingCash >= 0 && cash.every((balance) => balance >= 0),
  };
}

export function forecastAll(venture: ForecastInput): Forecasts {
  return {
    best: forecast(venture, SALES_FACTORS.best),
    normal: forecast(venture, SALES_FACTORS.normal),
    worst: forecast(venture, SALES_FACTORS.worst),
  };
}
