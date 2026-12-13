export default function TopBar() {
  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border-subtle bg-bg-surface px-4">
      <button
        aria-label="Go back"
        className="flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle text-txt-secondary transition-colors hover:border-primary hover:text-primary"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19 12H5m7-7l-7 7 7 7" />
        </svg>
      </button>
      <h1 className="text-2xl font-medium">PolicyPilot</h1>

      <div className="ml-auto hidden items-center divide-x divide-border-subtle rounded-xl border border-border-subtle px-3 py-2 text-[13px] lg:flex">
        <span className="pr-3 text-txt-muted">
          Workspace: <span className="font-medium text-txt">Alpha</span>
        </span>
        <span className="pl-3 text-txt-muted">
          Project: <span className="font-medium text-txt">Security Audit Q3</span>
        </span>
      </div>

      <button aria-label="Search" className="flex h-10 w-10 items-center justify-center rounded-xl text-txt-secondary transition-colors hover:bg-bg-elevated hover:text-primary">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
      </button>
      <button aria-label="Notifications" className="relative flex h-10 w-10 items-center justify-center rounded-xl text-txt-secondary transition-colors hover:bg-bg-elevated hover:text-primary">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
        </svg>
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-danger" />
      </button>
      <button aria-label="Account menu" className="flex items-center gap-1">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-bg-elevated text-sm font-semibold">SJ</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-txt-muted" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
    </header>
  )
}
