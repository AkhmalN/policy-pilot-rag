import { Readable } from "stream";
export interface UploadFileInput {
  bucket: string;
  key: string;
  body: Readable | Buffer;
  contentType: string;
}

export interface DownloadFileInput {
  bucketName: string;
  key: string;
}

export interface IStorageRepository {
  uploadStream(
    params: UploadFileInput,
  ): Promise<{ key: string; location?: string }>;
  uploadBuffer(
    params: UploadFileInput,
  ): Promise<{ key: string; location?: string }>;
  downloadBuffer(params: DownloadFileInput): Promise<Buffer>;
  deleteObject(bucket: string, key: string): Promise<void>;
  getPresignedUrl(
    bucket: string,
    key: string,
    expiresIn?: number,
  ): Promise<string>;
}
