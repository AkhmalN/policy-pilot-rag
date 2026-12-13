import { Queue } from "bullmq";
import { nonBlockingRedisOptions } from "../../config/redis";

export const chunkingJob = new Queue("document-chunking", {
  connection: nonBlockingRedisOptions,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: "exponential", delay: 2000 },
    removeOnComplete: 100,
    removeOnFail: 500,
  },
});
