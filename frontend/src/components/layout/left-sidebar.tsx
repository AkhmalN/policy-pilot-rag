import { LogOut, LayoutDashboard, FileText, Search, Zap, Users, Settings } from 'lucide-react'
import { NAV_ITEMS, type NavItem } from '../../config/navigation'
import { APP_NAME } from '../../config/app.config'
import { DocumentList } from '../../features/documents/components/document-list'
import type { DocumentItem } from '../../features/documents/types/document.types'
import type { LucideIcon } from 'lucide-react'

const NAV_ICONS: Record<string, LucideIcon> = {
  '/': LayoutDashboard,
  '/documents': FileText,
  '/search': Search,
  '/ai-tools': Zap,
  '/teams': Users,
  '/settings': Settings,
}

interface LeftSidebarProps {
  activePath: string
  onNavigate: (path: string) => void
  documents: DocumentItem[]
  selectedId: string | null
  onSelectDocument: (id: string) => void
}

export function LeftSidebar({
  activePath,
  onNavigate,
  documents,
  selectedId,
  onSelectDocument,
}: LeftSidebarProps) {
  return (
    <aside className="hidden w-60 shrink-0 flex-col justify-between overflow-y-auto border-r border-border-subtle bg-bg-surface p-4 md:flex">
      <div>
        <div className="mb-6 flex items-center gap-2 px-2">
          <div className="accent-gradient flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold text-white">A</div>
          <span className="text-lg font-semibold">{APP_NAME}</span>
        </div>

        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map((item: NavItem) => {
            const isActive = activePath === item.path
            return (
              <button
                key={item.path}
                onClick={() => onNavigate(item.path)}
                aria-current={isActive ? 'page' : undefined}
                title={item.placeholder ? `${item.label} (coming soon)` : undefined}
                className={`flex h-12 items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition-colors duration-150 ${
                  isActive
                    ? 'glow bg-[linear-gradient(135deg,rgba(34,211,238,0.12),rgba(59,130,246,0.12))] text-txt'
                    : 'text-txt-secondary hover:bg-bg-elevated hover:text-txt'
                }`}
              >
                {(() => {
                  const Icon = NAV_ICONS[item.path] ?? LayoutDashboard
                  return <Icon size={20} strokeWidth={1.5} />
                })()}
                {item.label}
                {item.placeholder && (
                  <span className="ml-auto rounded-md border border-border-subtle px-1.5 py-0.5 text-[10px] text-txt-muted">
                    soon
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="mt-6">
          <DocumentList documents={documents} selectedId={selectedId} onSelect={onSelectDocument} />
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-border-subtle pt-4">
        <button aria-label="Log out" className="flex h-9 w-9 items-center justify-center rounded-lg text-txt-muted hover:bg-bg-elevated hover:text-primary">
          <LogOut size={18} strokeWidth={1.5} />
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
