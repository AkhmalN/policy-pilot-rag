import { useRef, useState } from 'react'
import { uploadDocument, type DocumentItem, type DocumentStatus } from '../lib/api'

const navItems = [
  { label: 'Dashboard', icon: 'M3 12l9-9 9 9M5 10v10a1 1 0 001 1h4v-6h4v6h4a1 1 0 001-1V10' },
  { label: 'My Documents', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
  { label: 'Search', icon: 'M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z' },
  { label: 'AI Tools', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
  { label: 'Teams', icon: 'M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-1.13a4 4 0 10-4-6.93M16 3.13a4 4 0 010 7.75' },
  { label: 'Settings', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z' },
]

function NavIcon({ path }: { path: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {path.split(' M').map((d, i) => (
        <path key={i} d={i === 0 ? d : 'M' + d} />
      ))}
    </svg>
  )
}

const statusColor: Record<DocumentStatus, string> = {
  UPLOADED: 'bg-txt-muted',
  PROCESSING: 'bg-primary',
  INDEXED: 'bg-success',
  FAILED: 'bg-danger',
}

interface SidebarProps {
  documents: DocumentItem[]
  selectedId: string | null
  onSelect: (id: string) => void
  onUploaded: () => void
}

export default function Sidebar({ documents, selectedId, onSelect, onUploaded }: SidebarProps) {
  const [active, setActive] = useState('Dashboard')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('Ukuran file melebihi batas 10 MB.')
      return
    }
    setUploading(true)
    setUploadError(null)
    try {
      await uploadDocument(file)
      onUploaded()
    } catch (err) {
      setUploadError((err as Error).message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <aside className="hidden w-60 shrink-0 flex-col justify-between border-r border-border-subtle bg-bg-surface p-4 md:flex">
      <div>
        <div className="mb-6 flex items-center gap-2 px-2">
          <div className="accent-gradient flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold text-white">A</div>
          <span className="text-lg font-semibold">PolicyPilot</span>
        </div>

        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = active === item.label
            return (
              <button
                key={item.label}
                onClick={() => setActive(item.label)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex h-12 items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition-colors duration-150 ${
                  isActive
                    ? 'glow bg-[linear-gradient(135deg,rgba(34,211,238,0.12),rgba(59,130,246,0.12))] text-txt'
                    : 'text-txt-secondary hover:bg-bg-elevated hover:text-txt'
                }`}
              >
                <NavIcon path={item.icon} />
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="card mt-6 p-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-[13px] font-medium text-txt-secondary">My Documents</span>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              aria-label="Upload document"
              className="flex h-6 w-6 items-center justify-center rounded-lg text-txt-secondary transition-colors hover:bg-bg-elevated hover:text-primary disabled:opacity-50"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={handleFileChange}
          />
          {uploadError && (
            <p className="mt-2 rounded-lg bg-danger/10 px-2 py-1 text-[12px] text-danger">{uploadError}</p>
          )}
          {uploading && (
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
                      className={`h-2 w-2 shrink-0 rounded-full ${statusColor[doc.status]}`}
                      title={doc.status}
                    />
                    <span className="truncate">{doc.filename}</span>
                  </button>
                </li>
              )
            })}
            {documents.length === 0 && !uploading && (
              <li className="px-1 py-1.5 text-[13px] text-txt-muted">Belum ada dokumen</li>
            )}
          </ul>
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-border-subtle pt-4">
        <button aria-label="Log out" className="flex h-9 w-9 items-center justify-center rounded-lg text-txt-muted hover:bg-bg-elevated hover:text-primary">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
          </svg>
        </button>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-bg-elevated text-sm font-semibold text-txt">SJ</div>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-medium">Sarah J.</p>
          <p className="text-[12px] text-txt-muted">Admin</p>
        </div>
      </div>
    </aside>
  )
}
