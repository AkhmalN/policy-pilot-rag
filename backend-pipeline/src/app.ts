import Fastify, {
  type FastifyInstance,
  type FastifyBaseLogger,
  LogController,
} from "fastify";
import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import helmet from "@fastify/helmet";
import sensible from "@fastify/sensible";
import jwt from "@fastify/jwt";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import multipart from "@fastify/multipart";
import userRoutes from "./modules/users/user.routes";
import documentRoutes from "./modules/documents/document.routes";
import authRoutes from "./modules/auth/auth.routes";
import { registerAuthDecorator } from "./modules/auth/auth.plugin";
import { registerErrorHandler } from "./common";
import config from "./config/env";
import logger from "./config/logger";
import { buildOpenApiSpec } from "./config/openapi";
import { prisma } from "./config/prisma";
import s3Plugin from "./plugins/s3.plugin";
import redisPlugin from "./plugins/redis.plugin";
import chatRoutes from "./modules/chats/chat.routes";
import dashboardRoutes from "./modules/dashboards/dashboard.routes";

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    loggerInstance: logger as unknown as FastifyBaseLogger,
    logController: new LogController({
      disableRequestLogging: true,
    }),
  });

  await app.register(helmet);

  await app.register(cors, {
    origin: config.cors.origin,
  });

  await app.register(rateLimit, {
    max: config.rateLimit.max,
    timeWindow: config.rateLimit.windowMs,
    errorResponseBuilder: (_req, context) => ({
      success: false,
      error: `Too many requests, retry in ${context.after}`,
    }),
  });

  await app.register(sensible);

  await app.register(jwt, {
    secret: config.jwt.secret,
    sign: { expiresIn: config.jwt.expiresIn },
  });

  await app.register(multipart, {
    limits: {
      fileSize: 10 * 1024 * 1024,
    },
  });

  if (config.swagger.enabled) {
    await app.register(swagger, {
      openapi: buildOpenApiSpec({
        title: "Fastify Boilerplate API",
        description: "Boilerplate Fastify + TypeScript (modular)",
        version: config.version,
        serverUrl: `http://localhost:${config.server.port}`,
      }),
    });
    await app.register(swaggerUi, {
      routePrefix: "/docs",
    });
  }

  registerErrorHandler(app);
  registerAuthDecorator(app);
  await app.register(s3Plugin);
  await app.register(redisPlugin);

  app.addHook("onResponse", async (req, reply) => {
    logger.info({
      event: "http.request",
      method: req.method,
      route: req.routeOptions?.url ?? req.url,
      statusCode: reply.statusCode,
      responseTimeMs: reply.elapsedTime,
      ip: req.ip,
      query: req.query,
    });
  });

  app.get("/api/health", async (_req, reply) => {
    try {
      return {
        status: "ok",
        version: config.version,
        env: config.nodeEnv,
      };
    } catch (err: any) {
      reply.statusCode = 503;
      return {
        status: "degraded",
        version: config.version,
        env: config.nodeEnv,
        message: err.message,
      };
    }
  });

  await app.register(authRoutes, { prefix: "/api/auth" });
  await app.register(userRoutes, { prefix: "/api/users" });
  await app.register(documentRoutes, { prefix: "/api/documents" });
  await app.register(chatRoutes, { prefix: "/api/chats" });
  await app.register(dashboardRoutes, { prefix: "/api/dashboard" });

  app.addHook("onClose", async () => {
    await prisma.$disconnect();
  });

  return app;
}
