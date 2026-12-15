
import type { Plan, VentureInput } from "./types";
import baker from "../examples/baker.json";
import { SAMPLE_VENTURES } from "../examples/ventures";

const samples = [
  {
    venture: baker.venture,
    plan: baker.plan,
  },
  ...SAMPLE_VENTURES,
];

function normalize(text: string): string {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}

/** Find a saved plan written for the same sample venture. */
export function getBackupPlan(
  venture: VentureInput,
): Plan | null {
  const sample = samples.find(({ venture: original }) =>
    original.sector === venture.sector &&
    normalize(original.name) === normalize(venture.name) &&
    normalize(original.description) === normalize(venture.description) &&
    normalize(original.customers) === normalize(venture.customers) &&
    normalize(original.demandProof) === normalize(venture.demandProof) &&
    normalize(original.benefit) === normalize(venture.benefit),
  );

  if (!sample) return null;

  return {
    targetCustomer: sample.plan.targetCustomer,
    risks: [...sample.plan.risks],
    nextSteps: [...sample.plan.nextSteps],
  };
}
