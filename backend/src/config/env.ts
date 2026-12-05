import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().min(1),
  BASE_FARE_PAISE_PER_KM: z.coerce.number().int().min(1).default(100),
  GST_PERCENT: z.coerce.number().min(0).max(28).default(5),
});

export const env = schema.parse(process.env);
