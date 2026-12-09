"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Ban, Eye, MoreHorizontal, Pencil, RotateCcw, Send, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/AlertDialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/DropdownMenu"
import { gooeyToast } from "@/components/ui/GoeyToaster"
import { publishCalendarEntryAction, republishCalendarEntryAction, cancelCalendarEntryAction, deleteCalendarDraftAction, previewCalendarRecipientsAction } from "@/features/calendar/Actions"
import { calendarLifecycleOptions } from "@/features/calendar/Form"
import { calendarLabels } from "@/features/calendar/AdminView"
import type { CalendarEntryRow, RecipientCountRow } from "@/services/calendar/Query"
import { EntryFormDialog } from "./EntryFormDialog"
import { loadRecipientPreview, RecipientPreviewResultDialog } from "./DeliveryControls"

const operations = {
  publish: { label: "Publish", action: publishCalendarEntryAction },
  republish: { label: "Republish", action: republishCalendarEntryAction },
  cancel: { label: "Cancel announcement", action: cancelCalendarEntryAction },
  delete: { label: "Delete draft", action: deleteCalendarDraftAction },
}

export function EntryActions({ entry, today, campuses }: { entry: CalendarEntryRow; today: string; campuses: string[] }) {
  const options = calendarLifecycleOptions(entry)
  const [editOpen, setEditOpen] = React.useState(false)
  const [lifecycleOperation, setLifecycleOperation] = React.useState<keyof typeof operations | null>(null)
  const [previewResult, setPreviewResult] = React.useState<{ message: string; failed: boolean } | null>(null)
  const primaryOperation = options.find(operation => operation !== "delete")
  const hasDelete = options.some(option => option === "delete")
  async function previewRecipients() {
    setPreviewResult({ message: "Loading recipients…", failed: false })
    setPreviewResult(await loadRecipientPreview(entry.id))
  }
  return <div role="group" className="flex flex-wrap items-center gap-2" aria-label={`Actions for ${entry.title}`}>
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={`More actions for ${entry.title}`}><MoreHorizontal aria-hidden /></Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel className="max-w-64 truncate">{entry.title}</DropdownMenuLabel>
        <DropdownMenuItem aria-label={`Edit: ${entry.title}`} onSelect={() => setEditOpen(true)}><Pencil aria-hidden />Edit announcement</DropdownMenuItem>
        <DropdownMenuItem aria-label={`Preview recipients: ${entry.title}`} onSelect={() => void previewRecipients()}><Eye aria-hidden />Preview recipients</DropdownMenuItem>
        {primaryOperation ? <DropdownMenuItem aria-label={`${operations[primaryOperation].label}: ${entry.title}`} onSelect={() => setLifecycleOperation(primaryOperation)}>{primaryOperation === "publish" ? <Send aria-hidden /> : primaryOperation === "republish" ? <RotateCcw aria-hidden /> : <Ban aria-hidden />}{operations[primaryOperation].label}</DropdownMenuItem> : null}
        {hasDelete ? <><DropdownMenuSeparator /><DropdownMenuItem variant="destructive" aria-label={`Delete draft: ${entry.title}`} onSelect={() => setLifecycleOperation("delete")}><Trash2 aria-hidden />Delete draft</DropdownMenuItem></> : null}
      </DropdownMenuContent>
    </DropdownMenu>
    <EntryFormDialog entry={entry} date={entry.starts_on} today={today} campuses={campuses} open={editOpen} onOpenChange={setEditOpen} hideTrigger />
    {previewResult ? <RecipientPreviewResultDialog result={previewResult} onClose={() => setPreviewResult(null)} /> : null}
    {lifecycleOperation ? <LifecycleDialog operation={lifecycleOperation} entry={entry} today={today} open onOpenChange={value => { if (!value) setLifecycleOperation(null) }} /> : null}
  </div>
}

function LifecycleDialog({ operation, entry, today, open: controlledOpen, onOpenChange }: { operation: keyof typeof operations; entry: CalendarEntryRow; today: string; open?: boolean; onOpenChange?: (open: boolean) => void }) {
  const [internalOpen, setInternalOpen] = React.useState(false)
  const open = controlledOpen ?? internalOpen
  const [pending, setPending] = React.useState(false)
  const [preview, setPreview] = React.useState<RecipientCountRow | null>(null)
  const [error, setError] = React.useState("")
  const previewRequest = React.useRef(0)
  const router = useRouter()
  const publishing = operation === "publish" || operation === "republish"
  const blockedByDate = publishing && entry.attendance_impact !== "normal" && entry.starts_on < today
  const { label, action } = operations[operation]

  async function loadPreview() {
    const request = ++previewRequest.current
    setPreview(null); setError("")
    try {
      const result = await previewCalendarRecipientsAction(entry.id)
      if (request !== previewRequest.current) return
      if (!result.ok || !result.recipients) setError(result.message)
      else setPreview(result.recipients)
    } catch { if (request === previewRequest.current) setError("Recipients could not be loaded. Try again.") }
  }

  function changeOpen(value: boolean) {
    if (pending) return
    if (controlledOpen === undefined) setInternalOpen(value)
    onOpenChange?.(value); setError(""); setPreview(null)
    if (!value) previewRequest.current++
  }

  function closeDialog() {
    if (controlledOpen === undefined) setInternalOpen(false)
    onOpenChange?.(false)
  }

  async function confirmLifecycle(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault()
    if (pending || blockedByDate || (publishing && !preview)) return
    setPending(true); setError("")
    try {
      const result = await action(entry.id)
      if (!result.ok) { setError(result.message); return }
      gooeyToast.success(result.message)
      closeDialog(); router.refresh()
    } catch { setError("Result unknown. Check the announcement before retrying.") }
    finally { setPending(false) }
  }

  return <AlertDialog open={open} onOpenChange={changeOpen}>
    {controlledOpen === undefined ? <AlertDialogTrigger asChild><Button size="sm" variant="outline" aria-label={`${label}: ${entry.title}`}>{label}</Button></AlertDialogTrigger> : null}
    <AlertDialogContent className="max-h-[90svh] overflow-y-auto" onEscapeKeyDown={event => { if (pending) event.preventDefault() }} onOpenAutoFocus={() => { if (publishing && !blockedByDate) void loadPreview() }}>
      <AlertDialogHeader><AlertDialogTitle>{label}?</AlertDialogTitle><AlertDialogDescription>
        {operation === "delete" ? "This permanently deletes this never-published draft. This cannot be undone." : operation === "cancel" ? "Cancel today’s and future attendance exceptions and notify recipients. RFID taps and SMS records stay unchanged." : "Publish the announcement and email eligible teachers and students. Admins receive no email."}
      </AlertDialogDescription></AlertDialogHeader>
      <div className="space-y-2 break-words text-sm">
        <p className="font-medium">{entry.title}</p>
        <p>Campuses: {entry.campuses.join(", ") || "All campuses"}</p>
        <p>Dates: {entry.starts_on} – {entry.ends_on}</p>
        <p>Attendance: {calendarLabels[entry.attendance_impact]}</p>
        {operation === "cancel" && entry.starts_on < today && <p className="rounded-md bg-muted p-3">Past exceptions stay unchanged. Today&apos;s exception will be removed.</p>}
        {publishing && <div role="status" aria-live="polite">{blockedByDate ? <p className="text-destructive">Attendance exceptions cannot start before today. Edit the dates or create a new announcement if locked.</p> : preview ? <><p className="tabular-nums">Recipients: {preview.total} ({preview.teacher_count} teachers, {preview.student_count} students)</p><p className="text-xs text-muted-foreground">{preview.total ? "Recipients are checked again when publishing." : "No recipients found. You can still publish."}</p></> : !error ? "Loading recipients…" : null}</div>}
        {error && <p role="alert" className="text-destructive">{error}</p>}
        {publishing && error && !preview && <Button variant="outline" type="button" onClick={() => void loadPreview()}>Retry recipient preview</Button>}
      </div>
      <AlertDialogFooter><AlertDialogCancel disabled={pending}>Go back</AlertDialogCancel><AlertDialogAction variant={operation === "delete" || operation === "cancel" ? "destructive" : "default"} disabled={pending || blockedByDate || (publishing && !preview)} onClick={confirmLifecycle}>{pending ? "Working…" : label}</AlertDialogAction></AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
}
