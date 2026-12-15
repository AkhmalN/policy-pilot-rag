import { useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { MAX_UPLOAD_SIZE_MB } from '../../../config/app.config'
import { useUploadDocument } from '../hooks/use-documents'
import { STATUS_DOT } from '../utils/document.utils'
import type { DocumentItem } from '../types/document.types'

interface DocumentListProps {
  documents: DocumentItem[]
  selectedId: string | null
  onSelect: (id: string) => void
}

export function DocumentList({ documents, selectedId, onSelect }: DocumentListProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const upload = useUploadDocument()
  const [error, setError] = useState<string | null>(null)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > MAX_UPLOAD_SIZE_MB * 1024 * 1024) {
      setError(`Ukuran file melebihi batas ${MAX_UPLOAD_SIZE_MB} MB.`)
      return
    }
    setError(null)
    upload.mutate(file, {
      onError: (err) => setError(err.message),
    })
  }

  return (
    <div className="card p-3">
      <div className="flex items-center justify-between px-1">
        <span className="text-[13px] font-medium text-txt-secondary">My Documents</span>
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={upload.isPending}
          aria-label="Upload document"
          className="flex h-6 w-6 items-center justify-center rounded-lg text-txt-secondary transition-colors hover:bg-bg-elevated hover:text-primary disabled:opacity-50"
        >
          <Plus size={14} strokeWidth={2} />
        </button>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={handleFileChange}
      />
      {error && (
        <p className="mt-2 rounded-lg bg-danger/10 px-2 py-1 text-[12px] text-danger">{error}</p>
      )}
      {upload.isPending && (
        <p className="mt-2 px-1 text-[12px] text-txt-muted">Mengunggah…</p>
      )}
      <ul className="mt-1 flex flex-col gap-1">
        {documents.map((doc) => {
          const isSelected = doc.id === selectedId
          return (
            <li key={doc.id}>
              <button
                onClick={() => onSelect(doc.id)}
                aria-current={isSelected ? 'true' : undefined}
                className={`flex w-full items-center gap-2 rounded-lg px-1 py-1.5 text-left text-[13px] ${
                  isSelected
                    ? 'bg-bg-elevated text-txt'
                    : 'text-txt-secondary hover:bg-bg-elevated hover:text-txt'
                }`}
              >
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[doc.status]}`}
                  title={doc.status}
                />
                <span className="truncate">{doc.filename}</span>
              </button>
            </li>
          )
        })}
        {documents.length === 0 && !upload.isPending && (
          <li className="px-1 py-1.5 text-[13px] text-txt-muted">Belum ada dokumen</li>
        )}
      </ul>
    </div>
  )
}
