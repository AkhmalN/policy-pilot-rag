import { MessageRole } from "@prisma/client";
import { TChat, TChatRoom, TChatSource } from "./chat.type";

export interface IChatRepository {
  insert(roomId: string, message: string, role: MessageRole): Promise<TChat>;
  findByRoomId(roomId: string): Promise<TChat[] | []>;
}

export interface IChatRoomRepository {
  create(title: string): Promise<TChatRoom>;
  findById(id: string): Promise<TChatRoom | null>;
  findAll(): Promise<TChatRoom[] | []>;
}

export interface IChatSourceRepository {
  insert(chatId: string, chunkId: string): Promise<TChatSource>;
}
