import type { ReactNode } from "react";
import { Bell, ChevronDown, Search } from "lucide-react";

export function TopBar() {
  return (
    <header
      className="flex shrink-0 items-center justify-end gap-3 border-b border-border-subtle bg-bg-surface px-4 
    mx-[20%] py-4 rounded-b-2xl"
    >
      <button
        aria-label="Search"
        className="flex h-10 w-10 items-center justify-center rounded-xl text-txt-secondary transition-colors hover:bg-bg-elevated hover:text-primary"
      >
        <Search size={20} strokeWidth={1.5} />
      </button>
      <button
        aria-label="Notifications"
        className="relative flex h-10 w-10 items-center justify-center rounded-xl text-txt-secondary transition-colors hover:bg-bg-elevated hover:text-primary"
      >
        <Bell size={20} strokeWidth={1.5} />
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-danger" />
      </button>
      <button aria-label="Account menu" className="flex items-center gap-1">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-bg-elevated text-sm font-semibold">
          SJ
        </span>
        <ChevronDown size={14} strokeWidth={2} className="text-txt-muted" />
      </button>
    </header>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h1 className="text-xl font-semibold">{title}</h1>
        {description && (
          <p className="mt-1 text-[13px] text-txt-secondary">{description}</p>
        )}
      </div>
      {actions}
    </div>
  );
}
