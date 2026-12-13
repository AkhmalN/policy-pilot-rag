// src/workers/document.worker.ts
import { Worker } from "bullmq";
import { blockingRedisOptions } from "../../config/redis";
import { prisma } from "../../config/prisma";
import logger from "../../config/logger";
import { StorageRepository } from "../storages/storage.repository";
import { createS3Client } from "../../config/s3";
import config from "../../config/env";
import { IngestionService } from "../ingestion/ingestion.service";
import { PythonPdfExtractor } from "../ingestion/extractor/extractor";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { DocumentService } from "./document.services";
import { DocumentRepository } from "./document.repository";
import { IngestionRepository } from "../ingestion/ingestion.repository";

const storageRepository = new StorageRepository(createS3Client());
const documentRepository = new DocumentRepository(prisma);
const extractor = new PythonPdfExtractor();
const ingestionRepository = new IngestionRepository(prisma);
const ingestion = new IngestionService(extractor, ingestionRepository);
const documentService = new DocumentService(
  storageRepository,
  documentRepository,
);

async function writeTempFile(
  documentId: string,
  buffer: Buffer,
): Promise<string> {
  const dir = path.join(tmpdir(), "rag-pipeline-ingestion");
  await mkdir(dir, { recursive: true });
  const filePath = path.join(dir, `${documentId}.pdf`);
  await writeFile(filePath, buffer);
  return filePath;
}

const worker = new Worker(
  "document-chunking",
  async (job) => {
    const { documentId, s3Key } = job.data;
    logger.info(`Started job ${job.id} for document ${documentId}`);

    await prisma.document.update({
      where: { id: documentId },
      data: { status: "PROCESSING" },
    });

    const buffer = await storageRepository.downloadBuffer({
      bucketName: config.S3.bucketName,
      key: s3Key,
    });
    const filePath = await writeTempFile(documentId, buffer);

    try {
      const thumbnail = await documentService.generateThumbnail(buffer);
      const thumbnailKey = s3Key.replace(/\.pdf$/i, "-thumb.jpg");

      await storageRepository.uploadBuffer({
        bucket: config.S3.bucketName,
        key: thumbnailKey,
        body: thumbnail,
        contentType: "image/jpeg",
      });

      await prisma.document.update({
        where: { id: documentId },
        data: { thumbnailKey },
      });
    } catch (error) {
      logger.warn(
        `Thumbnail gagal untuk ${documentId}: ${(error as Error).message}`,
      );
    }

    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });
    if (!document) {
      throw new Error(`Document ${documentId} not found`);
    }

    try {
      await ingestion.ingestionImplement({
        documentId: documentId,
        mimetype: "pdf",
        s3Key: s3Key,
        filePath: filePath,
        filename: document.filename,
      });
      await prisma.document.update({
        where: { id: documentId },
        data: { status: "INDEXED" },
      });
    } catch (err) {
      await prisma.document.update({
        where: { id: documentId },
        data: { status: "FAILED", error: (err as Error).message },
      });
      throw err;
    } finally {
      await rm(filePath, { force: true });
    }
  },
  {
    connection: blockingRedisOptions,
    concurrency: 5,
    lockDuration: 60_000,
    stalledInterval: 30_000,
    maxStalledCount: 2,
  },
);

worker.on("completed", (job) => logger.info(`job ${job.id} completed`));
worker.on("failed", (job, err) =>
  logger.error(`job ${job?.id} failed: ${err.message}`),
);
