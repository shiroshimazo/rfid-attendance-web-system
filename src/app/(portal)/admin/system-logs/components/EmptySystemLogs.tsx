export function EmptySystemLogs({ hasFilters = false }: { hasFilters?: boolean }) {
  return (
    <div className="rounded-lg border border-dashed py-12 text-center">
      <h2 className="font-medium">{hasFilters ? "No matching activity" : "No logs selected"}</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {hasFilters ? "Try another search or change the filters." : "Search or apply a filter to view system logs."}
      </p>
    </div>
  )
}
