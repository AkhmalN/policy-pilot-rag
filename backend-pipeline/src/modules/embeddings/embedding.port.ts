export interface IEmbeddingService {
  embed(text: string): Promise<number[]>;
}

export interface IEmbeddingRepository {
  insert(embedding: number[][]): Promise<void>;
}
