import { PrismaClient } from "@prisma/client";
import { IChatRoomRepository } from "./chat.port";
import { TChatRoom } from "./chat.type";

export class ChatRoomRepository implements IChatRoomRepository {
  constructor(private readonly prisma: PrismaClient) {}

  create(title: string): Promise<TChatRoom> {
    return this.prisma.chatRoom.create({
      data: {
        title,
      },
    });
  }
}
