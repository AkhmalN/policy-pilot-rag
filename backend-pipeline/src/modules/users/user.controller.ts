import type { FastifyReply, FastifyRequest } from "fastify";
import bcrypt from "bcryptjs";
import { userService } from "./user.service";
import type { CreateUserBody, UpdateUserInput } from "./user.types";
import { ok, created, noContent } from "../../common";

const SALT_ROUNDS = 10;

export class UserController {
  async list(_req: FastifyRequest, reply: FastifyReply) {
    const users = await userService.list();
    return ok(reply, users);
  }

  async getById(
    req: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    const user = await userService.getById(Number(req.params.id));
    return ok(reply, user);
  }

  async create(
    req: FastifyRequest<{ Body: CreateUserBody }>,
    reply: FastifyReply,
  ) {
    const passwordHash = await bcrypt.hash(req.body.password, SALT_ROUNDS);
    const { password: _pw, ...rest } = req.body;
    const user = await userService.create({ ...rest, passwordHash });
    return created(reply, user);
  }

  async update(
    req: FastifyRequest<{ Body: UpdateUserInput; Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    const user = await userService.update(Number(req.params.id), req.body);
    return ok(reply, user);
  }

  async delete(
    req: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    await userService.delete(Number(req.params.id));
    return noContent(reply);
  }

  async me(req: FastifyRequest, reply: FastifyReply) {
    const user = await userService.getById(Number(req.user.sub));
    return ok(reply, user);
  }
}

export const userController = new UserController();
