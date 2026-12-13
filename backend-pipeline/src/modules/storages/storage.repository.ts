import {
  S3Client,
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { Upload } from "@aws-sdk/lib-storage";
import {
  DownloadFileInput,
  IStorageRepository,
  UploadFileInput,
} from "./storage.port";

export class StorageRepository implements IStorageRepository {
  constructor(private readonly s3Client: S3Client) {}

  async uploadStream(
    params: UploadFileInput,
  ): Promise<{ key: string; location?: string }> {
    const parallelUpload = new Upload({
      client: this.s3Client,
      params: {
        Bucket: params.bucket,
        Key: params.key,
        Body: params.body,
        ContentType: params.contentType,
      },
    });

    const result = await parallelUpload.done();
    return {
      key: params.key,
      location: result.Location,
    };
  }

  async uploadBuffer(
    params: UploadFileInput,
  ): Promise<{ key: string; location?: string }> {
    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: params.bucket,
        Key: params.key,
        Body: params.body,
        ContentType: params.contentType,
      }),
    );
    return { key: params.key };
  }

  async downloadBuffer(params: DownloadFileInput): Promise<Buffer> {
    const result = await this.s3Client.send(
      new GetObjectCommand({
        Bucket: params.bucketName,
        Key: params.key,
      }),
    );

    const bytes = await result.Body!.transformToByteArray();
    return Buffer.from(bytes);
  }

  async deleteObject(bucket: string, key: string): Promise<void> {
    await this.s3Client.send(
      new DeleteObjectCommand({ Bucket: bucket, Key: key }),
    );
  }

  async getPresignedUrl(bucket: string, key: string, expiresIn = 3600) {
    const command = new GetObjectCommand({ Bucket: bucket, Key: key });
    return getSignedUrl(this.s3Client, command, { expiresIn });
  }
}
