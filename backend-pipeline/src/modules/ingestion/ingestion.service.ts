import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { IDocumentExtractor } from "./extractor/extractor.port";
import logger from "../../config/logger";
import { IIngestionRepository } from "./ingestion.port";

const DEBUG_CHUNKS_DIR = path.resolve("debug/chunks");
const DEBUG_MARKDOWN_DIR = path.resolve("debug/markdown");
const DEBUG_CONFIDENCE_DIR = path.resolve("debug/confidence");

export class IngestionService {
  private readonly extractor: IDocumentExtractor;
  private readonly ingestionRepository: IIngestionRepository;

  constructor(
    extractor: IDocumentExtractor,
    ingestionRepository: IIngestionRepository,
  ) {
    this.extractor = extractor;
    this.ingestionRepository = ingestionRepository;
  }

  async ingestionImplement(input: {
    documentId: string;
    s3Key: string;
    mimetype: string;
    filePath: string;
    filename: string;
  }): Promise<{ message: string }> {
    const result = await this.extractor.extract({
      documentId: input.documentId,
      filePath: input.filePath,
      mimetype: input.mimetype,
      filename: input.filename,
    });
    logger.info(`Extraction done for ${input.documentId}`);
    await this.ingestionRepository.upsert(result.chunks);
    // try {
    //   const dayNow = new Date().getDay();
    //   await mkdir(DEBUG_MARKDOWN_DIR, { recursive: true });
    //   const mdPath = path.join(
    //     DEBUG_MARKDOWN_DIR,
    //     `${dayNow}-${input.documentId}.md`,
    //   );
    //   await writeFile(mdPath, result.markdown);
    //   logger.info(`Markdown dumped to ${mdPath}`);
    // } catch (err) {
    //   logger.warn(`Failed to dump markdown for ${input.documentId}: ${err}`);
    // }

    // try {
    //   await mkdir(DEBUG_CONFIDENCE_DIR, { recursive: true });
    //   const dayNow = new Date().getDay();
    //   const confidencePath = path.join(
    //     DEBUG_CONFIDENCE_DIR,
    //     `${dayNow}-${input.documentId}-confidence.json`,
    //   );
    //   await writeFile(
    //     confidencePath,
    //     JSON.stringify(result.confidence, null, 2),
    //   );
    //   logger.info(`Docling confidence dumped to ${confidencePath}`);
    // } catch (err) {
    //   logger.warn(
    //     `Failed to dump Docling confidence for ${input.documentId}: ${err}`,
    //   );
    // }

    // try {
    //   await mkdir(DEBUG_CHUNKS_DIR, { recursive: true });
    //   const dayNow = new Date().getDay();
    //   const dumpPath = path.join(
    //     DEBUG_CHUNKS_DIR,
    //     `${dayNow}-${input.documentId}-chunks.json`,
    //   );
    //   await writeFile(
    //     dumpPath,
    //     JSON.stringify(
    //       result.chunks.map(({ embedding: _embedding, ...chunk }) => chunk),
    //       null,
    //       2,
    //     ),
    //   );
    //   logger.info(`Chunks dumped to ${dumpPath}`);
    // } catch (err) {
    //   logger.warn(`Failed to dump chunks for ${input.documentId}: ${err}`);
    // }

    return {
      message: "Document successfully extract & upsert to ingestion",
    };
  }
}
