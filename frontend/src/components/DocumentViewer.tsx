import type { DocumentItem } from '../lib/api'

const toolbarIcons = [
  { label: 'Zoom in', d: 'M21 21l-4.35-4.35M11 8v6M8 11h6M17 11a6 6 0 11-12 0 6 6 0 0112 0z' },
  { label: 'Fit page', d: 'M4 8V6a2 2 0 012-2h2M16 4h2a2 2 0 012 2v2M20 16v2a2 2 0 01-2 2h-2M8 20H6a2 2 0 01-2-2v-2' },
  { label: 'Download', d: 'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3' },
  { label: 'Share', d: 'M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13' },
]

export default function DocumentViewer({ document }: { document: DocumentItem | null }) {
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

  const uploaded = new Date(document.createdAt).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return (
    <section className="card flex flex-col p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="truncate text-[22px] font-medium">{document.filename}</h2>
          <p className="mt-1 text-[13px] text-txt-secondary">
            Doc ID: {document.id} <span className="mx-1 text-txt-muted">|</span> Uploaded: {uploaded}
          </p>
        </div>
        <div className="flex items-center gap-1">
          {toolbarIcons.map((icon) => (
            <button
              key={icon.label}
              aria-label={icon.label}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-txt-secondary transition-colors hover:bg-bg-elevated hover:text-primary"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={icon.d} />
              </svg>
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
