import { EmbeddedChunk } from "../ingestion.type";

export interface ExtractedPage {
  num: number;
  text: string;
}

export interface DoclingConfidenceScores {
  parse_score: number | null;
  layout_score: number | null;
  table_score: number | null;
  ocr_score: number | null;
  mean_score: number | null;
  low_score: number | null;
  mean_grade: string;
  low_grade: string;
  pages?: Record<string, DoclingConfidenceScores> | null;
}

export interface ExtractionConfidence {
  without_ocr: DoclingConfidenceScores | null;
  with_ocr: DoclingConfidenceScores | null;
  ocr_used: boolean;
}

export interface ExtractionResult {
  markdown: string;
  chunks: EmbeddedChunk[];
  confidence: ExtractionConfidence;
}
export interface IDocumentExtractor {
  extract(input: {
    documentId: string;
    filePath: string;
    mimetype: string;
    filename: string;
  }): Promise<ExtractionResult>;
}
