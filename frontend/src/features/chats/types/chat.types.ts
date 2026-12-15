export interface ChatSource {
  chunkId: string
  docId: string
  score: number
}

export type ChatRole = 'USER' | 'ASSISTANT'

export interface ChatMessage {
  id: string
  role: ChatRole
  text: string
  time: string
  sources?: ChatSource[]
  streaming?: boolean
}

export interface ChatRoom {
  id: string
  title: string
  createdAt: string
}

export interface ChatSendHandlers {
  onRoom?: (roomId: string) => void
  onAnalyzing?: (status: string, sources?: ChatSource[]) => void
  onToken?: (token: string) => void
  onGeneration?: (status: string) => void
  onDone?: () => void
  onError?: (message: string) => void
}
