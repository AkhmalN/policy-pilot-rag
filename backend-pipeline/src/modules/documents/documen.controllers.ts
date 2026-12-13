import { FastifyReply, FastifyRequest } from "fastify";
import { DocumentService } from "./document.services";
import { MAX_FILE_SIZE, MAX_FILE_SIZE_DISPLAY } from "../../common/sizes";
import { fail, ok } from "../../common";
import { QueryDocument } from "./document.types";

export class DocumentController {
  private documentService: DocumentService;

  constructor(documentService: DocumentService) {
    this.documentService = documentService;
  }

  async getAllDocument(
    req: FastifyRequest<{ Querystring: QueryDocument }>,
    reply: FastifyReply,
  ) {
    const queryString = req.query;
    const result = await this.documentService.getAll(queryString);

    return ok(reply, result, 200, "Berhasil menampilkan data");
  }

  async getById(
    req: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    const { id } = req.params;
    const result = await this.documentService.getById(id);

    if (!result) {
      fail(reply, 404, `Detail dokumen tidak ditemukan`);
      return;
    }

    return ok(reply, result, 200, "Detail dokumen berhasil ditampilkan");
  }

  async uploadSingleFile(req: FastifyRequest, reply: FastifyReply) {
    const contentLength = Number(req.headers["content-length"]);
    if (contentLength > MAX_FILE_SIZE) {
      return reply.status(413).send({
        message: `Ukuran file melebihi batas ${MAX_FILE_SIZE_DISPLAY} MB.`,
      });
    }

    const data = await req.file();

    if (!data) {
      return reply.status(400).send({
        message: "File wajib dilampirkan.",
      });
    }

    const result = await this.documentService.excuteUpload({
      fileStream: data.file,
      mimetype: data.mimetype,
      originalFilename: data.filename,
      size: Number.isFinite(contentLength) ? contentLength : undefined,
    });

    if (data.file.truncated && result) {
      await this.documentService.deleteByS3Key(result.s3Key);
      return reply.status(413).send({
        message: `Ukuran file melebihi batas ${MAX_FILE_SIZE_DISPLAY} MB.`,
      });
    }

    return reply.status(201).send({
      message: "Upload berhasil",
    });
  }
}
