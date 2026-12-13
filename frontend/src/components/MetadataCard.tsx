import { CollapsibleCard } from './CollapsibleCard'
import type { DocumentItem } from '../lib/api'

function formatSize(size: number | null) {
  if (size == null) return '-'
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

const statusLabel: Record<DocumentItem['status'], string> = {
  UPLOADED: 'Uploaded',
  PROCESSING: 'Processing',
  INDEXED: 'Indexed',
  FAILED: 'Failed',
}

export default function MetadataCard({ document }: { document: DocumentItem | null }) {
  const fields = [
    { label: 'Size', value: document ? formatSize(document.size) : '-' },
    { label: 'Type', value: document ? document.mimetype || '-' : '-' },
    { label: 'Doc ID', value: document ? document.id : '-' },
    {
      label: 'Status',
      value: document ? statusLabel[document.status] : '-',
      success: document?.status === 'INDEXED',
      danger: document?.status === 'FAILED',
    },
  ]

  return (
    <CollapsibleCard title="Document Metadata">
      <div className="grid grid-cols-2 gap-y-4 md:grid-cols-4 md:divide-x md:divide-border-subtle">
        {fields.map((f) => (
          <div key={f.label} className="md:px-4 first:md:pl-0 last:md:pr-0">
            <p className="text-[13px] text-txt-secondary">{f.label}</p>
            <p
              className={`mt-1 truncate text-base font-medium ${
                f.success ? 'text-success' : f.danger ? 'text-danger' : ''
              }`}
              title={f.value}
            >
              {f.value}
            </p>
          </div>
        ))}
      </div>
      {document?.error && (
        <p className="mt-3 rounded-lg bg-danger/10 px-3 py-2 text-[13px] text-danger">
          {document.error}
        </p>
      )}
    </CollapsibleCard>
  )
}
