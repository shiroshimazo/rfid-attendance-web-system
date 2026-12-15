import { Archive } from "lucide-react"

export function EmptyArchives({ label, searching = false }: { label: string; searching?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-12 text-center">
      <Archive aria-hidden className="size-8 text-muted-foreground" />
      <h2 className="font-medium">{searching ? "No matching records" : `No archived ${label.toLowerCase()}`}</h2>
      <p className="text-sm text-muted-foreground">{searching ? "Try another name, ID or section." : "Archived records appear here."}</p>
    </div>
  )
}
