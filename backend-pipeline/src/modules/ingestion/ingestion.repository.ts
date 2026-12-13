import { Prisma, PrismaClient } from "@prisma/client";
import { IIngestionRepository } from "./ingestion.port";
import { EmbeddedChunk } from "./ingestion.type";

const BATCH_SIZE = 100;

export class IngestionRepository implements IIngestionRepository {
  private readonly prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async upsert(chunks: EmbeddedChunk[]): Promise<void> {
    if (chunks.length < 1) return;

    await this.prisma.$transaction(async (tx) => {
      for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
        const batch = chunks.slice(i, i + BATCH_SIZE);

        const rows = batch.map((chunk) => {
          const vectorString = `[${chunk.embedding.join(",")}]`;
          const metadataPayload = JSON.stringify({
            ...chunk.metadata,
            title: chunk.title,
            breadcrumb: chunk.breadcrumb,
            parent_markers: chunk.parent_markers,
            sub_markers: chunk.sub_markers,
          });

          return Prisma.sql`(
          ${chunk.chunk_id},
          ${chunk.doc_id},
          ${chunk.source_file},
          ${chunk.prev_chunk_id},
          ${chunk.next_chunk_id},
          ${chunk.piece_index},
          ${chunk.text},
          ${metadataPayload}::jsonb,
          ${vectorString}::vector
        )`;
        });

        await tx.$executeRaw`
        INSERT INTO document_chunks (
          chunk_id,
          doc_id,
          source_file,
          prev_chunk_id,
          next_chunk_id,
          piece_index,
          text,
          metadata,
          embedding
        )
        VALUES ${Prisma.join(rows)}
        ON CONFLICT (chunk_id) DO UPDATE SET
          prev_chunk_id = EXCLUDED.prev_chunk_id,
          next_chunk_id = EXCLUDED.next_chunk_id,
          piece_index = EXCLUDED.piece_index,
          text = EXCLUDED.text,
          metadata = EXCLUDED.metadata,
          embedding = EXCLUDED.embedding;
      `;
      }
    });
  }
}
