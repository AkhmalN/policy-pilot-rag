import { useCallback, useRef, useState } from 'react'
import { formatTime } from '../../../lib/utils'
import { sendChat } from '../services/chat.service'
import type { ChatMessage, ChatRoom } from '../types/chat.types'

let idCounter = 0
const nextId = () => `msg-${++idCounter}`

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [rooms, setRooms] = useState<ChatRoom[]>([])
  const [busy, setBusy] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  const patchLast = useCallback((patch: (m: ChatMessage) => ChatMessage) => {
    setMessages((prev) => {
      if (prev.length === 0) return prev
      const next = [...prev]
      next[next.length - 1] = patch(next[next.length - 1])
      return next
    })
  }, [])

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim()
      if (!trimmed || busy) return
      setBusy(true)

      const now = formatTime(new Date())
      setMessages((m) => [
        ...m,
        { id: nextId(), role: 'USER', text: trimmed, time: now },
        { id: nextId(), role: 'ASSISTANT', text: '', time: now, streaming: true },
      ])

      const controller = new AbortController()
      abortRef.current = controller

      try {
        await sendChat(trimmed, {
          onRoom: (roomId) =>
            setRooms((r) => [
              { id: roomId, title: trimmed.slice(0, 60), createdAt: new Date().toISOString() },
              ...r,
            ]),
          onAnalyzing: (status, sources) => {
            if (status === 'completed' && sources) {
              patchLast((m) => ({ ...m, sources }))
            }
          },
          onToken: (token) => patchLast((m) => ({ ...m, text: m.text + token })),
          onDone: () => patchLast((m) => ({ ...m, streaming: false })),
          onError: (message) =>
            patchLast((m) => ({ ...m, streaming: false, text: `⚠️ ${message}` })),
        })
      } catch (err) {
        patchLast((m) => ({
          ...m,
          streaming: false,
          text: `⚠️ ${(err as Error).message}`,
        }))
      } finally {
        patchLast((m) => ({ ...m, streaming: false }))
        setBusy(false)
        abortRef.current = null
      }
    },
    [busy, patchLast],
  )

  const reset = useCallback(() => setMessages([]), [])

  return { messages, rooms, busy, send, reset }
}
