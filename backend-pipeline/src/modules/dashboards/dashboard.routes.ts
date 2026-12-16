import { FastifyInstance } from "fastify";
import { DocumentRepository } from "../documents/document.repository";
import { prisma } from "../../config/prisma";
import { DocumentService } from "../documents/document.services";
import { StorageRepository } from "../storages/storage.repository";
import { dashboardControllers } from "./dashboard.controllers";

export default async function dashboardRoutes(app: FastifyInstance) {
  const documentRepository = new DocumentRepository(prisma);
  const storageRepository = new StorageRepository(app.s3);
  const documentService = new DocumentService(
    storageRepository,
    documentRepository,
  );
  const dashboardController = new dashboardControllers(documentService);
  app.get("/summary", dashboardController.summary.bind(dashboardController));
}
