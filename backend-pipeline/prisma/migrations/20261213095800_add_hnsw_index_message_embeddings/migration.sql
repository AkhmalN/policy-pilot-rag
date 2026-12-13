-- CreateIndex for embedding column on message_embeddings using HNSW
-- Operator class vector_cosine_ops matches cosine distance queries (<=>)
CREATE INDEX "message_embeddings_embedding_hnsw_idx"
ON "message_embeddings" USING hnsw ("embedding" vector_cosine_ops)
WITH (m = 16, ef_construction = 64);