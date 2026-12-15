import { z } from "zod";
import { SECTORS } from "./constants";
import type { VentureInput } from "./types";

const requiredText = (max: number) =>
  z
    .string("Fill this in.")
    .trim()
    .min(1, "Fill this in.")
    .max(max, `Keep this under ${max} characters.`);

const optionalText = z
  .string()
  .trim()
  .max(1000, "Keep this under 1000 characters.")
  .default("");

/** Up to $10 million, in whole cents. */
const money = z
  .number("Enter an amount, such as 250 or 12.50.")
  .int("Enter whole cents.")
  .min(0, "This can't be negative.")
  .max(1_000_000_000, "Enter an amount under $10 million.");

const count = (min: number, max: number) =>
  z
    .number("Enter a whole number.")
    .int("Enter a whole number.")
    .min(min, min === 0 ? "This can't be negative." : `Enter ${min} or more.`)
    .max(max, `Enter ${max.toLocaleString("en-US")} or less.`);

/** Checked in the browser for quick feedback, and again on the server before saving. */
export const ventureSchema: z.ZodType<VentureInput, unknown> = z.object({
  name: requiredText(80),
  sector: z.enum(SECTORS, "Choose a sector."),
  description: requiredText(1000),
  customers: requiredText(500),
  startupCost: money,
  price: money,
  unitCost: money,
  monthlySales: count(0, 1_000_000),
  monthlyCosts: money,
  funding: money,
  repaymentMonths: count(1, 120),
  demandProof: optionalText,
  householdIncome: money,
  jobs: count(0, 1000),
  womenLed: z.boolean().default(false),
  underserved: z.boolean().default(false),
  benefit: optionalText,
  sdgs: z
    .array(z.number().int().min(1).max(17))
    .default([])
    .transform((goals) => [...new Set(goals)].sort((a, b) => a - b)),
});

export type FieldErrors = Partial<Record<keyof VentureInput, string>>;

/** The first message for each field that failed. */
export function fieldErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as keyof VentureInput | undefined;
    if (field) errors[field] ??= issue.message;
  }
  return errors;
}
