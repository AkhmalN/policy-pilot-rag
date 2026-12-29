import { useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { CenterContent } from '../components/layout/center-content'
import { PageHeader } from '../components/layout/top-bar'
import { ErrorState } from '../components/common/error-state'
import { LoadingState } from '../components/common/loading'
import { EmptyState } from '../components/common/empty-state'
import { MAX_UPLOAD_SIZE_MB } from '../config/app.config'
import { useDocuments, useUploadDocument } from '../features/documents/hooks/use-documents'
import { STATUS_DOT, STATUS_LABEL } from '../features/documents/utils/document.utils'
import { formatBytes, formatDate } from '../lib/utils'
import type { DocumentItem } from '../features/documents/types/document.types'

const PAGE_SIZE = 10

export function DocumentsPage({
  onSelect,
}: {
  onSelect: (id: string) => void
}) {
  const [page, setPage] = useState(1)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const upload = useUploadDocument()
  const [uploadError, setUploadError] = useState<string | null>(null)

  const { data, isLoading, error } = useDocuments({
    page,
    size: PAGE_SIZE,
    orderBy: 'desc',
  })

  const meta = data?.meta

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > MAX_UPLOAD_SIZE_MB * 1024 * 1024) {
      setUploadError(`Ukuran file melebihi batas ${MAX_UPLOAD_SIZE_MB} MB.`)
      return
    }
    setUploadError(null)
    upload.mutate(file, {
      onError: (err) => setUploadError(err.message),
    })
  }

  return (
    <CenterContent>
      <PageHeader
        title="My Documents"
        description="All uploaded documents and their processing status."
        actions={
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={upload.isPending}
              aria-label="Upload document"
              className="accent-gradient flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-white transition-all hover:brightness-110 disabled:opacity-50"
            >
              <Plus size={16} strokeWidth={2} />
              Upload Document
            </button>
          </>
        }
      />
      {uploadError && (
        <p className="mt-2 rounded-lg bg-danger/10 px-2 py-1 text-[12px] text-danger">
          {uploadError}
        </p>
      )}
      {upload.isPending && (
        <p className="mt-2 text-[12px] text-txt-muted">Mengunggah…</p>
      )}
      {error && <ErrorState message={error.message} />}
      {isLoading ? (
        <LoadingState label="Memuat dokumen…" />
      ) : (data?.data.length ?? 0) === 0 ? (
        <section className="card">
          <EmptyState
            title="Belum ada dokumen"
            description="Upload dokumen pertama Anda melalui tombol Upload Document di atas."
          />
        </section>
      ) : (
        <section className="card overflow-hidden">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-border-subtle text-txt-secondary">
                <th className="px-4 py-3 font-medium">Filename</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Size</th>
                <th className="px-4 py-3 font-medium">Uploaded</th>
              </tr>
            </thead>
            <tbody>
              {data!.data.map((doc: DocumentItem) => (
                <tr
                  key={doc.id}
                  onClick={() => onSelect(doc.id)}
                  className="cursor-pointer border-b border-border-subtle/60 transition-colors last:border-0 hover:bg-bg-elevated"
                >
                  <td className="max-w-[280px] truncate px-4 py-3 font-medium">{doc.filename}</td>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${STATUS_DOT[doc.status]}`} />
                      {STATUS_LABEL[doc.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-txt-secondary">{formatBytes(doc.size)}</td>
                  <td className="px-4 py-3 text-txt-secondary">{formatDate(doc.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border-subtle px-4 py-3 text-[13px] text-txt-secondary">
              <span>
                Page {meta.currentPage} of {meta.totalPages} · {meta.totalItems} documents
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={meta.currentPage <= 1}
                  className="rounded-lg border border-border-subtle px-3 py-1 transition-colors hover:bg-bg-elevated disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(meta!.totalPages, p + 1))}
                  disabled={meta.currentPage >= meta.totalPages}
                  className="rounded-lg border border-border-subtle px-3 py-1 transition-colors hover:bg-bg-elevated disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </CenterContent>
  )
}
