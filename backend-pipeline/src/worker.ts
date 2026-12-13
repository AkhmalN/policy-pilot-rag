import logger from "./config/logger";
import { prisma } from "./config/prisma";
import "./modules/documents/document.worker";

const startWorker = async (): Promise<void> => {
  try {
    await prisma.$connect();
    logger.info(`[Worker started.] Waiting for jobs... `);

    // Keep process alive
    process.on("SIGTERM", async () => {
      logger.info("Worker shutting down...");
      process.exit(0);
    });

    process.on("SIGINT", async () => {
      logger.info("Worker shutting down...");
      process.exit(0);
    });
  } catch (error) {
    logger.error(`Worker failed to start: ${error}`);
    process.exit(1);
  }
};

void startWorker();
