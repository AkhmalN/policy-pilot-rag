import { RetrievedChunk } from "../retrievals/retrieval.type";

export interface AugmentedPrompt {
  system: string;
  user: string;
  sources: {
    chunkId: string;
    docId: string;
    score: number;
  }[];
}

export interface AssembleInput {
  message: string;
  chunks: RetrievedChunk[];
  history?: { role: string; message: string }[];
}