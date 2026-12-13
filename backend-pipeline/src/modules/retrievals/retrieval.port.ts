import { RetrievedChunk } from "./retrieval.type";

export interface IRetrievalServices {
  retrieve(query: string, options?: RetrieveOptions): Promise<RetrievedChunk[]>;
}

export interface RetrieveOptions {
  topK?: number; // default 5
  minScore?: number; // threshold similarity, buang chunk tidak relevan
}

export interface IRetrievalRepository {
  searchSimilar(
    embedding: number[],
    treshold: number,
    limit: number,
  ): Promise<RetrievedChunk[]>;
}
