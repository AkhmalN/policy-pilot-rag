import { RetrievedChunk } from "./retrieval.type";

export interface IRetrievalServices {
  retrieve(query: string): Promise<RetrievedChunk[]>;
}

export interface IRetrievalRepository {
  searchSimilar(
    embedding: number[],
    treshold: number,
    limit: number,
  ): Promise<RetrievedChunk[]>;
  searchByPrevNext(
    prev_chunk_ids: string[],
    next_chunk_ids: string[],
  ): Promise<RetrievedChunk[]>;
}
