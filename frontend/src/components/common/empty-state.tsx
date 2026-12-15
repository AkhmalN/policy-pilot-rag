export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center p-10 text-center">
      <p className="text-lg font-medium">{title}</p>
      {description && <p className="mt-1 text-[13px] text-txt-secondary">{description}</p>}
    </div>
  )
}
