import { MessageRole } from "@prisma/client";

export type TChat = {
  id: string;
  roomId: string;
  role: MessageRole;
  message: string;
  createdAt: Date;
};

export type TChatRoom = {
  id: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
};

export type TChatSource = {
  id: string;
  chatId: string;
  chunkId: string;
  createdAt: Date;
};
