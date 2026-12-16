import { FastifyInstance } from "fastify";
import { ChatRepository } from "./chat.repository";
import { ChatRoomRepository } from "./chat-room.repository";
import { prisma } from "../../config/prisma";
import { ChatServices } from "./chat.services";
import { ChatController } from "./chat.controllers";
import { RetrievalServices } from "../retrievals/retrieval.service";
import { EmbeddingServices } from "../embeddings/embedding.service";
import { RetrievalRepository } from "../retrievals/retrieval.repository";
import { AugmentationService } from "../augmentations/augmentation.service";
import { LLMService } from "../llms/llm.service";

export default async function chatRoutes(app: FastifyInstance) {
  const chatRepository = new ChatRepository(prisma);
  const chatRoomRepository = new ChatRoomRepository(prisma);
  const embeddingServices = new EmbeddingServices();
  const retrieveRepository = new RetrievalRepository(prisma);
  const retrieveServices = new RetrievalServices(
    embeddingServices,
    retrieveRepository,
  );
  const chatServices = new ChatServices(
    chatRepository,
    chatRoomRepository,
    retrieveServices,
    new AugmentationService(),
    new LLMService(),
  );
  const chatControllers = new ChatController(chatServices);

  app.post("/send", chatControllers.sendMessage.bind(chatControllers));
  app.get("/rooms", chatControllers.getAllRoom.bind(chatControllers));
  app.get("/rooms/:id", chatControllers.getRoomsById.bind(chatControllers));
}
