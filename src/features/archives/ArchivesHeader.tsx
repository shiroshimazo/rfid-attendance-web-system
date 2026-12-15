export function ArchivesHeader({ loading = false }: { loading?: boolean }) {
  const title = "Archives"
  const description = "Find and restore archived records. Attendance history stays available in reports."

  return (
    <div className="space-y-1">
      <h1 className="text-2xl font-semibold tracking-tight">
        {loading ? <span className="block w-fit rounded-md bg-accent text-transparent">{title}</span> : title}
      </h1>
      <p className="text-sm text-muted-foreground">
        {loading ? <span className="block w-fit rounded-md bg-accent text-transparent">{description}</span> : description}
      </p>
    </div>
  )
}
