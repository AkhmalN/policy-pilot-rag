import { EmbeddedChunk } from "../ingestion.type";

export interface ExtractedPage {
  num: number;
  text: string;
}

export interface ExtractionResult {
  markdown: string;
  chunks: EmbeddedChunk[];
}
export interface IDocumentExtractor {
  extract(input: {
    documentId: string;
    filePath: string;
    mimetype: string;
    filename: string;
  }): Promise<ExtractionResult>;
}
