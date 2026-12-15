import { API_BASE_URL } from '../config/app.config'

interface ApiEnvelope<T> {
  success: boolean
  message?: string
  error?: string
  data?: T
}

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, init)

  if (res.status === 204) return undefined as T

  const json = (await res.json().catch(() => null)) as ApiEnvelope<T> | null

  if (!res.ok || !json || json.success === false) {
    throw new ApiError(
      json?.error ?? json?.message ?? `HTTP ${res.status}`,
      res.status,
    )
  }
  return json.data as T
}

export function sseUrl(path: string): string {
  return `${API_BASE_URL}${path}`
}
