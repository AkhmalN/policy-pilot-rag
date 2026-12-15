import { MessageCircle } from 'lucide-react'
import { useWorkspaceStore } from '../../stores/workspace.store'

/** Floating button shown when the right workspace is collapsed. */
export function FloatingChatButton() {
  const isOpen = useWorkspaceStore((s) => s.isOpen)
  const open = useWorkspaceStore((s) => s.open)

  if (isOpen) return null

  return (
    <button
      onClick={open}
      aria-label="Open workspace"
      title="Open workspace"
      className="accent-gradient fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg transition-transform hover:brightness-110 hover:scale-105 active:scale-95"
    >
      <MessageCircle size={24} strokeWidth={1.8} />
    </button>
  )
}
