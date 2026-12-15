import type { DocumentStatus } from '../types/document.types'

export const STATUS_LABEL: Record<DocumentStatus, string> = {
  UPLOADED: 'Uploaded',
  PROCESSING: 'Processing',
  INDEXED: 'Indexed',
  FAILED: 'Failed',
}

export const STATUS_DOT: Record<DocumentStatus, string> = {
  UPLOADED: 'bg-txt-muted',
  PROCESSING: 'bg-primary',
  INDEXED: 'bg-success',
  FAILED: 'bg-danger',
}
