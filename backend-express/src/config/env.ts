import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const optionalUrl = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().url().optional(),
);

const optionalString = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().min(1).optional(),
);

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1),
  SENDGRID_API_KEY: optionalString,
  SENDGRID_FROM_EMAIL: z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.string().email().optional(),
  ),
  SMS_API_URL: optionalUrl,
  SMS_API_KEY: optionalString,
  REDIS_URL: optionalUrl,
  WORKFLOW_QUEUE_ENABLED: z
    .string()
    .transform((value) => value === "true")
    .optional(),
  JWT_SECRET: z.string().min(16).default("change-this-jwt-secret-in-production"),
  JWT_EXPIRES_IN: z.string().default("8h"),
  JWT_REFRESH_SECRET: z.string().min(16).default("change-this-refresh-secret-in-production"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
  ADMIN_EMAIL: z.string().email().default("admin@example.com"),
  ADMIN_PASSWORD: z.string().min(8).default("ChangeMe123!"),
  OPERATOR_EMAIL: z.string().email().default("operator@example.com"),
  OPERATOR_PASSWORD: z.string().min(8).default("ChangeMe123!"),
  VIEWER_EMAIL: z.string().email().default("viewer@example.com"),
  VIEWER_PASSWORD: z.string().min(8).default("ChangeMe123!"),
  CORS_ORIGIN: z.string().optional(),
});

export const env = envSchema.parse(process.env);

