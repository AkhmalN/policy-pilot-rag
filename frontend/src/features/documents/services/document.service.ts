import { apiFetch } from '../../../lib/api-client'
import type { DocumentItem, DocumentList, DocumentQuery } from '../types/document.types'

export function listDocuments(query: DocumentQuery): Promise<DocumentList> {
  const params = new URLSearchParams({
    page: String(query.page),
    size: String(query.size),
    orderBy: query.orderBy,
  })
  return apiFetch<DocumentList>(`/documents/list?${params.toString()}`)
}

export function getDocument(id: string): Promise<DocumentItem> {
  return apiFetch<DocumentItem>(`/documents/detail/${id}`)
}

export async function uploadDocument(file: File): Promise<void> {
  const form = new FormData()
  form.append('file', file)
  await apiFetch<void>('/documents/upload/single', {
    method: 'POST',
    body: form,
  })
}
