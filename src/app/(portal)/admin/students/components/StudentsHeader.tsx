export function StudentsHeader({ loading = false }: { loading?: boolean }) {
  const placeholder = loading
    ? "rounded-md bg-accent text-transparent motion-safe:animate-pulse"
    : undefined

  return (
    <div className="flex flex-wrap items-end justify-between gap-3" aria-hidden={loading}>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-balance">
          <span className={placeholder}>Students</span>
        </h1>
        <p className="text-sm text-muted-foreground text-pretty">
          <span className={placeholder}>Manage student accounts, class details, and RFID cards.</span>
        </p>
      </div>
    </div>
  )
}
