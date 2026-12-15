import { z } from "zod";

export const matchSchema = z.object({
  ventureId: z.uuid(),
  status: z.enum([
    "reviewing",
    "shortlisted",
    "declined",
  ]),
});