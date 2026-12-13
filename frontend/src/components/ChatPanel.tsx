import { useRef, useState, type FormEvent } from "react";
import { sendChat, type ChatSource } from "../lib/api";
import ActivityStream, {
  type ActivityStep,
  type StepState,
} from "./ActivityStream";

type Message = {
  role: "user" | "assistant";
  text: string;
  time: string;
  sources?: ChatSource[];
  streaming?: boolean;
  steps?: ActivityStep[];
};

const inputIcons = [
  {
    label: "Attach file",
    d: "M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48",
  },
  {
    label: "Capture screenshot",
    d: "M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2zM12 17a4 4 0 100-8 4 4 0 000 8z",
  },
  { label: "Insert code", d: "M16 18l6-6-6-6M8 6l-6 6 6 6" },
  { label: "Add more", d: "M12 5v14M5 12h14" },
];

export default function ChatPanel() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  function now() {
    return new Date().toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
  }

  function scrollToBottom() {
    requestAnimationFrame(() => {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
    });
  }

  async function send(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setBusy(true);
    setInput("");

    setMessages((m) => [
      ...m,
      { role: "user", text, time: now() },
      { role: "assistant", text: "", time: now(), streaming: true, steps: [] },
    ]);
    scrollToBottom();

    const updateAssistant = (patch: Partial<Message>) =>
      setMessages((m) => {
        const next = [...m];
        const last = next[next.length - 1];
        if (last?.role === "assistant")
          next[next.length - 1] = { ...last, ...patch };
        return next;
      });

    const updateStep = (id: string, patch: Partial<ActivityStep>) =>
      setMessages((m) => {
        const next = [...m];
        const last = next[next.length - 1];
        if (last?.role !== "assistant" || !last.steps) return next;
        const steps = last.steps.map((s) =>
          s.id === id ? { ...s, ...patch } : s,
        );
        next[next.length - 1] = { ...last, steps };
        return next;
      });

    const setStepState = (
      id: string,
      state: StepState,
      extra?: Partial<ActivityStep>,
    ) =>
      updateStep(id, {
        state,
        ...(state === "done"
          ? { durationMs: Date.now() - (startedAt[id] ?? Date.now()) }
          : {}),
        ...extra,
      });

    const startedAt: Record<string, number> = {};
    const beginStep = (id: string, label: string) => {
      startedAt[id] = Date.now();
      setMessages((m) => {
        const next = [...m];
        const last = next[next.length - 1];
        if (last?.role !== "assistant") return next;
        const steps = (last.steps ?? []).map((s) =>
          s.state === "active"
            ? {
                ...s,
                state: "done" as StepState,
                durationMs: Date.now() - (startedAt[s.id] ?? Date.now()),
              }
            : s,
        );
        next[next.length - 1] = {
          ...last,
          steps: [...steps, { id, label, state: "active" as StepState }],
        };
        return next;
      });
    };

    beginStep("retrieve", "Analyzing");
    beginStep("generate", "Generating answer");

    try {
      await sendChat(text, {
        onAnalyzing: (status, sources) => {
          if (status === "completed") {
            setStepState("retrieve", "done", {
              detail: sources ? `sources found` : undefined,
              sources,
            });
          }
        },
        onToken: (token) => {
          updateStep("generate", { state: "done" });
          setMessages((m) => {
            const next = [...m];
            const last = next[next.length - 1];
            if (last?.role === "assistant")
              next[next.length - 1] = { ...last, text: last.text + token };
            return next;
          });
          scrollToBottom();
        },
        onDone: () => updateAssistant({ streaming: false }),
        onError: (message) =>
          updateAssistant({ streaming: false, text: `⚠️ ${message}` }),
      });
    } catch (err) {
      updateAssistant({
        streaming: false,
        text: `⚠️ ${(err as Error).message}`,
      });
    } finally {
      updateAssistant({ streaming: false });
      setBusy(false);
    }
  }

  return (
    <aside className="card hidden w-[340px] shrink-0 flex-col overflow-hidden xl:flex">
      <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
        <h2 className="text-lg font-medium">Document Intelligence</h2>
        <div className="flex items-center gap-1">
          <button
            aria-label="History"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-txt-secondary hover:bg-bg-elevated hover:text-primary"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M3 3v5h5M3.05 13a9 9 0 102.13-9.36L3 8M12 7v5l4 2" />
            </svg>
          </button>
          <button
            aria-label="More options"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-txt-secondary hover:bg-bg-elevated hover:text-primary"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <circle cx="5" cy="12" r="1.5" />
              <circle cx="12" cy="12" r="1.5" />
              <circle cx="19" cy="12" r="1.5" />
            </svg>
          </button>
          <button
            aria-label="Close panel"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-txt-secondary hover:bg-bg-elevated hover:text-primary"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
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
        {messages.map((msg, i) =>
          msg.role === "user" ? (
            <div key={i} className="flex flex-col items-end">
              <div className="glow max-w-[85%] rounded-2xl rounded-br-md bg-bg-elevated px-4 py-3 text-[15px] leading-relaxed">
                {msg.text}
              </div>
              <span className="mt-1 text-[12px] text-txt-muted">
                {msg.time}
              </span>
            </div>
          ) : (
            <div key={i} className="flex flex-col items-start">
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
                {msg.steps && msg.steps.length > 0 && (
                  <ActivityStream steps={msg.steps} />
                )}
                <div className="glow rounded-2xl rounded-tl-md border border-border-glow bg-bg-panel px-4 py-3 text-[15px] leading-relaxed whitespace-pre-line">
                  {msg.text}
                  {msg.streaming && msg.text && (
                    <span className="ml-0.5 inline-block h-4 w-2 animate-pulse bg-primary align-middle" />
                  )}
                  {msg.streaming && !msg.text && (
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
                            {s.chunkId.slice(0, 8)}… ({s.score.toFixed(2)})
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
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3zM7 22H4a2 2 0 01-2-2v-7a2 2 0 012-2h3" />
                  </svg>
                </button>
                <button
                  aria-label="Not helpful"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-txt-muted hover:bg-bg-elevated hover:text-primary"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M10 15v4a3 3 0 003 3l4-9V2H5.72a2 2 0 00-2 1.7l-1.38 9a2 2 0 002 2.3zM17 2h3a2 2 0 012 2v7a2 2 0 01-2 2h-3" />
                  </svg>
                </button>
              </div>
            </div>
          ),
        )}
      </div>

      <form onSubmit={send} className="border-t border-border-subtle p-3">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message…"
          rows={2}
          className="w-full resize-none rounded-xl border border-border-subtle bg-bg-elevated px-3 py-2 text-[15px] text-txt placeholder:text-txt-muted outline-none transition-colors focus:border-border-glow focus:shadow-[0_0_0_1px_var(--color-border-glow),0_0_16px_rgba(34,211,238,0.15)]"
        />
        <div className="mt-2 flex items-center gap-1">
          {inputIcons.map((icon) => (
            <button
              key={icon.label}
              type="button"
              aria-label={icon.label}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-txt-muted transition-colors hover:bg-bg-elevated hover:text-primary"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d={icon.d} />
              </svg>
            </button>
          ))}
          <button
            type="submit"
            aria-label="Send message"
            className="accent-gradient ml-auto flex h-9 w-9 items-center justify-center rounded-lg text-white transition-transform hover:brightness-110 active:scale-95 disabled:opacity-50"
            disabled={!input.trim() || busy}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
            </svg>
          </button>
        </div>
      </form>
    </aside>
  );
}
