export type WorkspaceTab = 'chat' | 'details' | 'activity'

export const WORKSPACE_TABS: { id: WorkspaceTab; label: string }[] = [
  { id: 'chat', label: 'Chat' },
  { id: 'details', label: 'Details' },
  { id: 'activity', label: 'Activity' },
]
