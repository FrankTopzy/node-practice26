import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().int().positive().default(5000),

  DATABASE_URL: z.string().url(),

  CLIENT_URL: z.string().url(),

  JWT_SECRET: z.string().min(32),

  CSRF_SECRET: z.string().min(32),
});

export const env = envSchema.parse(process.env);