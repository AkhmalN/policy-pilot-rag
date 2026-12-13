-- CreateIndex for embedding column on document_chunks using HNSW
-- Operator class vector_cosine_ops matches cosine distance queries (<=>)
CREATE INDEX "document_chunks_embedding_hnsw_idx"
ON "document_chunks" USING hnsw ("embedding" vector_cosine_ops)
WITH (m = 16, ef_construction = 64);
