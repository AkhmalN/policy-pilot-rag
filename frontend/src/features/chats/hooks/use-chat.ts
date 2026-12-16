import { useCallback, useRef, useState } from "react";
import { formatTime } from "../../../lib/utils";
import { sendChat } from "../services/chat.service";
import type { ChatMessage, ChatRoomRecord } from "../types/chat.types";

let idCounter = 0;
const nextId = () => `msg-${++idCounter}`;

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [rooms, setRooms] = useState<ChatRoomRecord>();
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const [continueRoom, setContinueRoom] = useState(false);

  const patchLast = useCallback((patch: (m: ChatMessage) => ChatMessage) => {
    setMessages((prev) => {
      if (prev.length === 0) return prev;
      const next = [...prev];
      next[next.length - 1] = patch(next[next.length - 1]);
      return next;
    });
  }, []);

  console.log(messages);
  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || busy) return;
      setBusy(true);

      const now = formatTime(new Date());
      setMessages((m) => [
        ...m,
        {
          id: nextId(),
          role: "USER",
          message: trimmed,
          time: now,
          roomId: rooms?.id,
        },
        {
          id: nextId(),
          role: "ASSISTANT",
          message: "",
          time: now,
          streaming: true,
        },
      ]);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        await sendChat(trimmed, rooms?.id, {
          onRoom: (roomId) =>
            setRooms(() => ({
              id: roomId,
              title: trimmed.slice(0, 60),
              createdAt: new Date().toISOString(),
            })),
          onAnalyzing: (status, sources) => {
            if (status === "completed" && sources) {
              patchLast((m) => ({ ...m, sources }));
            }
          },
          onToken: (token) =>
            patchLast((m) => ({ ...m, message: m.message + token })),
          onDone: () => patchLast((m) => ({ ...m, streaming: false })),
          onError: (message) =>
            patchLast((m) => ({
              ...m,
              streaming: false,
              text: `⚠️ ${message}`,
            })),
        });
      } catch (err) {
        patchLast((m) => ({
          ...m,
          streaming: false,
          text: `⚠️ ${(err as Error).message}`,
        }));
      } finally {
        patchLast((m) => ({ ...m, streaming: false }));
        setBusy(false);
        abortRef.current = null;
      }
    },
    [busy, patchLast, rooms?.id],
  );

  const reset = useCallback(() => {
    setMessages([]);
    setRooms(undefined);
  }, []);

  return {
    messages,
    rooms,
    busy,
    send,
    reset,
    setRooms,
    continueRoom,
    setContinueRoom,
    setMessages,
  };
}
