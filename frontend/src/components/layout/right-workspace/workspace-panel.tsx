import { ChatPanel } from '../../../features/chats/components/chat-panel'
import { DetailsPanel } from './panels/details-panel'
import { ActivityPanel } from './panels/activity-panel'
import { WorkspaceHeader } from './workspace-header'
import { useWorkspaceStore } from '../../../stores/workspace.store'

interface WorkspacePanelProps {
  documentTitle: string | null
  documentStatus: string | null
  documentId: string | null
}

export function WorkspacePanel({
  documentTitle,
  documentStatus,
  documentId,
}: WorkspacePanelProps) {
  const isOpen = useWorkspaceStore((s) => s.isOpen)
  const activeTab = useWorkspaceStore((s) => s.activeTab)
  const setTab = useWorkspaceStore((s) => s.setTab)
  const close = useWorkspaceStore((s) => s.close)

  if (!isOpen) return null

  return (
    <aside className="card hidden h-full w-[360px] shrink-0 flex-col overflow-hidden rounded-none border-y-0 border-r-0 xl:flex">
      <WorkspaceHeader activeTab={activeTab} onTabChange={setTab} onCollapse={close} />
      <div className="min-h-0 flex-1 overflow-hidden">
        {activeTab === 'chat' && <ChatPanel />}
        {activeTab === 'details' && (
          <DetailsPanel title={documentTitle} status={documentStatus} docId={documentId} />
        )}
        {activeTab === 'activity' && <ActivityPanel />}
      </div>
    </aside>
  )
}
