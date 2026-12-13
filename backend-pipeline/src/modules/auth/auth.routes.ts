import type { FastifyInstance } from "fastify";
import {
  loginSchema,
  registerSchema,
  loginResponseSchema,
} from "./auth.schema";
import { authService } from "./auth.service";

export default async function authRoutes(app: FastifyInstance) {
  app.post(
    "/register",
    {
      schema: {
        body: registerSchema,
        response: { 201: loginResponseSchema },
      },
    },
    async (req, reply) => {
      const result = await authService.register(
        req.body as { name: string; email: string; password: string },
        app,
      );
      return reply.code(201).send({ success: true, data: result });
    },
  );

  app.post(
    "/login",
    {
      schema: {
        body: loginSchema,
        response: { 200: loginResponseSchema },
      },
    },
    async (req, reply) => {
      const result = await authService.login(
        req.body as { email: string; password: string },
        app,
      );
      return reply.send({ success: true, data: result });
    },
  );

  app.get(
    "/me",
    {
      onRequest: [app.authenticate],
    },
    async (req) => {
      return { success: true, data: req.user };
    },
  );
}
