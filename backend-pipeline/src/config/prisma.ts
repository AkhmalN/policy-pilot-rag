import { PrismaClient } from "@prisma/client";
import config from "../config/env";

export const prisma = new PrismaClient({
  datasources: { db: { url: config.db.url } },
  log: config.isDevelopment ? ["warn", "error"] : ["error"],
});
