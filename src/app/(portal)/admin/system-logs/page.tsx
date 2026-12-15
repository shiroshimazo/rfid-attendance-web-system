import { MoreHorizontalSquare01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/Dialog"
import { LogPagination } from "./components/LogPagination"
import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { requireRole } from "@/features/auth/Server"
import { fetchSystemLogs } from "@/services/audit/Directory"
import { logLabel, logPageUrl, parseLogQuery, type LogParams } from "@/features/system-logs/Query"
import { DataErrorCard } from "@/components/DataErrorCard"
import { LiveRefresh } from "@/components/LiveRefresh"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { Card, CardContent } from "@/components/ui/Card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"
import { formatTimestamp } from "@/lib/Format"

import { LogTableSkeleton } from "./components/LogTableSkeleton"
import { LogFilters } from "./components/LogFilters"

export const metadata: Metadata = { title: "System logs" }
export const dynamic = "force-dynamic"

export default async function SystemLogsPage({ searchParams }: { searchParams: Promise<LogParams> }) {
  await requireRole("admin")
  const query = parseLogQuery(await searchParams)
  const hasFilters = query.search.length > 0 || query.entity !== "all" || query.outcome !== "all" || Boolean(query.from)
  let result
  let loadError = ""
  if (hasFilters) {
    try { result = await fetchSystemLogs(query) }
    catch { loadError = "Try again later." }
  }
  if (result && query.page > result.pageCount) redirect(logPageUrl(query, result.pageCount))
  return <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
    {hasFilters && <LiveRefresh channel="live-admin-system-logs" tables={["system_logs"]} />}
    <div className="space-y-1">
      <h1 className="text-2xl font-semibold tracking-tight">System logs</h1>
      <p className="text-sm text-muted-foreground">Track system changes and results in Philippine time (PHT). Records start when logging is enabled.</p>
    </div>
    <Card className="min-w-0"><CardContent className="space-y-4">
      <LogFilters key={JSON.stringify(query)} query={query}>
        {!hasFilters ? <LogTableSkeleton /> : loadError ? <DataErrorCard title="System logs could not be loaded" message={loadError} /> : result && <>
          {result.rows.length ? <div className="overflow-hidden rounded-lg border [&_[data-slot=table-container]]:[scrollbar-width:none] [&_[data-slot=table-container]::-webkit-scrollbar]:hidden"><Table
            aria-label="System activity logs"
            className="[&_[data-slot=table-cell-content]]:max-h-none [&_[data-slot=table-cell-content]]:overflow-visible"
          >
            <TableHeader><TableRow><TableHead>Time</TableHead><TableHead>Actor</TableHead><TableHead>Activity</TableHead><TableHead>Record</TableHead><TableHead>Result</TableHead><TableHead>Details</TableHead></TableRow></TableHeader>
            <TableBody>{result.rows.map(log => <TableRow key={log.id}>
              <TableCell className="whitespace-normal text-xs tabular-nums">{formatTimestamp(log.created_at)}</TableCell>
              <TableCell className="max-w-64 whitespace-normal break-words"><p className="font-medium">{log.actor_name}</p><p className="text-xs text-muted-foreground">{logLabel(log.actor_role)}</p></TableCell>
              <TableCell className="whitespace-normal"><p>{logLabel(log.event)}</p><p className="text-xs text-muted-foreground">{logLabel(log.source)}</p></TableCell>
              <TableCell className="max-w-56 whitespace-normal break-words"><p>{logLabel(log.entity)}</p><p className="break-all text-xs text-muted-foreground">{log.record_id ?? "?"}</p></TableCell>
              <TableCell><Badge variant={log.outcome === "success" ? "secondary" : "destructive"}>{logLabel(log.outcome)}</Badge></TableCell>
              <TableCell><Dialog>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="size-11" aria-label={`View details for log #${log.id}`}>
                    <HugeiconsIcon icon={MoreHorizontalSquare01Icon} aria-hidden="true" />
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle className="text-xl">Log details</DialogTitle>
                    <DialogDescription>Log #{log.id} ({logLabel(log.event)})</DialogDescription>
                  </DialogHeader>
                  <pre className="max-h-[60dvh] min-w-0 overflow-auto whitespace-pre-wrap break-words rounded bg-muted p-3 text-xs">{JSON.stringify(log.details, null, 2)}</pre>
                </DialogContent>
              </Dialog></TableCell>
            </TableRow>)}</TableBody>
          </Table></div> : <div className="rounded-lg border border-dashed py-12 text-center"><h2 className="font-medium">No matching activity</h2><p className="mt-1 text-sm text-muted-foreground">Try another date range or clear the filters.</p></div>}
          <LogPagination query={query} pageCount={result.pageCount} />
        </>}
      </LogFilters>
    </CardContent></Card>
  </div>
}
