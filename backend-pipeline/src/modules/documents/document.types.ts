import type {
  Document as PrismaDocument,
  DocumentStatus,
} from "@prisma/client";

export type Document = PrismaDocument & { thumbnailKey?: string | null };

export type CreateDocumentInput = {
  filename: string;
  mimetype: string;
  s3Key: string;
  location: string;
  size?: number;
  status?: DocumentStatus;
};

export type UpdateDocumentInput = Partial<CreateDocumentInput>;

export type QueryDocument = {
  page: number;
  size: number;
  orderBy: "asc" | "desc";
};

export type PeriodDocument = "DAY" | "WEEK" | "MONTH";

export type StatusDocument = "PROCESSING" | "INDEXED" | "FAILED";
