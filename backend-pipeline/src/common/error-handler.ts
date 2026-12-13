import type { FastifyInstance } from "fastify";
import { HttpError } from "./errors";

export function registerErrorHandler(app: FastifyInstance) {
  app.setErrorHandler((err, _req, reply) => {
    if (err instanceof HttpError) {
      return reply.code(err.statusCode).send({
        success: false,
        error: err.message,
      });
    }

    if (typeof err === "object" && err !== null && "validation" in err) {
      return reply.code(400).send({
        success: false,
        error: (err as unknown as Error).message,
      });
    }

    app.log.error(err);
    return reply.code(500).send({
      success: false,
      error: "Internal Server Error",
    });
  });
}
