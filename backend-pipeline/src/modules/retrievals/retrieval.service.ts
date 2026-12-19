import { IEmbeddingService } from "../embeddings/embedding.port";
import { IRetrievalRepository, IRetrievalServices } from "./retrieval.port";
import { RetrievedChunk } from "./retrieval.type";

export class RetrievalServices implements IRetrievalServices {
  constructor(
    private readonly embbeddingService: IEmbeddingService,
    private readonly retrievalRepository: IRetrievalRepository,
  ) {}

  async retrieve(query: string): Promise<RetrievedChunk[]> {
    const topK = 10;
    const threshold = 0.4;
    const minResults = 3;

    // embed
    const vector = await this.embbeddingService.embed(query);
    // search similar
    let candidates = await this.retrievalRepository.searchSimilar(
      vector,
      threshold,
      topK,
    );

    if (candidates.length < minResults) {
      candidates = await this.retrievalRepository.searchSimilar(
        vector,
        0,
        topK,
      );
    }

    return this.rerank(query, candidates).slice(0, topK);
  }

  private rerank(query: string, chunks: RetrievedChunk[]): RetrievedChunk[] {
    // untuk sekarang: pass-through / sort by score
    // nanti: cross-encoder, keyword boost, dsb
    return chunks.sort((a, b) => b.score - a.score);
  }
}
