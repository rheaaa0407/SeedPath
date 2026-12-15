
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SECTORS, IMPACT_FOCUS } from "@/lib/constants";
import { dollarsToCents } from "@/lib/money";
import { preferencesSchema } from "@/lib/preferences";
import type { Preferences, RiskLevel } from "@/lib/types";

type Props = {
  initialPreferences: Preferences | null;
};

export default function PreferencesForm({
  initialPreferences,
}: Props) {
  const router = useRouter();

  const [sectors, setSectors] = useState<string[]>(
    initialPreferences?.sectors ?? [],
  );

  const [fundingMin, setFundingMin] = useState(
    String((initialPreferences?.fundingMin ?? 0) / 100),
  );

  const [fundingMax, setFundingMax] = useState(
    String((initialPreferences?.fundingMax ?? 500_000) / 100),
  );

  const [maxRisk, setMaxRisk] = useState<RiskLevel>(
    initialPreferences?.maxRisk ?? "medium",
  );

  const [impactFocus, setImpactFocus] = useState<string[]>(
    initialPreferences?.impactFocus ?? [],
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function toggleSector(sector: string) {
    setSectors((current) =>
      current.includes(sector)
        ? current.filter((item) => item !== sector)
        : [...current, sector],
    );
  }

  function toggleImpact(focus: string) {
    setImpactFocus((current) =>
      current.includes(focus)
        ? current.filter((item) => item !== focus)
        : [...current, focus],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    setError("");

    const min = dollarsToCents(fundingMin);
    const max = dollarsToCents(fundingMax);

    if (min === null || max === null) {
      setError("Please enter valid funding amounts.");
      return;
    }

    const parsed = preferencesSchema.safeParse({
      sectors,
      fundingMin: min,
      fundingMax: max,
      maxRisk,
      impactFocus,
    });

    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ??
          "Please check your preferences.",
      );
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/preferences", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(parsed.data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error ?? "Could not save preferences.",
        );
      }

      router.push("/investor");
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 space-y-6"
    >
      {/* Preferred sectors */}
      <fieldset className="rounded-xl border border-line bg-white p-6">
        <legend className="px-2 text-lg font-bold">
          Preferred sectors
        </legend>

        <p className="mb-4 text-sm text-muted">
          Select the industries you are interested in funding.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          {SECTORS.map((sector) => (
            <label
              key={sector}
              className="flex cursor-pointer items-center gap-3 rounded-lg border border-line p-3 hover:bg-ground"
            >
              <input
                type="checkbox"
                checked={sectors.includes(sector)}
                onChange={() => toggleSector(sector)}
                className="h-4 w-4 accent-leaf"
              />
              {sector}
            </label>
          ))}
        </div>
      </fieldset>

      {/* Funding range */}
      <fieldset className="rounded-xl border border-line bg-white p-6">
        <legend className="px-2 text-lg font-bold">
          Funding range
        </legend>

        <p className="mb-4 text-sm text-muted">
          Enter the minimum and maximum amount you are
          willing to provide in dollars.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2">
            <span className="font-semibold">
              Minimum funding ($)
            </span>

            <input
              className="field"
              type="number"
              min="0"
              step="0.01"
              required
              value={fundingMin}
              onChange={(event) =>
                setFundingMin(event.target.value)
              }
            />
          </label>

          <label className="space-y-2">
            <span className="font-semibold">
              Maximum funding ($)
            </span>

            <input
              className="field"
              type="number"
              min="0"
              step="0.01"
              required
              value={fundingMax}
              onChange={(event) =>
                setFundingMax(event.target.value)
              }
            />
          </label>
        </div>
      </fieldset>

      {/* Risk tolerance */}
      <fieldset className="rounded-xl border border-line bg-white p-6">
        <legend className="px-2 text-lg font-bold">
          Maximum acceptable risk
        </legend>

        <p className="mb-4 text-sm text-muted">
          Choose the highest risk level you are comfortable
          accepting.
        </p>

        <div className="grid gap-3 sm:grid-cols-3">
          {(["low", "medium", "high"] as const).map((risk) => (
            <label
              key={risk}
              className="flex cursor-pointer items-center gap-3 rounded-lg border border-line p-3 capitalize hover:bg-ground"
            >
              <input
                type="radio"
                name="maxRisk"
                value={risk}
                checked={maxRisk === risk}
                onChange={() => setMaxRisk(risk)}
                className="h-4 w-4 accent-leaf"
              />
              {risk}
            </label>
          ))}
        </div>
      </fieldset>

      {/* Social impact */}
      <fieldset className="rounded-xl border border-line bg-white p-6">
        <legend className="px-2 text-lg font-bold">
          Social impact focus
        </legend>

        <p className="mb-4 text-sm text-muted">
          Select the social benefits that matter to you.
        </p>

        <div className="grid gap-3">
          {IMPACT_FOCUS.map((focus) => (
            <label
              key={focus}
              className="flex cursor-pointer items-center gap-3 rounded-lg border border-line p-3 hover:bg-ground"
            >
              <input
                type="checkbox"
                checked={impactFocus.includes(focus)}
                onChange={() => toggleImpact(focus)}
                className="h-4 w-4 accent-leaf"
              />
              {focus}
            </label>
          ))}
        </div>
      </fieldset>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-error bg-red-50 p-4 text-sm text-error"
        >
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          className="button"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save preferences"}
        </button>

        <Link href="/investor" className="button button-quiet">
          Cancel
        </Link>
      </div>
    </form>
  );
}
