import type { FastifyInstance } from "fastify";
import { userController } from "./user.controller";
import {
  createUserSchema,
  updateUserSchema,
  idParamSchema,
} from "./user.schema";

export default async function userRoutes(app: FastifyInstance) {
  app.get("/", userController.list.bind(userController));

  app.get("/me", {
    onRequest: [app.authenticate],
    handler: userController.me.bind(userController),
  });

  app.get("/:id", {
    schema: { params: idParamSchema },
    handler: userController.getById.bind(userController),
  });

  app.post("/", {
    schema: { body: createUserSchema },
    handler: userController.create.bind(userController),
  });

  app.put("/:id", {
    schema: { params: idParamSchema, body: updateUserSchema },
    handler: userController.update.bind(userController),
  });

  app.delete("/:id", {
    schema: { params: idParamSchema },
    handler: userController.delete.bind(userController),
  });

  app.post("/avatar", async (req, reply) => {
    const data = await req.file();
    if (!data) {
      return reply
        .code(400)
        .send({ success: false, error: "No file uploaded" });
    }

    let size = 0;
    for await (const chunk of data.file) size += chunk.length;

    return reply.send({
      success: true,
      data: {
        filename: data.filename,
        mimetype: data.mimetype,
        size,
      },
    });
  });
}
