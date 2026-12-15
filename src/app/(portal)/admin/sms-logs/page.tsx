import { MoreHorizontalSquare01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@/components/ui/Button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/Dialog"
import type { Metadata } from "next"
import { Suspense } from "react"
import { LoaderCircle } from "lucide-react"
import { CreditsCard } from "./components/CreditsCard"
import { CreditsCardSkeleton } from "./components/CreditsCardSkeleton"
import { EmptySmsLogs } from "./components/EmptySmsLogs"
import { SmsLogPagination } from "./components/SmsLogPagination"
import { redirect, unstable_rethrow } from "next/navigation"
import { requireRole } from "@/features/auth/Server"
import { deliveryResultLabel, parseSmsLogQuery, smsLogPageUrl, smsStatusLabel, type SmsLogParams } from "@/features/sms-logs/Query"
import { fetchSmsLogs } from "@/services/sms/Logs"
import { DataErrorCard } from "@/components/DataErrorCard"
import { LiveRefresh } from "@/components/LiveRefresh"
import { Badge } from "@/components/ui/Badge"
import { Card, CardContent } from "@/components/ui/Card"
import { SmsLogFilters } from "./components/SmsLogFilters"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"
import { formatDateValue, formatTimestamp } from "@/lib/Format"

export const metadata: Metadata = { title: "SMS logs" }
export const dynamic = "force-dynamic"

export default async function SmsLogsPage({ searchParams }: { searchParams: Promise<SmsLogParams> }) {
  await requireRole("admin")
  const query = parseSmsLogQuery(await searchParams)
  let result
  try { result = await fetchSmsLogs(query) }
  catch (error) { unstable_rethrow(error) }
  if (result && query.page > result.pageCount) redirect(smsLogPageUrl(query, result.pageCount))

  return <div className="@container/main flex min-w-0 flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
    <LiveRefresh channel="live-admin-sms-logs" tables={["sms_notifications", "students", "attendance_records", "rfid_cards"]} />
    <div className="space-y-1">
      <h1 className="text-2xl font-semibold tracking-tight">SMS logs</h1>
      <p className="text-sm text-muted-foreground text-pretty">Track guardian SMS notifications. All times use Philippine time (PHT).</p>
    </div>
    <Suspense fallback={<div role="status" aria-label="Loading SMS credits"><CreditsCardSkeleton /></div>}>
      <CreditsCard />
    </Suspense>
    {!result ? <DataErrorCard title="SMS logs could not be loaded" message="Try again. If logs still fail, contact your administrator." /> : <Card className="min-w-0"><CardContent className="group/logs space-y-4">
      <SmsLogFilters query={query} />
      <div className="space-y-1 text-sm text-muted-foreground">
        <p className="tabular-nums">{result.count.toLocaleString()} matching notifications</p>
        <p>Sent means the SMS provider accepted the message, not that the phone received it. Pending may mean the result is unknown.</p>
      </div>
      <div className="relative">
      {result.rows.length ? <div className="overflow-hidden rounded-lg border"><Table aria-label="SMS notification logs">
        <TableHeader><TableRow className="bg-muted/50">{["Name / Student ID", "RFID number", "Recipient number", "SMS status", "Created", "Sent", "Details"].map(label => <TableHead scope="col" className="whitespace-normal" key={label}>{label}</TableHead>)}</TableRow></TableHeader>
        <TableBody>{result.rows.map(row => <TableRow key={row.id}>
          <TableCell className="max-w-64 whitespace-normal break-words"><p className="font-medium">{row.student?.full_name ?? "Student unavailable"}</p><p className="text-xs text-muted-foreground">{row.student?.student_id ?? "—"}</p></TableCell>
          <TableCell className="whitespace-normal break-all font-mono text-xs">{row.attendance?.card?.rfid_number ?? "—"}</TableCell>
          <TableCell className="whitespace-normal break-all tabular-nums">{row.parent_contact_number}</TableCell>
          <TableCell><Badge variant={row.sms_status === "Failed" ? "destructive" : row.sms_status === "Sent" ? "secondary" : "outline"}>{smsStatusLabel(row.sms_status)}</Badge></TableCell>
          <TableCell className="whitespace-normal text-xs tabular-nums">{formatTimestamp(row.created_at)}</TableCell>
          <TableCell className="whitespace-normal text-xs tabular-nums">{formatTimestamp(row.sent_at)}</TableCell>
          <TableCell><Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="size-11" aria-label={`View details for SMS #${row.id}`}>
                <HugeiconsIcon icon={MoreHorizontalSquare01Icon} aria-hidden="true" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85dvh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>SMS details</DialogTitle>
                <DialogDescription>SMS #{row.id} ? Attendance #{row.attendance_id}</DialogDescription>
              </DialogHeader>
              <div className="min-w-0 space-y-2 break-words text-sm">
                <p className="whitespace-pre-wrap">{row.message}</p>
                <p><strong>Delivery result:</strong> {deliveryResultLabel(row.delivery_result, row.delivery_enabled)}</p>
                <p><strong>Attempt started:</strong> {formatTimestamp(row.delivery_started_at)}</p>
                <p><strong>Provider message ID:</strong> {row.provider_message_id ?? "—"}</p>
                <p><strong>Attendance date:</strong> {formatDateValue(row.attendance?.attendance_date)}</p>
                <p><strong>Campus:</strong> {row.attendance?.campus ?? "—"}</p>
              </div>
            </DialogContent>
          </Dialog></TableCell>
        </TableRow>)}</TableBody>
      </Table></div> : <EmptySmsLogs />}
        <div role="status" aria-label="Loading SMS logs" className="absolute inset-0 hidden place-items-center rounded-lg bg-card/90 group-has-[form[aria-busy=true]]/logs:grid">
          <LoaderCircle aria-hidden="true" className="size-6 motion-safe:animate-spin" />
        </div>
      </div>
      {result.count > 0 && <SmsLogPagination query={query} pageCount={result.pageCount} />}
    </CardContent></Card>}
  </div>
}
