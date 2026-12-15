import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PROCESSING_POLL_INTERVAL_MS } from '../../../config/app.config'
import { getDocument, listDocuments, uploadDocument } from '../services/document.service'
import type { DocumentQuery } from '../types/document.types'

export const DOCUMENTS_QUERY_KEY = ['documents'] as const

export function useDocuments(query: DocumentQuery) {
  return useQuery({
    queryKey: [...DOCUMENTS_QUERY_KEY, query],
    queryFn: () => listDocuments(query),
  })
}

/**
 * Same as useDocuments, but keeps polling while any document is still
 * UPLOADED/PROCESSING so async worker status changes show up in the UI.
 */
export function useDocumentsWithPolling(query: DocumentQuery) {
  const base = useDocuments(query)
  const hasPending =
    base.data?.data.some((d) => d.status === 'UPLOADED' || d.status === 'PROCESSING') ?? false

  return useQuery({
    queryKey: [...DOCUMENTS_QUERY_KEY, query, 'polling'],
    queryFn: () => listDocuments(query),
    initialData: base.data,
    refetchInterval: hasPending ? PROCESSING_POLL_INTERVAL_MS : false,
  })
}

export function useDocument(id: string | null) {
  return useQuery({
    queryKey: [...DOCUMENTS_QUERY_KEY, 'detail', id],
    queryFn: () => getDocument(id as string),
    enabled: id != null,
  })
}

export function useUploadDocument() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: uploadDocument,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DOCUMENTS_QUERY_KEY })
    },
  })
}
