export function ErrorState({ message }: { message: string }) {
  return (
    <div className="card border border-danger/40 p-4 text-sm text-danger">
      Gagal memuat data: {message}
    </div>
  )
}
