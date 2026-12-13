import { PrismaClient } from "@prisma/client";
import { IChatSourceRepository } from "./chat.port";
import { TChatSource } from "./chat.type";

export class ChatSourceRepository implements IChatSourceRepository {
  constructor(private readonly prisma: PrismaClient) {}
  insert(chatId: string, chunkId: string): Promise<TChatSource> {
    return this.prisma.chatSource.create({
      data: { chunkId: chunkId, chatId: chatId },
    });
  }
}
