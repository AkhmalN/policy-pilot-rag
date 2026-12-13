import { EmbeddedChunk } from "./ingestion.type";

export interface IIngestionRepository {
  upsert(chunks: EmbeddedChunk[]): Promise<void>;
}
