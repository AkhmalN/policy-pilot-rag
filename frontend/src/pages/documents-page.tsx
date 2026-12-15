import { useState } from 'react'
import { CenterContent } from '../components/layout/center-content'
import { PageHeader } from '../components/layout/top-bar'
import { ErrorState } from '../components/common/error-state'
import { LoadingState } from '../components/common/loading'
import { EmptyState } from '../components/common/empty-state'
import { useDocumentsWithPolling } from '../features/documents/hooks/use-documents'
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
  const { data, isLoading, error } = useDocumentsWithPolling({
    page,
    size: PAGE_SIZE,
    orderBy: 'desc',
  })

  const meta = data?.meta

  return (
    <CenterContent>
      <PageHeader
        title="My Documents"
        description="All uploaded documents and their processing status."
      />
      {error && <ErrorState message={error.message} />}
      {isLoading ? (
        <LoadingState label="Memuat dokumen…" />
      ) : (data?.data.length ?? 0) === 0 ? (
        <section className="card">
          <EmptyState
            title="Belum ada dokumen"
            description="Upload dokumen pertama Anda melalui tombol + di sidebar."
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
