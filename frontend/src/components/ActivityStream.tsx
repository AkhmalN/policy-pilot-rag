import type { ChatSource } from '../lib/api'

export type StepState = 'pending' | 'active' | 'done' | 'error'

export interface ActivityStep {
  id: string
  label: string
  state: StepState
  startedAt?: number
  durationMs?: number
  detail?: string
  sources?: ChatSource[]
}

function StepIcon({ state }: { state: StepState }) {
  if (state === 'done')
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-success" aria-hidden="true">
        <path d="M20 6L9 17l-5-5" />
      </svg>
    )
  if (state === 'error')
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="text-danger">
        <path d="M18 6L6 18M6 6l12 12" />
      </svg>
    )
  if (state === 'active')
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="step-spinner text-primary" aria-hidden="true">
        <path d="M21 12a9 9 0 11-6.2-8.56" />
      </svg>
    )
  return <span className="block h-1.5 w-1.5 rounded-full bg-txt-muted" aria-hidden="true" />
}

function formatDuration(ms: number) {
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(1)}s`
}

export default function ActivityStream({ steps }: { steps: ActivityStep[] }) {
  if (steps.length === 0) return null

  return (
    <div className="mb-3 rounded-xl border border-border-subtle bg-bg-base/60 px-3 py-2.5 font-mono text-[12px] leading-relaxed">
      <div className="flex flex-col gap-1.5">
        {steps.map((step) => (
          <div key={step.id} className="flex items-center gap-2">
            <span className="flex w-4 shrink-0 justify-center">
              <StepIcon state={step.state} />
            </span>
            <span
              className={
                step.state === 'active'
                  ? 'step-active text-txt'
                  : step.state === 'pending'
                    ? 'text-txt-muted'
                    : 'text-txt-secondary'
              }
            >
              {step.label}
              {step.detail && <span className="text-txt-muted"> · {step.detail}</span>}
            </span>
            {step.state === 'done' && step.durationMs != null && (
              <span className="ml-auto shrink-0 text-txt-muted">{formatDuration(step.durationMs)}</span>
            )}
          </div>
        ))}
      </div>
      {steps
        .filter((s) => s.sources && s.sources.length > 0)
        .map((s) => (
          <div key={`${s.id}-sources`} className="mt-2 flex flex-wrap gap-1.5 border-t border-border-subtle pt-2">
            {s.sources!.map((src) => (
              <span
                key={src.chunkId}
                className="rounded-md border border-border-subtle px-1.5 py-0.5 text-[11px] text-txt-muted"
                title={`doc ${src.docId} · score ${src.score.toFixed(3)}`}
              >
                {src.chunkId.slice(0, 8)}… ({src.score.toFixed(2)})
              </span>
            ))}
          </div>
        ))}
    </div>
  )
}
