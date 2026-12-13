const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api'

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

export interface ChatSource {
  chunkId: string
  docId: string
  score: number
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, init)
  const json = await res.json()
  if (!res.ok || json.success === false) {
    throw new Error(json.error ?? json.message ?? `HTTP ${res.status}`)
  }
  return json.data as T
}

export const listDocuments = (
  page = 1,
  size = 10,
  orderBy: 'asc' | 'desc' = 'desc',
) => apiFetch<DocumentList>(`/documents/list?page=${page}&size=${size}&orderBy=${orderBy}`)

export const getDocument = (id: string) =>
  apiFetch<DocumentItem>(`/documents/detail/${id}`)

export async function uploadDocument(file: File) {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch(`${BASE_URL}/documents/upload/single`, {
    method: 'POST',
    body: form,
  })
  if (!res.ok) {
    const json = await res.json().catch(() => null)
    throw new Error(json?.message ?? json?.error ?? `HTTP ${res.status}`)
  }
}

export async function sendChat(
  message: string,
  handlers: {
    onRoom?: (roomId: string) => void
    onAnalyzing?: (status: string, sources?: ChatSource[]) => void
    onToken?: (token: string) => void
    onGeneration?: (status: string) => void
    onDone?: () => void
    onError?: (message: string) => void
  },
) {
  const res = await fetch(`${BASE_URL}/chats/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, role: 'USER' }),
  })
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`)

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    const events = buffer.split('\n\n')
    buffer = events.pop() ?? ''

    for (const raw of events) {
      const event = raw.match(/^event: (.+)$/m)?.[1]
      const dataRaw = raw.match(/^data: (.+)$/m)?.[1]
      if (!event || !dataRaw) continue
      const data = JSON.parse(dataRaw)

      switch (event) {
        case 'room':
          handlers.onRoom?.(data.roomId)
          break
        case 'analyzing':
          handlers.onAnalyzing?.(data.status, data.sources)
          break
        case 'token':
          handlers.onToken?.(data.token)
          break
        case 'generation':
          handlers.onGeneration?.(data.status)
          break
        case 'done':
          handlers.onDone?.()
          break
        case 'error':
          handlers.onError?.(data.message)
          break
      }
    }
  }
}
