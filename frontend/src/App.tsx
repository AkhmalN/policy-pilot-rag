import { useCallback, useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import DocumentViewer from './components/DocumentViewer'
import MetadataCard from './components/MetadataCard'
import ProcessingStats from './components/ProcessingStats'
import ChatPanel from './components/ChatPanel'
import { listDocuments, type DocumentItem } from './lib/api'

function App() {
  const [documents, setDocuments] = useState<DocumentItem[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      const res = await listDocuments(1, 10)
      setDocuments(res.data)
      setError(null)
    } catch (err) {
      setError((err as Error).message)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    listDocuments(1, 10)
      .then((res) => {
        if (!cancelled) {
          setDocuments(res.data)
          setError(null)
        }
      })
      .catch((err) => {
        if (!cancelled) setError((err as Error).message)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const selected = documents.find((d) => d.id === selectedId) ?? null

  return (
    <div className="flex h-screen overflow-hidden bg-bg-base text-txt">
      <Sidebar
        documents={documents}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onUploaded={refresh}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <div className="flex min-h-0 flex-1 gap-4 overflow-hidden p-4">
          <main className="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto pr-1">
            {error && (
              <div className="card border border-danger/40 p-4 text-sm text-danger">
                Gagal memuat data: {error}
              </div>
            )}
            <DocumentViewer document={selected} />
            <MetadataCard document={selected} />
            <ProcessingStats documents={documents} />
          </main>
          <ChatPanel />
        </div>
      </div>
    </div>
  )
}

export default App
