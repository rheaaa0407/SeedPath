import { describe, expect, it } from "vitest";
import { forecast, forecastAll } from "./forecast";

// The required test case from the project spec, in cents.
const baker = {
  startupCost: 200_000,
  price: 2_000,
  unitCost: 800,
  monthlySales: 100,
  monthlyCosts: 40_000,
  funding: 300_000,
  repaymentMonths: 12,
};

describe("forecast", () => {
  it("matches the required test case", () => {
    const { best, normal, worst } = forecastAll(baker);
    expect(best.breakevenMonth).toBe(2);
    expect(normal.breakevenMonth).toBe(3);
    expect(worst.breakevenMonth).toBe(5);
    expect(worst.canRepay).toBe(true);
  });

  it("calculates revenue, costs and cash month by month", () => {
    const normal = forecast(baker, 1);
    expect(normal.revenue).toEqual(Array(12).fill(200_000));
    expect(normal.costs).toEqual(Array(12).fill(120_000));
    // Starts at $1,000, then +$800 profit and -$250 repayment each month.
    expect(normal.cash[0]).toBe(155_000);
    expect(normal.cash[11]).toBe(760_000);
  });

  it("stops repayments once the funding is paid back", () => {
    const { cash } = forecast({ ...baker, repaymentMonths: 6 }, 1);
    expect(cash[5] - cash[4]).toBe(80_000 - 50_000);
    expect(cash[6] - cash[5]).toBe(80_000);
    expect(cash[11]).toBe(760_000);
  });

  it("repays the exact funding when it does not divide evenly", () => {
    const { cash } = forecast(
      { ...baker, funding: 100_000, startupCost: 0, repaymentMonths: 7 },
      1,
    );
    expect(cash[11]).toBe(80_000 * 12);
    expect(cash.every(Number.isInteger)).toBe(true);
  });

  it("returns null when the venture never breaks even", () => {
    const loss = forecast({ ...baker, price: 700 }, 1);
    expect(loss.breakevenMonth).toBeNull();
    expect(loss.canRepay).toBe(false);
  });

  it("cannot repay when the funding does not cover the startup cost", () => {
    expect(forecast({ ...baker, funding: 199_999 }, 1.2).canRepay).toBe(false);
  });
});
