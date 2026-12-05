import { z } from "zod";
import { classCodeSchema } from "../classes/class.schema";

const stationCode = z
  .string()
  .trim()
  .regex(/^[A-Za-z]{2,5}$/, "Station code must be 2 to 5 letters")
  .transform((v) => v.toUpperCase());

export const quoteSchema = z.object({
  train: z
    .string()
    .trim()
    .regex(/^\d{4,6}$/, "Train number must be 4 to 6 digits"),

  from: stationCode,
  to: stationCode,
  class: classCodeSchema,
});

export const setFareSchema = z.object({
  multiplierPct: z.number().int().min(50).max(1000),
  isActive: z.boolean().default(true),
});
