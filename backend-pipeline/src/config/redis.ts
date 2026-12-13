import Redis from "ioredis";

const baseRedisConfig = {
  host: process.env.REDIS_HOST || "127.0.0.1",
  port: Number(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
};

export const nonBlockingRedisOptions = {
  ...baseRedisConfig,
  maxRetriesPerRequest: 3,
  enableOfflineQueue: false,
};

export const blockingRedisOptions = {
  ...baseRedisConfig,
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
};

export const fastifyRedisClient = new Redis(nonBlockingRedisOptions);
