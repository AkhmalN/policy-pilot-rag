import { CreateDocumentInput, Document, QueryDocument } from "./document.types";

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
}
