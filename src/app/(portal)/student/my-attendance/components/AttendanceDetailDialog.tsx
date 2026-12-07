"use client"

import {
  AttendanceStatusBadge,
  RfidStatusBadge,
} from "@/components/AttendanceStatusBadge"
import { SmsStatusBadge } from "@/components/SmsStatusBadge"
import { Badge } from "@/components/ui/Badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog"
import { Separator } from "@/components/ui/Separator"
import type { StudentAttendanceRow } from "@/features/attendance/StudentAttendance"
import {
  formatClockTime,
  formatDateValue,
  formatTimestamp,
} from "@/lib/Format"

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium text-pretty">{value}</dd>
    </div>
  )
}

export function AttendanceDetailDialog({
  record,
  onCloseAutoFocus,
  onOpenChange,
}: {
  /** Null closes the dialog; a record opens it for that date. */
  record: StudentAttendanceRow | null
  onCloseAutoFocus: (event: Event) => void
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={Boolean(record)} onOpenChange={onOpenChange}>
      <DialogContent onCloseAutoFocus={onCloseAutoFocus} className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        {record ? (
          <>
            <DialogHeader>
              <DialogTitle>Attendance details</DialogTitle>
              <DialogDescription>
                {record.hasTap ? "Campus taps" : "Calendar status"}
              </DialogDescription>
            </DialogHeader>

            <dl className="grid gap-4 sm:grid-cols-2">
              <DetailRow label="Date" value={formatDateValue(record.date)} />
              <DetailRow label="Campus" value={record.campus} />
              <DetailRow
                label="Time in"
                value={formatClockTime(record.timeIn)}
              />
              <DetailRow
                label="Time out"
                value={formatClockTime(record.timeOut)}
              />
            </dl>

            {record.tapCampus && record.tapCampus !== record.campus && <DetailRow label="Tap campus" value={record.tapCampus} />}
            {record.status === "NoClasses" && <p className="text-sm">No tap needed on this date.</p>}
            {record.status === "OnlineManual" && <p className="text-sm">Check Subject Attendance for confirmation.</p>}
            {record.hasTap && record.recordedStatus && record.status !== record.recordedStatus && <p className="text-sm">Tap status <AttendanceStatusBadge status={record.recordedStatus} /></p>}
            <Separator />

            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                <AttendanceStatusBadge status={record.status} />
                {record.hasTap && <RfidStatusBadge status={record.rfidStatus} />}
                {record.smsStatus ? (
                  <SmsStatusBadge status={record.smsStatus} />
                ) : (
                  <Badge variant="outline">No SMS</Badge>
                )}
              </div>
              <dl className="grid gap-4 sm:grid-cols-2">
                <DetailRow
                  label="Card number"
                  value={record.rfidNumber ?? "—"}
                />
                <DetailRow
                  label="SMS sent"
                  value={formatTimestamp(record.smsSentAt)}
                />
              </dl>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
