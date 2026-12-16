import {
  CreateDocumentInput,
  Document,
  PeriodDocument,
  QueryDocument,
} from "./document.types";

export interface IDocumentRepository {
  create(data: CreateDocumentInput): Promise<Document>;
  findById(id: string): Promise<Document | null>;
  findAll(query: QueryDocument): Promise<{
    data: Document[] | [];
    meta: {
      currentPage: number;
      pageSize: number;
      totalItems: number;
      totalPages: number;
    };
  }>;
  deleteByS3Key(s3Key: string): Promise<void>;
  summary(period: PeriodDocument): Promise<{
    totalDocuments: number;
    totalInProgress: number;
    totalIndexed: number;
    latestDocument: Document[];
    meta: {
      period: PeriodDocument;
    };
  }>;
}

export interface IDocumentService {
  generateSummary(period: PeriodDocument): Promise<{
    totalDocuments: number;
    totalInProgress: number;
    totalIndexed: number;
    latestDocument: Document[];
    meta: {
      period: PeriodDocument;
    };
  }>;
}
