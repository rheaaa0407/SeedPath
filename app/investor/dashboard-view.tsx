
"use client";

import { useState } from "react";
import Link from "next/link";
import { SECTORS } from "@/lib/constants";
import { dollarsToCents, formatMoney } from "@/lib/money";
import {
  DEFAULT_FILTERS,
  filterVentures,
  type DashboardFilters,
} from "@/lib/dashboard";
import type { DashboardVenture } from "@/lib/investors";

type Props = {
  ventures: DashboardVenture[];
};

type SortBy = "matchScore" | "fundingScore" | "impactScore";

function ScoreDisplay({
  label,
  score,
}: {
  label: string;
  score: number;
}) {
  return (
    <div>
      <p className="text-xs font-medium text-muted">
        {label}
      </p>

      <p className="mt-1 text-2xl font-bold text-leaf">
        {score}
        <span className="text-xs font-normal text-muted">
          /100
        </span>
      </p>

      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-ground"
        role="progressbar"
        aria-label={label}
        aria-valuenow={score}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-leaf"
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

function VentureCard({
  venture,
}: {
  venture: DashboardVenture;
}) {
  const riskStyles = {
    low: "bg-green-100 text-green-800",
    medium: "bg-amber-100 text-amber-800",
    high: "bg-red-100 text-red-800",
  };

  const statusStyles = {
    reviewing: "bg-blue-100 text-blue-800",
    shortlisted: "bg-green-100 text-green-800",
    declined: "bg-gray-100 text-gray-700",
  };

  return (
    <article className="flex flex-col rounded-xl border border-line bg-white p-5 shadow-sm">
      <div className="flex flex-wrap gap-2">
        <span className="rounded-full bg-ground px-3 py-1 text-xs text-muted">
          {venture.sector}
        </span>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${riskStyles[venture.riskLevel]}`}
        >
          {venture.riskLevel} risk
        </span>

        {venture.status && (
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[venture.status]}`}
          >
            {venture.status}
          </span>
        )}
      </div>

      <h2 className="mt-4 text-xl font-bold">
        {venture.name}
      </h2>

      <p className="mt-2 line-clamp-3 text-sm text-muted">
        {venture.description}
      </p>

      <div className="my-5">
        <p className="text-sm text-muted">
          Funding requested
        </p>

        <p className="text-2xl font-bold">
          {formatMoney(venture.funding)}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3 border-t border-line pt-4">
        <ScoreDisplay
          label="Funding"
          score={venture.fundingScore}
        />

        <ScoreDisplay
          label="Impact"
          score={venture.impactScore}
        />

        <ScoreDisplay
          label="Match"
          score={venture.matchScore}
        />
      </div>

      <div className="mt-5 rounded-lg bg-ground p-3">
        <h3 className="text-sm font-bold">
          Match breakdown
        </h3>

        <ul className="mt-2 space-y-1 text-xs text-muted">
          {venture.matchReasons.map((reason, index) => (
            <li key={index}>• {reason}</li>
          ))}
        </ul>
      </div>

      <div className="mt-auto pt-5">
        <Link
          href={`/investor/${venture.id}`}
          className="button w-full"
        >
          View proposal
        </Link>
      </div>
    </article>
  );
}

export default function DashboardView({
  ventures,
}: Props) {
  const [filters, setFilters] =
    useState<DashboardFilters>({
      ...DEFAULT_FILTERS,
    });

  const [minFunding, setMinFunding] = useState("");
  const [maxFunding, setMaxFunding] = useState("");

  const [sortBy, setSortBy] =
    useState<SortBy>("matchScore");

  const fundingMin =
    minFunding.trim() === ""
      ? null
      : dollarsToCents(minFunding);

  const fundingMax =
    maxFunding.trim() === ""
      ? null
      : dollarsToCents(maxFunding);

  const invalidFunding =
    (minFunding.trim() !== "" && fundingMin === null) ||
    (maxFunding.trim() !== "" && fundingMax === null) ||
    (fundingMin !== null &&
      fundingMax !== null &&
      fundingMin > fundingMax);

  const filtered = invalidFunding
    ? []
    : filterVentures(ventures, {
        ...filters,
        fundingMin,
        fundingMax,
      }).sort(
        (a, b) =>
          b[sortBy] - a[sortBy] ||
          b.matchScore - a.matchScore ||
          a.name.localeCompare(b.name),
      );

  function resetFilters() {
    setFilters({ ...DEFAULT_FILTERS });
    setMinFunding("");
    setMaxFunding("");
    setSortBy("matchScore");
  }

  return (
    <div className="mt-8">
      <section className="rounded-xl border border-line bg-white p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">
            Filter ventures
          </h2>

          <button
            type="button"
            onClick={resetFilters}
            className="button button-quiet"
          >
            Reset filters
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="space-y-2">
            <span className="text-sm font-semibold">
              Sector
            </span>

            <select
              className="field"
              value={filters.sector}
              onChange={(event) =>
                setFilters({
                  ...filters,
                  sector: event.target.value,
                })
              }
            >
              <option value="all">All sectors</option>

              {SECTORS.map((sector) => (
                <option key={sector} value={sector}>
                  {sector}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2">
            <span className="text-sm font-semibold">
              Minimum funding ($)
            </span>

            <input
              className="field"
              type="number"
              min="0"
              step="0.01"
              placeholder="No minimum"
              value={minFunding}
              onChange={(event) =>
                setMinFunding(event.target.value)
              }
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-semibold">
              Maximum funding ($)
            </span>

            <input
              className="field"
              type="number"
              min="0"
              step="0.01"
              placeholder="No maximum"
              value={maxFunding}
              onChange={(event) =>
                setMaxFunding(event.target.value)
              }
            />
          </label>

          {(
            [
              ["minFundingScore", "Minimum funding score"],
              ["minImpactScore", "Minimum impact score"],
              ["minMatchScore", "Minimum match score"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="space-y-2">
              <span className="flex justify-between text-sm font-semibold">
                {label}

                <span>{filters[key]}/100</span>
              </span>

              <input
                className="w-full accent-leaf"
                type="range"
                min="0"
                max="100"
                step="10"
                value={filters[key]}
                onChange={(event) =>
                  setFilters({
                    ...filters,
                    [key]: Number(event.target.value),
                  })
                }
              />
            </label>
          ))}
        </div>

        {invalidFunding && (
          <p
            role="alert"
            className="mt-4 text-sm font-medium text-error"
          >
            Enter valid funding amounts and make sure
            the minimum does not exceed the maximum.
          </p>
        )}
      </section>

      <div className="my-6 flex flex-wrap items-center justify-between gap-4">
        <p
          aria-live="polite"
          className="text-sm text-muted"
        >
          Showing {filtered.length} of {ventures.length} ventures
        </p>

        <label className="flex items-center gap-2">
          <span className="whitespace-nowrap text-sm">
            Sort by
          </span>

          <select
            className="field"
            value={sortBy}
            onChange={(event) =>
              setSortBy(event.target.value as SortBy)
            }
          >
            <option value="matchScore">
              Highest match score
            </option>

            <option value="fundingScore">
              Highest funding score
            </option>

            <option value="impactScore">
              Highest impact score
            </option>
          </select>
        </label>
      </div>

      {filtered.length === 0 ? (
        <section className="rounded-xl border border-line bg-white p-10 text-center">
          <h2 className="text-xl font-bold">
            {ventures.length === 0
              ? "No ventures available yet"
              : "No matching ventures found"}
          </h2>

          <p className="mt-3 text-muted">
            {ventures.length === 0
              ? "Business proposals will appear here once founders submit them."
              : "Try adjusting your filters to discover more businesses."}
          </p>

          {ventures.length > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="button mt-5"
            >
              Clear filters
            </button>
          )}
        </section>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((venture) => (
            <VentureCard
              key={venture.id}
              venture={venture}
            />
          ))}
        </div>
      )}
    </div>
  );
}
