import { PrismaClient } from "@prisma/client";
import { IChatRepository } from "./chat.port";
import { TChat } from "./chat.type";

export class ChatRepository implements IChatRepository {
  constructor(private readonly prisma: PrismaClient) {}

  insert(roomId: string, message: string, role: TChat["role"]): Promise<TChat> {
    return this.prisma.chat.create({
      data: { roomId, message, role },
    });
  }
  findByRoomId(roomId: string): Promise<TChat[] | []> {
    return this.prisma.chat.findMany({
      where: {
        roomId,
      },
      orderBy: {
        createdAt: "asc",
      },
    });
  }
}
