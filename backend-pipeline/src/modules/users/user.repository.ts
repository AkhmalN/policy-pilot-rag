import { prisma } from "../../config/prisma";
import type { User, CreateUserInput, UpdateUserInput } from "./user.types";

export class UserRepository {
  async findAll(): Promise<User[]> {
    return prisma.user.findMany({ orderBy: { id: "asc" } });
  }

  async findById(id: number): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  }

  async create(data: CreateUserInput): Promise<User> {
    return prisma.user.create({ data });
  }

  async update(id: number, data: UpdateUserInput): Promise<User | null> {
    const user = await this.findById(id);
    if (!user) return null;
    return prisma.user.update({ where: { id }, data });
  }

  async delete(id: number): Promise<boolean> {
    const existing = await this.findById(id);
    if (!existing) return false;
    await prisma.user.delete({ where: { id } });
    return true;
  }
}

export const userRepository = new UserRepository();
