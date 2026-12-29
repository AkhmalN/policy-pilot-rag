import type { ReactNode } from "react";

export function CenterContent({ children }: { children: ReactNode }) {
  return (
    <main className="min-w-0 flex-1 overflow-y-auto p-4">
      <div className="mx-auto flex max-w-full flex-col gap-4">{children}</div>
    </main>
  );
}
