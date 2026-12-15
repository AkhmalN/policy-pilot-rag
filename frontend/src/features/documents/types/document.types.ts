export type DocumentStatus = 'UPLOADED' | 'PROCESSING' | 'INDEXED' | 'FAILED'

export interface DocumentItem {
  id: string
  filename: string
  mimetype: string
  size: number | null
  s3Key: string
  location: string
  thumbnailKey: string | null
  status: DocumentStatus
  error: string | null
  createdAt: string
  updatedAt: string
}

export interface DocumentList {
  data: DocumentItem[]
  meta: {
    currentPage: number
    pageSize: number
    totalItems: number
    totalPages: number
  }
}

export interface DocumentQuery {
  page: number
  size: number
  orderBy: 'asc' | 'desc'
}
