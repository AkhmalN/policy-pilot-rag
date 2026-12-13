import { S3Client } from "@aws-sdk/client-s3";
import config from "./env";

export function createS3Client(): S3Client {
  return new S3Client({
    region: config.S3.region,
    endpoint: config.S3.endpoint,
    credentials: {
      accessKeyId: config.S3.credentials.keyId,
      secretAccessKey: config.S3.credentials.secretAccessKey,
    },
  });
}
