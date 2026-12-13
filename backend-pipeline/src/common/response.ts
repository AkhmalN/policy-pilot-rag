import type { FastifyReply } from "fastify";

export function ok<T>(
  reply: FastifyReply,
  data: T,
  code = 200,
  message?: string,
) {
  return reply
    .code(code)
    .send({ message: message ?? "success", success: true, data });
}

export function created<T>(reply: FastifyReply, data: T) {
  return ok(reply, data, 201);
}

export function noContent(reply: FastifyReply) {
  return reply.code(204).send();
}

export function fail(reply: FastifyReply, code: number, message: string) {
  return reply.code(code).send({ success: false, error: message });
}
