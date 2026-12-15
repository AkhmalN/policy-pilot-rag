import { EmptyState } from '../../../common/empty-state'

interface ActivityEvent {
  id: string
  label: string
  time: string
  tone: 'info' | 'success' | 'danger'
}

const DUMMY_EVENTS: ActivityEvent[] = [
  { id: 'a1', label: 'Document "Kebijakan Cuti 2026.pdf" indexed', time: '09:41', tone: 'success' },
  { id: 'a2', label: 'Retrieval completed · 5 sources', time: '09:38', tone: 'info' },
  { id: 'a3', label: 'Upload "Handbook-HR.pdf" queued', time: '09:30', tone: 'info' },
  { id: 'a4', label: 'Indexing failed for "draft-policy.pdf"', time: '08:57', tone: 'danger' },
]

const toneColor: Record<ActivityEvent['tone'], string> = {
  info: 'bg-primary',
  success: 'bg-success',
  danger: 'bg-danger',
}

export function ActivityPanel() {
  if (DUMMY_EVENTS.length === 0) {
    return <EmptyState title="No activity yet" />
  }

  return (
    <div className="flex flex-col gap-3 overflow-y-auto p-4">
      <p className="text-[12px] text-txt-muted">Sample activity — will be wired to backend events.</p>
      {DUMMY_EVENTS.map((event) => (
        <div key={event.id} className="card flex items-start gap-3 p-3">
          <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${toneColor[event.tone]}`} />
          <div className="min-w-0">
            <p className="text-[13px] leading-snug">{event.label}</p>
            <p className="mt-0.5 text-[12px] text-txt-muted">{event.time}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
