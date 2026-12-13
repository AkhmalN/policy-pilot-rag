import fp from "fastify-plugin";
import type { FastifyInstance } from "fastify";
import type Redis from "ioredis";
import { fastifyRedisClient } from "../config/redis";

export default fp(
  async (app: FastifyInstance) => {
    app.decorate("redis", fastifyRedisClient);
    app.addHook("onClose", async () => {
      fastifyRedisClient.disconnect();
    });
  },
  { name: "redis" },
);

declare module "fastify" {
  interface FastifyInstance {
    redis: Redis;
  }
}
