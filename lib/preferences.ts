
import { z } from "zod";
import { SECTORS, IMPACT_FOCUS } from "./constants";
import type { Preferences } from "./types";

const money = z
  .number("Enter a valid funding amount.")
  .int("Enter whole cents.")
  .min(0, "Funding cannot be negative.")
  .max(1_000_000_000, "Funding cannot exceed $10 million.");

export const preferencesSchema: z.ZodType<
  Preferences,
  unknown
> = z
  .object({
    sectors: z
      .array(z.enum(SECTORS))
      .transform((values) => [...new Set(values)]),

    fundingMin: money,

    fundingMax: money,

    maxRisk: z.enum(["low", "medium", "high"]),

    impactFocus: z
      .array(z.enum(IMPACT_FOCUS))
      .transform((values) => [...new Set(values)]),
  })
  .refine(
    (data) => data.fundingMin <= data.fundingMax,
    {
      message: "Minimum funding cannot exceed maximum funding.",
      path: ["fundingMax"],
    },
  );
