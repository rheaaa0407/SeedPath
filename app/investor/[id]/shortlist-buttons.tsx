
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { MatchStatus } from "@/lib/investors";

type Props = {
  ventureId: string;
  initialStatus: MatchStatus | null;
};

const STATUSES: {
  value: MatchStatus;
  label: string;
  description: string;
}[] = [
  {
    value: "reviewing",
    label: "Reviewing",
    description: "Keep this venture under consideration.",
  },
  {
    value: "shortlisted",
    label: "Shortlisted",
    description: "Mark this venture as a potential investment.",
  },
  {
    value: "declined",
    label: "Declined",
    description: "Mark this venture as unsuitable for now.",
  },
];

export default function ShortlistButtons({
  ventureId,
  initialStatus,
}: Props) {
  const router = useRouter();

  const [status, setStatus] =
    useState<MatchStatus | null>(initialStatus);

  const [saving, setSaving] =
    useState<MatchStatus | null>(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function updateStatus(nextStatus: MatchStatus) {
    if (saving || nextStatus === status) return;

    setSaving(nextStatus);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/matches", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ventureId,
          status: nextStatus,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error ?? "Could not save your decision.",
        );
      }

      setStatus(nextStatus);
      setMessage("Your decision has been saved.");

      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not save your decision. Please try again.",
      );
    } finally {
      setSaving(null);
    }
  }

  return (
    <section className="mt-8 border-t border-line pt-6">
      <h3 className="text-lg font-bold">
        Investment decision
      </h3>

      <p className="mt-2 text-sm text-muted">
        Record your interest in this business.
        You can change your decision at any time.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {STATUSES.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={status === option.value}
            disabled={saving !== null}
            onClick={() => updateStatus(option.value)}
            className={`rounded-lg border p-4 text-left transition disabled:opacity-60 ${
              status === option.value
                ? "border-leaf bg-green-50"
                : "border-line bg-white hover:bg-ground"
            }`}
          >
            <span className="block font-bold">
              {saving === option.value
                ? "Saving..."
                : option.label}

              {status === option.value && " ✓"}
            </span>

            <span className="mt-1 block text-sm text-muted">
              {option.description}
            </span>
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-muted">
        Current status:{" "}
        <strong className="capitalize">
          {status ?? "Not yet reviewed"}
        </strong>
      </p>

      {message && (
        <p
          role="status"
          className="mt-3 text-sm font-medium text-leaf"
        >
          {message}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-error"
        >
          {error}
        </p>
      )}
    </section>
  );
}
