import envSchema from "env-schema";
import { type Static, Type } from "@sinclair/typebox";

const NodeEnv = {
  development: "development",
  production: "production",
  test: "test",
} as const;

export const LogLevel = {
  debug: "debug",
  info: "info",
  warn: "warn",
  error: "error",
} as const;
export type LogLevel = (typeof LogLevel)[keyof typeof LogLevel];

const schema = Type.Object({
  LOG_LEVEL: Type.Enum(LogLevel, { default: "info" }),
  NODE_ENV: Type.Enum(NodeEnv, { default: "development" }),
  HOST: Type.String({ default: "0.0.0.0" }),
  PORT: Type.Number({ default: 3000 }),
  CORS_ORIGIN: Type.String({ default: "*" }),
  RATE_LIMIT_MAX: Type.Number({ default: 100 }),
  RATE_LIMIT_WINDOW_MS: Type.Number({ default: 60_000 }),
  JWT_SECRET: Type.String({ default: "super-secret-change-me-in-production" }),
  JWT_EXPIRES_IN: Type.String({ default: "1d" }),
  SWAGGER_ENABLED: Type.Boolean({ default: true }),
  DATABASE_URL: Type.String({
    default: "postgresql://postgres:postgres@localhost:5432/fastify_part",
  }),
  S3_ENDPOINT: Type.String({ default: "endpoint S3" }),
  S3_REGION: Type.String({ default: "region S3" }),
  S3_ACCESS_KEY_NAME: Type.String({ default: "key name S3" }),
  S3_ACCESS_KEY_ID: Type.String({ default: "key id S3" }),
  S3_SECRET_ACCESS_KEY: Type.String({ default: "secret access key S3" }),
  S3_BUCKET_NAME: Type.String({ default: "bucket name S3" }),
  REDIS_URL: Type.String({ default: "redis://localhost:6379" }),
  PYTHON_TIMEOUT_MS: Type.Number({ default: 120_000 }),
  OLLAMA_EMBEDDING_MODEL: Type.String({ default: "deepseek" }),
  OLLAMA_BASE_URL: Type.String({ default: "http://localhost:11434/v1" }),
  OLLAMA_LLM_MODEL: Type.String({ default: "qwen3:4b" }),
  LLM_BASE_URL: Type.String({ default: "https://api-sf1-cdn.deploy.com/api/v1" }),
  LLM_API_KEY: Type.String(),
  LLM_MODEL: Type.String({ default: "zai-org/glm-5.3-flash" }),
});

const env = envSchema<Static<typeof schema>>({
  dotenv: true,
  schema,
});

const config = {
  nodeEnv: env.NODE_ENV,
  isDevelopment: env.NODE_ENV === NodeEnv.development,
  isProduction: env.NODE_ENV === NodeEnv.production,
  isTest: env.NODE_ENV === NodeEnv.test,
  version: process.env.npm_package_version ?? "0.0.0",
  log: {
    level: env.LOG_LEVEL,
  },
  server: {
    host: env.HOST,
    port: env.PORT,
  },
  cors: {
    origin: env.CORS_ORIGIN.split(",").map((o) => o.trim()),
  },
  rateLimit: {
    max: env.RATE_LIMIT_MAX,
    windowMs: env.RATE_LIMIT_WINDOW_MS,
  },
  jwt: {
    secret: env.JWT_SECRET,
    expiresIn: env.JWT_EXPIRES_IN,
  },
  swagger: {
    enabled: env.SWAGGER_ENABLED,
  },
  db: {
    url: env.DATABASE_URL,
  },
  S3: {
    region: env.S3_REGION,
    endpoint: env.S3_ENDPOINT,
    bucketName: env.S3_BUCKET_NAME,
    credentials: {
      keyName: env.S3_ACCESS_KEY_NAME,
      keyId: env.S3_ACCESS_KEY_ID,
      secretAccessKey: env.S3_SECRET_ACCESS_KEY,
    },
  },
  redisUrl: env.REDIS_URL,
  PYTHON_TIMEOUT_MS: env.PYTHON_TIMEOUT_MS,
  OLLAMA_EMBEDDING_MODEL: env.OLLAMA_EMBEDDING_MODEL,
  OLLAMA_BASE_URL: env.OLLAMA_BASE_URL,
  OLLAMA_LLM_MODEL: env.OLLAMA_LLM_MODEL,
  LLM: {
    baseURL: env.LLM_BASE_URL,
    apiKey: env.LLM_API_KEY,
    model: env.LLM_MODEL,
  },
};

export default config;
