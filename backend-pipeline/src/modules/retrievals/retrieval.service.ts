import { IEmbeddingService } from "../embeddings/embedding.port";
import {
  IRetrievalRepository,
  IRetrievalServices,
  RetrieveOptions,
} from "./retrieval.port";
import { RetrievedChunk } from "./retrieval.type";

export class RetrievalServices implements IRetrievalServices {
  constructor(
    private readonly embbeddingService: IEmbeddingService,
    private readonly retrievalRepository: IRetrievalRepository,
  ) {}

  async retrieve(
    query: string,
    options?: RetrieveOptions,
  ): Promise<RetrievedChunk[]> {
    const topK = options?.topK ?? 5;
    const treshold = 0.5;

    // embed
    const vector = await this.embbeddingService.embed(query);
    // search similar
    const candidates = await this.retrievalRepository.searchSimilar(
      vector,
      treshold,
      topK,
    );
    // rerank
    return this.rerank(query, candidates).slice(0, topK);
  }

  private rerank(query: string, chunks: RetrievedChunk[]): RetrievedChunk[] {
    // untuk sekarang: pass-through / sort by score
    // nanti: cross-encoder, keyword boost, dsb
    return chunks.sort((a, b) => b.score - a.score);
  }
}
