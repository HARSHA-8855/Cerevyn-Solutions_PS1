"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const zod_1 = require("zod");
dotenv_1.default.config();
const optionalUrl = zod_1.z.preprocess((value) => (typeof value === "string" && value.trim() === "" ? undefined : value), zod_1.z.string().url().optional());
const optionalString = zod_1.z.preprocess((value) => (typeof value === "string" && value.trim() === "" ? undefined : value), zod_1.z.string().min(1).optional());
const envSchema = zod_1.z.object({
    PORT: zod_1.z.coerce.number().int().positive().default(4000),
    DATABASE_URL: zod_1.z.string().min(1),
    SENDGRID_API_KEY: optionalString,
    SENDGRID_FROM_EMAIL: zod_1.z.preprocess((value) => (typeof value === "string" && value.trim() === "" ? undefined : value), zod_1.z.string().email().optional()),
    SMS_API_URL: optionalUrl,
    SMS_API_KEY: optionalString,
    REDIS_URL: optionalUrl,
    WORKFLOW_QUEUE_ENABLED: zod_1.z
        .string()
        .transform((value) => value === "true")
        .optional(),
    JWT_SECRET: zod_1.z.string().min(16).default("change-this-jwt-secret-in-production"),
    JWT_EXPIRES_IN: zod_1.z.string().default("8h"),
    JWT_REFRESH_SECRET: zod_1.z.string().min(16).default("change-this-refresh-secret-in-production"),
    JWT_REFRESH_EXPIRES_IN: zod_1.z.string().default("7d"),
    ADMIN_EMAIL: zod_1.z.string().email().default("admin@example.com"),
    ADMIN_PASSWORD: zod_1.z.string().min(8).default("ChangeMe123!"),
    OPERATOR_EMAIL: zod_1.z.string().email().default("operator@example.com"),
    OPERATOR_PASSWORD: zod_1.z.string().min(8).default("ChangeMe123!"),
    VIEWER_EMAIL: zod_1.z.string().email().default("viewer@example.com"),
    VIEWER_PASSWORD: zod_1.z.string().min(8).default("ChangeMe123!"),
    CORS_ORIGIN: zod_1.z.string().optional(),
});
exports.env = envSchema.parse(process.env);
