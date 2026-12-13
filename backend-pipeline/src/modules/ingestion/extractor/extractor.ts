import { runPythonScript } from "../../../common/python.runner";
import { ExtractionResult, IDocumentExtractor } from "./extractor.port";
import logger from "../../../config/logger";

export class PythonPdfExtractor implements IDocumentExtractor {
  async extract(input: {
    documentId: string;
    filePath: string;
    filename: string;
  }): Promise<ExtractionResult> {
    logger.info(input);
    return await runPythonScript<ExtractionResult>({
      script: "run_pipeline.py",
      payload: {
        documentId: input.documentId,
        file_path: input.filePath,
        filename: input.filename,
      },
    });
  }
}
