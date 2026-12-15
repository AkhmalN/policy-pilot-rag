import { formatBytes } from '../../../lib/utils'
import { CollapsibleCard } from '../../../components/ui/collapsible-card'
import { STATUS_LABEL } from '../utils/document.utils'
import type { DocumentItem } from '../types/document.types'

export function MetadataCard({ document }: { document: DocumentItem | null }) {
  const fields = [
    { label: 'Size', value: document ? formatBytes(document.size) : '-' },
    { label: 'Type', value: document ? document.mimetype || '-' : '-' },
    { label: 'Doc ID', value: document ? document.id : '-' },
    {
      label: 'Status',
      value: document ? STATUS_LABEL[document.status] : '-',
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
