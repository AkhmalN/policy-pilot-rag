import { X } from 'lucide-react'
import { WORKSPACE_TABS, type WorkspaceTab } from './workspace-tabs'

interface WorkspaceHeaderProps {
  activeTab: WorkspaceTab
  onTabChange: (tab: WorkspaceTab) => void
  onCollapse: () => void
}

export function WorkspaceHeader({ activeTab, onTabChange, onCollapse }: WorkspaceHeaderProps) {
  return (
    <div className="shrink-0 border-b border-border-subtle">
      <div className="flex items-center justify-between px-4 pt-3">
        <h2 className="text-[15px] font-medium">Workspace</h2>
        <button
          onClick={onCollapse}
          aria-label="Close panel"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-txt-secondary hover:bg-bg-elevated hover:text-primary"
        >
          <X size={16} strokeWidth={1.5} />
        </button>
      </div>
      <div className="flex gap-1 px-3 pb-2 pt-2">
        {WORKSPACE_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            aria-current={activeTab === tab.id ? 'true' : undefined}
            className={`flex h-8 items-center rounded-lg px-3 text-[13px] font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-bg-elevated text-txt'
                : 'text-txt-secondary hover:bg-bg-elevated hover:text-txt'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  )
}
