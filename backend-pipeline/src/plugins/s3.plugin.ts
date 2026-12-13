import fp from "fastify-plugin";
import type { FastifyInstance } from "fastify";
import { S3Client } from "@aws-sdk/client-s3";
import { createS3Client } from "../config/s3";

export default fp(
  async (app: FastifyInstance) => {
    const s3 = createS3Client();
    app.decorate("s3", s3);
    app.addHook("onClose", async () => {
      s3.destroy();
    });
  },
  {
    name: "s3",
  },
);

declare module "fastify" {
  interface FastifyInstance {
    s3: S3Client;
  }
}
