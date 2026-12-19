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
      {
        chunk_id: string;
        doc_id: string;
        text: string;
        score: number;
        prev_chunk_id: string;
        next_chunk_id: string;
      }[]
    >`
      SELECT chunk_id, doc_id, text, prev_chunk_id, next_chunk_id, 1 - (embedding <=> ${vector}::vector) AS score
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
      prev_chunk_id: row.prev_chunk_id,
      next_chunk_id: row.next_chunk_id,
    }));
  }

  async searchByPrevNext(
    prev_chunk_ids: string[],
    next_chunk_ids: string[],
  ): Promise<RetrievedChunk[]> {
    const rows = await this.prisma.documentChunk.findMany({
      where: {
        prevChunkId: { in: prev_chunk_ids },
        nextChunkId: { in: next_chunk_ids },
      },
      select: {
        chunkId: true,
        docId: true,
        text: true,
        prevChunkId: true,
        nextChunkId: true,
      },
    });
    return rows.map((row) => ({
      chunkId: row.chunkId,
      docId: row.docId,
      text: row.text,
      score: 0,
      prev_chunk_id: row.prevChunkId as string,
      next_chunk_id: row.nextChunkId as string,
    }));
  }
}
