import { create } from 'zustand'

interface WorkspaceState {
  isOpen: boolean
  activeTab: 'chat' | 'details' | 'activity'
  toggle: () => void
  open: () => void
  close: () => void
  setTab: (tab: WorkspaceState['activeTab']) => void
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  isOpen: true,
  activeTab: 'chat',
  toggle: () => set((s) => ({ isOpen: !s.isOpen })),
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  setTab: (tab) => set({ activeTab: tab }),
}))
