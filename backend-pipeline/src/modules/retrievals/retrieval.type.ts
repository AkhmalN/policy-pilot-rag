export interface RetrievedChunk {
  chunkId: string;
  docId: string;
  text: string;
  score: number;
  metadata?: Record<string, unknown>;
}
