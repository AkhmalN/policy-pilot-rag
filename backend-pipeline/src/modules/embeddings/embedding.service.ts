import { IEmbeddingService } from "./embedding.port";
import OpenAI from "openai";
import env from "../../config/env";

const openai = new OpenAI({
  baseURL: process.env.OLLAMA_BASE_URL || "http://localhost:11434/v1",
  apiKey: "ollama",
});

export class EmbeddingServices implements IEmbeddingService {
  async embed(text: string): Promise<number[]> {
    const TASK_INSTRUCTION =
      "Given a web search query, retrieve relevant passages that answer the query";
    const cleanPrompt = text.replace(/\n/g, " ").trim();
    const formattedQuery = `Instruct: ${TASK_INSTRUCTION}\nQuery: ${cleanPrompt}`;

    const response = await openai.embeddings.create({
      model: env.OLLAMA_EMBEDDING_MODEL,
      input: formattedQuery,
    });
    return response.data[0].embedding;
  }
}
