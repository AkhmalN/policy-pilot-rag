import { userRepository } from "./user.repository";
import type { User, CreateUserInput, UpdateUserInput } from "./user.types";
import { NotFoundError, ConflictError } from "../../common";
import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

export class UserService {
  async list(): Promise<Omit<User, "passwordHash">[]> {
    const users = await userRepository.findAll();
    return users.map(({ passwordHash: _ph, ...rest }) => rest);
  }

  async getById(id: number): Promise<Omit<User, "passwordHash">> {
    const user = await userRepository.findById(id);
    if (!user) throw new NotFoundError("User not found");
    const { passwordHash: _ph, ...rest } = user;
    return rest;
  }

  async create(input: CreateUserInput): Promise<Omit<User, "passwordHash">> {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) throw new ConflictError("Email already in use");
    const user = await userRepository.create(input);
    const { passwordHash: _ph, ...rest } = user;
    return rest;
  }

  async update(id: number, input: UpdateUserInput): Promise<User> {
    const user = await userRepository.update(id, input);
    if (!user) throw new NotFoundError("User not found");
    return user;
  }

  async delete(id: number): Promise<void> {
    const deleted = await userRepository.delete(id);
    if (!deleted) throw new NotFoundError("User not found");
  }
}

export const userService = new UserService();
