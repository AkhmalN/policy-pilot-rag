import { useState } from 'react'
import { LeftSidebar } from './components/layout/left-sidebar'
import { TopBar } from './components/layout/top-bar'
import { WorkspacePanel } from './components/layout/right-workspace/workspace-panel'
import { FloatingChatButton } from './components/layout/floating-chat-button'
import { DashboardPage } from './pages/dashboard-page'
import { DocumentsPage } from './pages/documents-page'
import { PlaceholderPage } from './pages/placeholder-page'
import { useDocumentsWithPolling } from './features/documents/hooks/use-documents'
import { NAV_ITEMS } from './config/navigation'

const DEFAULT_QUERY = { page: 1, size: 10, orderBy: 'desc' as const }

function App() {
  const [activePath, setActivePath] = useState('/')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const { data, isLoading, error } = useDocumentsWithPolling(DEFAULT_QUERY)
  const documents = data?.data ?? []
  const selected = documents.find((d) => d.id === selectedId) ?? null

  const activeNav = NAV_ITEMS.find((item) => item.path === activePath)

  return (
    <div className="flex h-dvh overflow-hidden bg-bg-base text-txt">
      <LeftSidebar
        activePath={activePath}
        onNavigate={setActivePath}
        documents={documents}
        selectedId={selectedId}
        onSelectDocument={setSelectedId}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        {activePath === '/' && (
          <DashboardPage
            documents={documents}
            isLoading={isLoading}
            error={error?.message ?? null}
            selected={selected}
          />
        )}
        {activePath === '/documents' && <DocumentsPage onSelect={setSelectedId} />}
        {activePath !== '/' && activePath !== '/documents' && (
          <PlaceholderPage title={activeNav?.label ?? 'Page'} />
        )}
      </div>

      <WorkspacePanel
        documentTitle={selected?.filename ?? null}
        documentStatus={selected?.status ?? null}
        documentId={selected?.id ?? null}
      />
      <FloatingChatButton />
    </div>
  )
}

export default App
