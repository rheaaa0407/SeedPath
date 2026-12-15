"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMoney } from "@/lib/money";
import type { Forecasts } from "@/lib/types";

const SERIES = [
  { key: "best", name: "Best case (sales +20%)", color: "var(--color-best)" },
  { key: "normal", name: "Normal sales", color: "var(--color-normal)" },
  { key: "worst", name: "Worst case (sales -30%)", color: "var(--color-worst)" },
] as const;

/** Every label on the axis uses the same style: $9,000, or $9K once the axis reaches $10,000. */
const axisMoney = (compact: boolean) => (cents: number) =>
  (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : 0,
  });

const monthName = (month: number) => (month === 0 ? "Start" : `Month ${month}`);

export function ForecastChart({
  forecasts,
  startingCash,
}: {
  forecasts: Forecasts;
  startingCash: number;
}) {
  const rows = [
    { month: 0, best: startingCash, normal: startingCash, worst: startingCash },
    ...forecasts.normal.cash.map((_, index) => ({
      month: index + 1,
      best: forecasts.best.cash[index],
      normal: forecasts.normal.cash[index],
      worst: forecasts.worst.cash[index],
    })),
  ];

  const largest = Math.max(
    ...rows.flatMap((row) => SERIES.map(({ key }) => Math.abs(row[key]))),
  );

  return (
    <figure className="mt-9">
      <figcaption>
        <h3 className="text-lg font-bold">Cash left after each repayment</h3>
        <p className="text-sm text-muted">
          If a line drops below $0, the business can&apos;t make its repayments.
        </p>
      </figcaption>
      <div className="mt-4 h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rows} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="#e3e9e6" />
            <XAxis
              dataKey="month"
              tickFormatter={(month: number) => (month === 0 ? "Start" : String(month))}
              tickLine={false}
              axisLine={{ stroke: "#cfd8d3" }}
              tick={{ fill: "#52607a", fontSize: 13 }}
            />
            <YAxis
              tickFormatter={axisMoney(largest >= 900_000)}
              tickLine={false}
              axisLine={false}
              width={64}
              tick={{ fill: "#52607a", fontSize: 13 }}
            />
            <ReferenceLine y={0} stroke="#52607a" strokeWidth={1.5} strokeDasharray="6 4" />
            <Tooltip
              cursor={{ stroke: "#52607a", strokeWidth: 1 }}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <div className="rounded-md border border-line bg-white px-3 py-2 text-sm shadow-md">
                    <p className="mb-1 text-muted">{monthName(Number(label))}</p>
                    {SERIES.map(({ key, name, color }) => (
                      <p key={key} className="flex items-center gap-2">
                        <span className="h-0.5 w-4" style={{ background: color }} />
                        <span className="font-semibold tabular-nums">
                          {formatMoney(payload[0].payload[key])}
                        </span>
                        <span className="text-muted">{name}</span>
                      </p>
                    ))}
                  </div>
                ) : null
              }
            />
            <Legend
              itemSorter={null}
              iconType="plainline"
              formatter={(name: string) => <span className="text-sm text-ink">{name}</span>}
            />
            {SERIES.map(({ key, name, color }) => (
              <Line
                key={key}
                dataKey={key}
                name={name}
                type="linear"
                stroke={color}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                dot={false}
                activeDot={{ r: 5, stroke: "white", strokeWidth: 2 }}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer font-semibold text-leaf">
          See the numbers as a table
        </summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-md text-right text-sm tabular-nums">
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="py-2 text-left">
                  End of
                </th>
                {SERIES.map(({ key, name }) => (
                  <th key={key} scope="col" className="py-2 pl-4">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.month} className="border-b border-line">
                  <th scope="row" className="py-1.5 text-left font-normal">
                    {monthName(row.month)}
                  </th>
                  {SERIES.map(({ key }) => (
                    <td key={key} className="py-1.5 pl-4">
                      {formatMoney(row[key])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
