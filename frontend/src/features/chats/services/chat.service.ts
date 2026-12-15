import { API_BASE_URL } from '../../../config/app.config'
import type { ChatSendHandlers } from '../types/chat.types'

/**
 * Sends a chat message and consumes the SSE stream.
 * Each POST creates a new room (no list-rooms endpoint yet).
 */
export async function sendChat(message: string, handlers: ChatSendHandlers): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/chats/send`, {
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
      const data = JSON.parse(dataRaw) as Record<string, unknown>

      switch (event) {
        case 'room':
          handlers.onRoom?.(data.roomId as string)
          break
        case 'analyzing':
          handlers.onAnalyzing?.(data.status as string, data.sources as never)
          break
        case 'token':
          handlers.onToken?.(data.token as string)
          break
        case 'generation':
          handlers.onGeneration?.(data.status as string)
          break
        case 'done':
          handlers.onDone?.()
          break
        case 'error':
          handlers.onError?.(data.message as string)
          break
      }
    }
  }
}
