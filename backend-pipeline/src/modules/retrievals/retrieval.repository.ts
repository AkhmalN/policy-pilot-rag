import { PrismaClient } from "@prisma/client";
import { IRetrievalRepository } from "./retrieval.port";
import { RetrievedChunk } from "./retrieval.type";

export class RetrievalRepository implements IRetrievalRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async searchSimilar(
    embedding: number[],
    treshold: number,
    limit: number,
  ): Promise<RetrievedChunk[]> {
    const vector = `[${embedding.join(",")}]`;

    const rows = await this.prisma.$queryRaw<
      { chunk_id: string; doc_id: string; text: string; score: number }[]
    >`
      SELECT chunk_id, doc_id, text, 1 - (embedding <=> ${vector}::vector) AS score
      FROM document_chunks
      WHERE 1 - (embedding <=> ${vector}::vector) > ${treshold}
      ORDER BY embedding <=> ${vector}::vector ASC
      LIMIT ${limit}
    `;

    return rows.map((row) => ({
      chunkId: row.chunk_id,
      docId: row.doc_id,
      text: row.text,
      score: Number(row.score),
    }));
  }
}
