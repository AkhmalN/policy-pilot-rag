/*
  Warnings:

  - The primary key for the `document_chunks` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `chunk_index` on the `document_chunks` table. All the data in the column will be lost.
  - You are about to drop the column `content` on the `document_chunks` table. All the data in the column will be lost.
  - You are about to drop the column `document_id` on the `document_chunks` table. All the data in the column will be lost.
  - You are about to drop the column `id` on the `document_chunks` table. All the data in the column will be lost.
  - You are about to drop the column `token_count` on the `document_chunks` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[doc_id,piece_index]` on the table `document_chunks` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `chunk_id` to the `document_chunks` table without a default value. This is not possible if the table is not empty.
  - Added the required column `doc_id` to the `document_chunks` table without a default value. This is not possible if the table is not empty.
  - Added the required column `source_file` to the `document_chunks` table without a default value. This is not possible if the table is not empty.
  - Added the required column `text` to the `document_chunks` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "document_chunks" DROP CONSTRAINT "document_chunks_document_id_fkey";

-- DropIndex
DROP INDEX "document_chunks_document_id_chunk_index_key";

-- DropIndex
DROP INDEX "document_chunks_document_id_idx";

-- AlterTable
ALTER TABLE "document_chunks" DROP CONSTRAINT "document_chunks_pkey",
DROP COLUMN "chunk_index",
DROP COLUMN "content",
DROP COLUMN "document_id",
DROP COLUMN "id",
DROP COLUMN "token_count",
ADD COLUMN     "char_count" INTEGER,
ADD COLUMN     "chunk_id" TEXT NOT NULL,
ADD COLUMN     "doc_id" TEXT NOT NULL,
ADD COLUMN     "metadata" JSONB,
ADD COLUMN     "next_chunk_id" TEXT,
ADD COLUMN     "piece_index" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "prev_chunk_id" TEXT,
ADD COLUMN     "source_file" TEXT NOT NULL,
ADD COLUMN     "text" TEXT NOT NULL,
ADD CONSTRAINT "document_chunks_pkey" PRIMARY KEY ("chunk_id");

-- CreateIndex
CREATE INDEX "document_chunks_doc_id_idx" ON "document_chunks"("doc_id");

-- CreateIndex
CREATE UNIQUE INDEX "document_chunks_doc_id_piece_index_key" ON "document_chunks"("doc_id", "piece_index");

-- AddForeignKey
ALTER TABLE "document_chunks" ADD CONSTRAINT "document_chunks_doc_id_fkey" FOREIGN KEY ("doc_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
