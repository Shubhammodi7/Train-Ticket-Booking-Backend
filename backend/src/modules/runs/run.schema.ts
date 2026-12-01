import { z } from "zod";

const dateStr = z.iso.date("Use a real date as YYYY-MM-DD");

export const generateRunSchema = z.object({
  fromDate: dateStr.optional(),
  days: z.number().int().min(1).max(90).optional(),
});

export const listRunsSchema = z.object({
  from: dateStr.optional(),
  to: dateStr.optional(),
});

export const runDateParamSchema = z.object({ date: dateStr });

export const updateRunStatusSchema = z.object({
  status: z.enum(["SCHEDULED", "CANCELLED"]),
});
