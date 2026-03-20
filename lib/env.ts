import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  OPENAI_API_KEY: z.string().optional().default(""),
  OPENAI_MODEL: z.string().optional().default("gpt-4.1-mini"),
  ADMIN_USERNAME: z.string().optional().default("admin"),
  ADMIN_PASSWORD: z.string().optional().default("change-me"),
  PUBLIC_APP_URL: z.string().url().optional().default("http://localhost:3000"),
  ENABLE_BASIC_ADMIN_AUTH: z
    .enum(["true", "false"])
    .optional()
    .default("true"),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().optional().default(60000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().optional().default(20),
});

export const env = envSchema.parse(process.env);
