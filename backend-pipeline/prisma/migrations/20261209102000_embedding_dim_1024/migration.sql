-- Alter dimension of embedding column to match qwen3-embedding:0.6b (1024 dims)
ALTER TABLE "document_chunks" ALTER COLUMN "embedding" TYPE vector(1024);
