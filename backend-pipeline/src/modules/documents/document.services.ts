import { randomUUID } from "node:crypto";
import { extname } from "node:path";
import config from "../../config/env";
import { ProcessUploadDTO } from "./document.dto";
import type { IDocumentRepository, IDocumentService } from "./document.port";
import { IStorageRepository } from "../storages/storage.port";
import { chunkingJob } from "./document.queue";
import { Document, PeriodDocument, QueryDocument } from "./document.types";

import { pdf } from "pdf-to-img";
import sharp from "sharp";
import { THUMBNAIL_HEIGHT, THUMBNAIL_WIDTH } from "../../common/thumbnail";

const DEFAULT_MIME_TYPE = ["application/pdf"];

export class DocumentService implements IDocumentService {
  private readonly storageRepository: IStorageRepository;
  private documentRepository: IDocumentRepository;

  constructor(
    storageRepository: IStorageRepository,
    documentRepository: IDocumentRepository,
  ) {
    this.storageRepository = storageRepository;
    this.documentRepository = documentRepository;
  }

  async excuteUpload(dto: ProcessUploadDTO) {
    if (!DEFAULT_MIME_TYPE.includes(dto.mimetype)) {
      throw new Error(`Tipe file ${dto.mimetype} tidak diizinkan`);
    }

    const fileExtension = extname(dto.originalFilename);
    const uniqueKey = `uploads/${new Date().getFullYear()}/${randomUUID()}${fileExtension}`;

    const s3Stream = await this.storageRepository.uploadStream({
      body: dto.fileStream,
      bucket: config.S3.bucketName,
      contentType: dto.mimetype,
      key: uniqueKey,
    });

    let created;

    if (s3Stream.key) {
      created = await this.documentRepository.create({
        s3Key: s3Stream.key,
        filename: dto.originalFilename,
        location: s3Stream.location ?? "",
        mimetype: dto.mimetype,
        size: dto.size,
      });
    }

    await chunkingJob.add("chunking", {
      documentId: created?.id,
      s3Key: s3Stream.key,
    });
    return created;
  }

  async getAll(query: QueryDocument): Promise<{
    data: Document[] | [];
    meta: {
      currentPage: number;
      pageSize: number;
      totalItems: number;
      totalPages: number;
    };
  }> {
    const result = await this.documentRepository.findAll(query);
    return result;
  }

  async getById(id: string): Promise<Document | null> {
    const result = await this.documentRepository.findById(id);
    if (!result) return null;

    const thumbnailUrl = result.thumbnailKey
      ? await this.storageRepository.getPresignedUrl(
          config.S3.bucketName,
          result.thumbnailKey,
        )
      : null;

    return { ...result, thumbnailKey: thumbnailUrl };
  }

  async deleteByS3Key(s3Key: string): Promise<void> {
    await this.storageRepository.deleteObject(config.S3.bucketName, s3Key);
    await this.documentRepository.deleteByS3Key(s3Key);
  }
  async generateThumbnail(buffer: Buffer): Promise<Buffer> {
    const document = await pdf(buffer, { scale: 1.0 });

    for await (const image of document) {
      // hanya halaman pertama
      return sharp(image)
        .resize(THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT, { fit: "cover" })
        .jpeg({ quality: 80 })
        .toBuffer();
    }

    throw new Error("PDF tidak memiliki halaman");
  }
  async generateSummary(period: PeriodDocument = "DAY"): Promise<{
    totalDocuments: number;
    totalInProgress: number;
    totalIndexed: number;
    latestDocument: Document[];
    meta: { period: PeriodDocument };
  }> {
    return await this.documentRepository.summary(period);
  }
}
