import { IEmbeddingService } from "../embeddings/embedding.port";
import { IRetrievalServices } from "../retrievals/retrieval.port";
import { IAugmentationService } from "../augmentations/augmentation.port";
import { ILLMService } from "../llms/llm.port";
import { IChatRepository, IChatRoomRepository } from "./chat.port";
import { TChat } from "./chat.type";

type SSESend = (event: string, data: unknown) => void;

export class ChatServices {
  private readonly chatRepository: IChatRepository;
  private readonly chatRoomRepository: IChatRoomRepository;
  private readonly retrieveServices: IRetrievalServices;
  private readonly augmentationService: IAugmentationService;
  private readonly llmService: ILLMService;

  constructor(
    chatRepository: IChatRepository,
    chatRoomRepository: IChatRoomRepository,
    retrieveServices: IRetrievalServices,
    augmentationService: IAugmentationService,
    llmService: ILLMService,
  ) {
    this.chatRepository = chatRepository;
    this.chatRoomRepository = chatRoomRepository;
    this.retrieveServices = retrieveServices;
    this.augmentationService = augmentationService;
    this.llmService = llmService;
  }

  async sendMessage(
    message: string,
    title: string,
    roomId: string,
    role: TChat["role"],
    send: SSESend,
  ) {
    send("analyzing", { status: "started" });
    let activeRoomId = roomId;
    if (!activeRoomId) {
      const room = await this.chatRoomRepository.create(title);
      activeRoomId = room.id;
      send("room", { roomId: activeRoomId });
    }

    await this.chatRepository.insert(activeRoomId, message, role);
    const chunks = await this.retrieveServices.retrieve(message);
    const history = await this.chatRepository.findByRoomId(activeRoomId);

    const prompt = this.augmentationService.assemble({
      message,
      chunks,
      history,
    });
    send("analyzing", {
      status: "completed",
      sources: prompt.sources,
    });

    send("generation", { status: "started" });
    let answer = "";
    for await (const token of this.llmService.stream(prompt)) {
      answer += token;
      send("token", { token });
    }
    send("generation", { status: "completed" });

    await this.chatRepository.insert(activeRoomId, answer, "ASSISTANT");

    return "success";
  }

  async getChatByRoomID(roomId: string) {
    return await this.chatRepository.findByRoomId(roomId);
  }

  async createRoom(title: string) {
    return await this.chatRoomRepository.create(title);
  }
  async getAllRooms() {
    return await this.chatRoomRepository.findAll();
  }
  async getRoomById(roomId: string) {
    const room = await this.chatRoomRepository.findById(roomId);
    const chats = await this.getChatByRoomID(roomId);
    return {
      room,
      chats,
    };
  }
}
