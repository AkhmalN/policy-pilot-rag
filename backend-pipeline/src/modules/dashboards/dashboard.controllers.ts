import { FastifyReply, FastifyRequest } from "fastify";
import { IDocumentService } from "../documents/document.port";

export class dashboardControllers {
  constructor(private readonly documentsServices: IDocumentService) {}

  async summary(req: FastifyRequest, rep: FastifyReply) {
    const documents = await this.documentsServices.generateSummary("DAY");
    return rep.code(200).send({
      message: "Success get summary for dashboard",
      data: documents,
      success: true,
    });
  }
}
