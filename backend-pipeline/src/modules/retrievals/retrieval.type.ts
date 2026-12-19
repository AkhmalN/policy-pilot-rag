export interface RetrievedChunk {
  chunkId: string;
  docId: string;
  text: string;
  score: number;
  prev_chunk_id?: string;
  next_chunk_id?: string;
  metadata?: Record<string, unknown>;
}
