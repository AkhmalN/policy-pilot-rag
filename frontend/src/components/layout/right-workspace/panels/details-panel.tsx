import { EmptyState } from '../../../common/empty-state'

interface DetailsPanelProps {
  title: string | null
  status: string | null
  docId: string | null
}

export function DetailsPanel({ title, status, docId }: DetailsPanelProps) {
  if (!title) {
    return <EmptyState title="No document selected" description="Select a document to see its details here." />
  }

  return (
    <div className="flex flex-col gap-4 overflow-y-auto p-4">
      <section className="card p-4">
        <h3 className="text-[15px] font-medium">{title}</h3>
        <dl className="mt-3 flex flex-col gap-2 text-[13px]">
          <div className="flex justify-between gap-4">
            <dt className="text-txt-secondary">Status</dt>
            <dd className="font-medium">{status}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-txt-secondary">Doc ID</dt>
            <dd className="truncate font-mono text-[12px]">{docId}</dd>
          </div>
        </dl>
      </section>
      <section className="card p-4">
        <h3 className="text-[15px] font-medium">Related Chunks</h3>
        <p className="mt-2 text-[13px] text-txt-muted">
          Chunk-level detail will appear here once the retrieval detail endpoint is available.
        </p>
      </section>
    </div>
  )
}
