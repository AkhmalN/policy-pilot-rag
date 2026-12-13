import { buildApp } from "./app";
import config from "./config/env";
import logger from "./config/logger";
import { prisma } from "./config/prisma";

async function main() {
  const app = await buildApp();

  let shuttingDown = false;
  for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.on(signal, async () => {
      if (shuttingDown) return;
      shuttingDown = true;
      logger.info(`Received ${signal}, shutting down...`);
      try {
        await app.close();
      } finally {
        process.exit(0);
      }
    });
  }

  try {
    await app.listen({
      port: config.server.port,
      host: config.server.host,
    });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
  try {
  await prisma.$connect();
  logger.info("Database connected");
} catch (err) {
  logger.error("Database connection failed:", err);
  process.exit(1);
}
}

main();
