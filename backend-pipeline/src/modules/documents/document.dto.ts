import { Readable } from "node:stream";

export interface ProcessUploadDTO {
  fileStream: Readable;
  originalFilename: string;
  mimetype: string;
  size?: number;
}
