import type { FastifyInstance } from "fastify";
import bcrypt from "bcryptjs";
import { UnauthorizedError, ConflictError } from "../../common";
import { userRepository } from "../users/user.repository";

const SALT_ROUNDS = 10;

export class AuthService {
  async register(
    input: { name: string; email: string; password: string },
    app: FastifyInstance,
  ) {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) throw new ConflictError("Email already in use");

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const user = await userRepository.create({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    return this.issueToken(user, app);
  }

  async login(
    input: { email: string; password: string },
    app: FastifyInstance,
  ) {
    const user = await userRepository.findByEmail(input.email);
    if (!user) throw new UnauthorizedError("Invalid email or password");

    const valid = await bcrypt.compare(input.password, user.passwordHash);
    if (!valid) throw new UnauthorizedError("Invalid email or password");

    return this.issueToken(user, app);
  }

  private issueToken(
    user: { id: number; email: string; name: string },
    app: FastifyInstance,
  ) {
    const token = app.jwt.sign({
      sub: String(user.id),
      email: user.email,
    });

    return {
      token,
      user: { id: user.id, name: user.name, email: user.email },
    };
  }
}

export const authService = new AuthService();

export type AuthUser = { sub: string; email: string };
