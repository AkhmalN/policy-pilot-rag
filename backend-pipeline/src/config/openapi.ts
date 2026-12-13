import type { OpenAPIV3 } from "openapi-types";

export function buildOpenApiSpec(config: {
  title: string;
  description: string;
  version: string;
  serverUrl: string;
}): OpenAPIV3.Document {
  return {
    openapi: "3.0.3",
    info: {
      title: config.title,
      description: config.description,
      version: config.version,
    },
    servers: [{ url: config.serverUrl }],
    paths: {},
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  };
}
