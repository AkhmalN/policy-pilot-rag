import { Download, Share2, ZoomIn, Scan } from 'lucide-react'
import { formatDate } from '../../../lib/utils'
import type { DocumentItem } from '../types/document.types'

const toolbarIcons = [
  { label: 'Zoom in', Icon: ZoomIn },
  { label: 'Fit page', Icon: Scan },
  { label: 'Download', Icon: Download },
  { label: 'Share', Icon: Share2 },
]

export function DocumentViewer({ document }: { document: DocumentItem | null }) {
  if (!document) {
    return (
      <section className="card flex flex-col items-center justify-center p-10 text-center">
        <p className="text-lg font-medium">Belum ada dokumen dipilih</p>
        <p className="mt-1 text-[13px] text-txt-secondary">
          Pilih dokumen di sidebar atau upload dokumen baru untuk melihat preview.
        </p>
      </section>
    )
  }

  return (
    <section className="card flex flex-col p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="truncate text-[22px] font-medium">{document.filename}</h2>
          <p className="mt-1 text-[13px] text-txt-secondary">
            Doc ID: {document.id} <span className="mx-1 text-txt-muted">|</span> Uploaded: {formatDate(document.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-1">
          {toolbarIcons.map(({ label, Icon }) => (
            <button
              key={label}
              aria-label={label}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-txt-secondary transition-colors hover:bg-bg-elevated hover:text-primary"
            >
              <Icon size={20} strokeWidth={1.5} />
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-1 items-center justify-center rounded-xl bg-bg-base p-4">
        {document.thumbnailKey ? (
          <img
            src={document.thumbnailKey}
            alt={`Preview ${document.filename}`}
            className="max-h-[420px] rounded-sm bg-white object-contain shadow-lg"
          />
        ) : (
          <p className="text-[13px] text-txt-muted">
            {document.status === 'PROCESSING' || document.status === 'UPLOADED'
              ? 'Thumbnail akan tersedia setelah dokumen selesai diproses.'
              : 'Thumbnail tidak tersedia.'}
          </p>
        )}
      </div>
    </section>
  )
}
