import type { FastifyInstance } from "fastify";
import { DocumentController } from "./documen.controllers";
import { DocumentService } from "./document.services";
import { DocumentRepository } from "./document.repository";
import { StorageRepository } from "../storages/storage.repository";
import { prisma } from "../../config/prisma";
import { QueryDocument } from "./document.types";

export default async function documentRoutes(app: FastifyInstance) {
  const storageRepository = new StorageRepository(app.s3);
  const documentRepository = new DocumentRepository(prisma);
  const documentService = new DocumentService(
    storageRepository,
    documentRepository,
  );
  const documentController = new DocumentController(documentService);

  app.post(
    "/upload/single",
    {
      config: {
        rateLimit: {
          max: 5,
          timeWindow: "1 minute",
        },
      },
    },
    documentController.uploadSingleFile.bind(documentController),
  );

  app.get<{ Querystring: QueryDocument }>(
    "/list",
    {
      schema: {
        querystring: {
          type: "object",
          properties: {
            page: {
              type: "integer",
              minimum: 1,
              default: 1,
            },
            size: {
              type: "integer",
              minimum: 5,
              default: 10,
            },
            orderBy: {
              type: "string",
              default: "desc",
            },
          },
          required: ["page", "size", "orderBy"],
        },
      },
    },
    documentController.getAllDocument.bind(documentController),
  );
  app.get<{ Params: { id: string } }>(
    "/detail/:id",
    {
      schema: {
        params: {
          type: "object",
          properties: {
            id: {
              type: "string",
            },
          },
        },
      },
    },
    documentController.getById.bind(documentController),
  );
}
