import { API_BASE_URL } from "../../../config/app.config";
import { apiFetch } from "../../../lib/api-client";
import type {
  ChatRoom,
  ChatSendHandlers,
  RoomDetail,
} from "../types/chat.types";

export async function sendChat(
  message: string,
  roomId: string | undefined,
  handlers: ChatSendHandlers,
): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/chats/send`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, role: "USER", roomId }),
  });
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";

    for (const raw of events) {
      const event = raw.match(/^event: (.+)$/m)?.[1];
      const dataRaw = raw.match(/^data: (.+)$/m)?.[1];
      if (!event || !dataRaw) continue;
      const data = JSON.parse(dataRaw) as Record<string, unknown>;

      switch (event) {
        case "room":
          handlers.onRoom?.(data.roomId as string);
          break;
        case "analyzing":
          handlers.onAnalyzing?.(data.status as string, data.sources as never);
          break;
        case "token":
          handlers.onToken?.(data.token as string);
          break;
        case "generation":
          handlers.onGeneration?.(data.status as string);
          break;
        case "done":
          handlers.onDone?.();
          break;
        case "error":
          handlers.onError?.(data.message as string);
          break;
      }
    }
  }
}

export async function getRooms() {
  return apiFetch<ChatRoom[]>(`/chats/rooms`);
}

export async function getRoomById(id: string) {
  return apiFetch<RoomDetail>(`/chats/rooms/${id}`);
}
