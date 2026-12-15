import { Loader2 } from 'lucide-react'

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 p-8 text-[13px] text-txt-muted">
      <Loader2 size={16} className="step-spinner" />
      {label}
    </div>
  )
}
