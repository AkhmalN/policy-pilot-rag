import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Paperclip,
  Camera,
  Code2,
  Plus,
  Send,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import { formatTime, truncateId } from "../../../lib/utils";
import { Markdown } from "../../../components/common/markdown";
import { useChatContext } from "../context/chat-context";
import { useRoomsById } from "../hooks/use-rooms";

const inputIcons = [
  { label: "Attach file", Icon: Paperclip },
  { label: "Capture screenshot", Icon: Camera },
  { label: "Insert code", Icon: Code2 },
  { label: "Add more", Icon: Plus },
];

export function ChatPanel() {
  const { messages, busy, send, rooms, reset, continueRoom, setMessages } =
    useChatContext();
  const [input, setInput] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  const { room, chats } = useRoomsById(rooms?.id || null, continueRoom);

  function scrollToBottom() {
    requestAnimationFrame(() => {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    scrollToBottom();
    await send(text);
  }

  function handleNewChat() {
    reset();
  }

  useEffect(() => {
    if (room) {
      setMessages(
        chats.map((c) => ({
          id: c.id,
          role: c.role,
          message: c.message,
          time: formatTime(new Date(c.createdAt)),
          roomId: c.roomId,
        })),
      );
    }
  }, [room, chats, setMessages]);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-border-subtle px-2 py-4">
        <h2 className="text-lg font-medium w-2/3">
          {rooms ? rooms.title : "Document Intelligence"}
        </h2>
        <div className="flex items-center gap-1 w-1/3 ">
          <button
            aria-label="History"
            className="flex h-8 w-full items-center justify-center rounded-lg text-txt-secondary hover:bg-bg-elevated hover:text-primary cursor-pointer"
            onClick={handleNewChat}
          >
            <span className="text-xs">New chat</span>
            <Plus size={15} className="mx-2" />
          </button>
        </div>
      </div>

      <div
        ref={listRef}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4"
      >
        {messages.length === 0 && (
          <p className="mt-8 text-center text-[13px] text-txt-muted">
            Ask anything about your documents.
          </p>
        )}
        {messages.map((msg) =>
          msg.role === "USER" ? (
            <div key={msg.id} className="flex flex-col items-end">
              <div className="glow max-w-[85%] rounded-2xl rounded-br-md bg-bg-elevated px-4 py-3 text-[15px] leading-relaxed">
                {msg.message}
              </div>
              <span className="mt-1 text-[12px] text-txt-muted">
                {msg.time}
              </span>
            </div>
          ) : (
            <div key={msg.id} className="flex flex-col items-start">
              <div className="mb-2 flex items-center gap-2">
                <div
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white"
                  style={{
                    background: "linear-gradient(135deg,#8B5CF6,#3B82F6)",
                  }}
                >
                  A
                </div>
                <span className="text-[13px] font-medium text-txt-secondary">
                  PolicyPilot Assistant
                </span>
              </div>
              <div className="max-w-full">
                <div className="glow rounded-2xl rounded-tl-md border border-border-glow bg-bg-panel px-4 py-3 text-[15px] leading-relaxed">
                  <Markdown>{msg.message}</Markdown>
                  {msg.streaming && msg.message && (
                    <span className="ml-0.5 inline-block h-4 w-2 animate-pulse bg-primary align-middle" />
                  )}
                  {msg.streaming && !msg.message && (
                    <span className="step-active text-[13px] text-txt-muted">
                      Generating answer…
                    </span>
                  )}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 border-t border-border-subtle pt-3">
                      <p className="mb-2 text-[12px] font-medium text-txt-muted">
                        Citations
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.sources.map((s) => (
                          <button
                            key={s.chunkId}
                            className="rounded-lg border border-border-subtle px-2 py-1 text-[12px] text-link transition-colors hover:border-primary hover:bg-primary/10"
                            title={`doc ${s.docId} · score ${s.score.toFixed(3)}`}
                          >
                            {truncateId(s.chunkId)} ({s.score.toFixed(2)})
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="mt-2 flex gap-1">
                <button
                  aria-label="Helpful"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-txt-muted hover:bg-bg-elevated hover:text-primary"
                >
                  <ThumbsUp size={14} strokeWidth={1.5} />
                </button>
                <button
                  aria-label="Not helpful"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-txt-muted hover:bg-bg-elevated hover:text-primary"
                >
                  <ThumbsDown size={14} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ),
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="border-t border-border-subtle p-3"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message…"
          rows={2}
          className="w-full resize-none rounded-xl border border-border-subtle bg-bg-elevated px-3 py-2 text-[15px] text-txt placeholder:text-txt-muted outline-none transition-colors focus:border-border-glow focus:shadow-[0_0_0_1px_var(--color-border-glow),0_0_16px_rgba(34,211,238,0.15)]"
        />
        <div className="mt-2 flex items-center gap-1">
          {inputIcons.map(({ label, Icon }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-txt-muted transition-colors hover:bg-bg-elevated hover:text-primary"
            >
              <Icon size={16} strokeWidth={1.5} />
            </button>
          ))}
          <button
            type="submit"
            aria-label="Send message"
            className="accent-gradient ml-auto flex h-9 w-9 items-center justify-center rounded-lg text-white transition-transform hover:brightness-110 active:scale-95 disabled:opacity-50"
            disabled={!input.trim() || busy}
          >
            <Send size={16} strokeWidth={1.5} />
          </button>
        </div>
      </form>
    </div>
  );
}
