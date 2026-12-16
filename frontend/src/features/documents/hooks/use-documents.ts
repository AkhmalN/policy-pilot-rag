import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getDocument, listDocuments, uploadDocument } from '../services/document.service'
import type { DocumentQuery } from '../types/document.types'

export const DOCUMENTS_QUERY_KEY = ['documents'] as const

export function useDocuments(query: DocumentQuery) {
  return useQuery({
    queryKey: [...DOCUMENTS_QUERY_KEY, query],
    queryFn: () => listDocuments(query),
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
