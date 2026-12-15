export function EmptySmsLogs() {
  return (
    <div className="rounded-lg border border-dashed py-12 text-center">
      <h2 className="font-medium">No matching SMS logs</h2>
      <p className="mt-1 text-sm text-muted-foreground">Change the search or filters to find recorded notifications.</p>
    </div>
  )
}
