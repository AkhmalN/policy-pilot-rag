import { ChatPanel } from "../../../features/chats/components/chat-panel";
import { HistoryPanel } from "../../../features/chats/components/history-panel";
import { ChatProvider } from "../../../features/chats/context/chat-context";
import { WorkspaceHeader } from "./workspace-header";
import { useWorkspaceStore } from "../../../stores/workspace.store";

export function WorkspacePanel() {
  const isOpen = useWorkspaceStore((s) => s.isOpen);
  const activeTab = useWorkspaceStore((s) => s.activeTab);
  const setTab = useWorkspaceStore((s) => s.setTab);
  const close = useWorkspaceStore((s) => s.close);

  if (!isOpen) return null;

  return (
    <aside className="card hidden h-full w-[360px] shrink-0 flex-col overflow-hidden rounded-none border-y-0 border-r-0 xl:flex">
      <WorkspaceHeader
        activeTab={activeTab}
        onTabChange={setTab}
        onCollapse={close}
      />
      <div className="min-h-0 flex-1 overflow-hidden">
        <ChatProvider>
          {activeTab === "chat" && <ChatPanel />}
          {activeTab === "history" && <HistoryPanel />}
        </ChatProvider>
      </div>
    </aside>
  );
}
