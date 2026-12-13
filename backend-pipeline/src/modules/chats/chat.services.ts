import { IEmbeddingService } from "../embeddings/embedding.port";
import { IRetrievalServices } from "../retrievals/retrieval.port";
import { IAugmentationService } from "../augmentations/augmentation.port";
import { ILLMService } from "../llms/llm.port";
import {
  IChatRepository,
  IChatRoomRepository,
  IChatSourceRepository,
} from "./chat.port";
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
    roomId: string,
    message: string,
    role: TChat["role"],
    send: SSESend,
  ) {
    send("analyzing", { status: "started" });
    const chat = await this.chatRepository.insert(roomId, message, role);
    const chunks = await this.retrieveServices.retrieve(message, { topK: 5 });

    const prompt = this.augmentationService.assemble({ message, chunks });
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

    await this.chatRepository.insert(roomId, answer, "ASSISTANT");

    return "success";
  }

  async createRoom(title: string) {
    return await this.chatRoomRepository.create(title);
  }
}
