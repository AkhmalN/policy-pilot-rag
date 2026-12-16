import { PrismaClient } from "@prisma/client";
import { IDocumentRepository } from "./document.port";
import type { Document, PeriodDocument, QueryDocument } from "./document.types";

export class DocumentRepository implements IDocumentRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async summary(period: PeriodDocument): Promise<{
    totalDocuments: number;
    totalInProgress: number;
    totalIndexed: number;
    latestDocument: Document[];
    meta: { period: PeriodDocument };
  }> {
    const [totalDocuments, totalInProgress, totalIndexed, latestDocument] =
      await Promise.all([
        this.prisma.document.count(),
        this.prisma.document.count({
          where: {
            status: "PROCESSING",
          },
        }),
        this.prisma.document.count({
          where: {
            status: "INDEXED",
          },
        }),
        this.prisma.document.findMany({
          take: 3,
          orderBy: {
            createdAt: "desc",
          },
        }),
      ]);

    return {
      totalDocuments,
      totalInProgress,
      totalIndexed,
      latestDocument,
      meta: {
        period,
      },
    };
  }

  async create(data: {
    filename: string;
    mimetype: string;
    s3Key: string;
    location: string;
  }): Promise<Document> {
    return this.prisma.document.create({ data });
  }

  async findAll(query: QueryDocument): Promise<{
    data: Document[] | [];
    meta: {
      currentPage: number;
      pageSize: number;
      totalItems: number;
      totalPages: number;
    };
  }> {
    const page = query.page;
    const size = query.size;
    const orderBy = query.orderBy;

    const skip = (page - 1) * size;
    const take = size;

    const [documents, totalItems] = await this.prisma.$transaction([
      this.prisma.document.findMany({
        skip,
        take,
        orderBy: {
          createdAt: orderBy,
        },
      }),
      this.prisma.document.count(),
    ]);

    const totalPages = Math.ceil(totalItems / size);

    return {
      data: documents,
      meta: {
        currentPage: page,
        pageSize: size,
        totalPages: totalPages,
        totalItems: totalItems,
      },
    };
  }

  async findById(id: string): Promise<Document | null> {
    return this.prisma.document.findUnique({ where: { id } });
  }

  async deleteByS3Key(s3Key: string): Promise<void> {
    await this.prisma.document.deleteMany({ where: { s3Key } });
  }
}
