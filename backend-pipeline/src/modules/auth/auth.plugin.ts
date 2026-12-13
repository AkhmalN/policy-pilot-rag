import type { FastifyInstance, FastifyRequest } from "fastify";
import { UnauthorizedError } from "../../common";

export function registerAuthDecorator(app: FastifyInstance) {
  app.decorate("authenticate", async (req: FastifyRequest) => {
    try {
      await req.jwtVerify();
    } catch {
      throw new UnauthorizedError("Invalid or expired token");
    }
  });
}

declare module "fastify" {
  interface FastifyInstance {
    authenticate: (req: FastifyRequest) => Promise<void>;
  }
}
