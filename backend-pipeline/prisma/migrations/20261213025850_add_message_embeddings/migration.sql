-- DropIndex
DROP INDEX "document_chunks_embedding_hnsw_idx";

-- CreateTable
CREATE TABLE "message_embeddings" (
    "id" TEXT NOT NULL,
    "chat_id" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "embedding" vector(1024),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "message_embeddings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "message_embeddings_created_at_idx" ON "message_embeddings"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "message_embeddings_chat_id_key" ON "message_embeddings"("chat_id");

-- AddForeignKey
ALTER TABLE "message_embeddings" ADD CONSTRAINT "message_embeddings_chat_id_fkey" FOREIGN KEY ("chat_id") REFERENCES "chats"("id") ON DELETE CASCADE ON UPDATE CASCADE;
