-- AlterTable
ALTER TABLE "document_chunks" ALTER COLUMN "piece_index" DROP DEFAULT,
ALTER COLUMN "piece_index" SET DATA TYPE TEXT;
