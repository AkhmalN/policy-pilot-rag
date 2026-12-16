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
  findById(id: string): Promise<TChatRoom | null> {
    return this.prisma.chatRoom.findUnique({
      where: {
        id: id,
      },
    });
  }
  findAll(): Promise<TChatRoom[] | []> {
    return this.prisma.chatRoom.findMany({
      orderBy: { createdAt: "desc" },
    });
  }
}
