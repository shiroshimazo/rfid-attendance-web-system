"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ChevronDown, Mail, Mails } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/Dialog"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuItem } from "@/components/ui/DropdownMenu"
import { Input } from "@/components/ui/Input"
import { Label } from "@/components/ui/Label"
import { retryCalendarEmailAction, syncAttendanceMarksAction, previewCalendarRecipientsAction } from "@/features/calendar/Actions"

export function DeliveryControl({ target, today, open: controlledOpen, onOpenChange }: { target?: { id: number } | { batchId: string }; today: string; open?: boolean; onOpenChange?: (open: boolean) => void }) {
  const [internalOpen, setInternalOpen] = React.useState(false)
  const open = controlledOpen ?? internalOpen
  const [pending, setPending] = React.useState(false)
  const [message, setMessage] = React.useState("")
  const [ok, setOk] = React.useState(false)
  const router = useRouter()
  const id = React.useId()
  const label = target ? "id" in target ? "Retry email" : "Retry batch" : "Sync exceptions"
  function changeOpen(value: boolean) {
    if (pending) return
    if (controlledOpen === undefined) setInternalOpen(value)
    onOpenChange?.(value)
    setMessage(""); setOk(false)
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const data = new FormData(event.currentTarget)
    setPending(true); setMessage(""); setOk(false)
    try {
      const result = target ? await retryCalendarEmailAction(target) : await syncAttendanceMarksAction(String(data.get("from")), String(data.get("to")))
      setMessage(result.message); setOk(result.ok)
      if (result.ok) router.refresh()
    } catch { setMessage("Result unknown. Refresh and check the records before retrying.") }
    finally { setPending(false) }
  }
  return <Dialog open={open} onOpenChange={changeOpen}>
    {controlledOpen === undefined && <DialogTrigger asChild><Button size="sm" variant="outline">{label}</Button></DialogTrigger>}
    <DialogContent showCloseButton={!pending} onEscapeKeyDown={event => { if (pending) event.preventDefault() }} onInteractOutside={event => event.preventDefault()}>
      <DialogHeader><DialogTitle>{label}</DialogTitle><DialogDescription>{target ? "Resend failed emails only. Sent, pending, and unknown results are excluded. Batch retries include eligible failures outside these filters." : "Update calendar exceptions for active students at all campuses. Past dates (PHT), RFID taps, and SMS records stay unchanged."}</DialogDescription></DialogHeader>
      <form onSubmit={submit} className="space-y-4" aria-busy={pending}>
        {!target && <fieldset disabled={pending || ok} className="grid gap-3 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor={`${id}-from`}>From date</Label><Input id={`${id}-from`} name="from" type="date" defaultValue={today} required /></div><div className="space-y-2"><Label htmlFor={`${id}-to`}>To date</Label><Input id={`${id}-to`} name="to" type="date" defaultValue={today} required /></div><p className="text-sm text-muted-foreground sm:col-span-2">Choose up to 366 days. Past dates stay unchanged.</p></fieldset>}
        {target && <p className="break-all text-sm">{"id" in target ? `Delivery #${target.id}` : `Batch ${target.batchId}`}</p>}
        {message && <p role={ok ? "status" : "alert"} className={ok ? "text-sm" : "text-sm text-destructive"}>{message}</p>}
        <DialogFooter><Button type="button" variant="outline" disabled={pending} onClick={() => changeOpen(false)}>Close</Button><Button type="submit" disabled={pending || ok}>{pending ? "Working…" : label}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
}

export function DeliveryRetryMenu({ id, batchId, today }: { id: number; batchId: string; today: string }) {
  const [target, setTarget] = React.useState<{ id: number } | { batchId: string } | null>(null)
  return <>
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild><Button size="sm" variant="outline">Retry<ChevronDown aria-hidden /></Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>Retry delivery</DropdownMenuLabel>
        <DropdownMenuItem onSelect={() => setTarget({ id })}><Mail aria-hidden />This email only</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setTarget({ batchId })}><Mails aria-hidden />All failed in batch</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    {target && <DeliveryControl today={today} target={target} open onOpenChange={value => { if (!value) setTarget(null) }} />}
  </>
}

export async function loadRecipientPreview(entryId: number): Promise<{ message: string; failed: boolean }> {
  try {
    const result = await previewCalendarRecipientsAction(entryId)
    return result.recipients
      ? { message: `${result.recipients.total} recipients: ${result.recipients.teacher_count} teachers, ${result.recipients.student_count} students. Admins excluded. Counts may change before publication.`, failed: false }
      : { message: result.message, failed: true }
  } catch { return { message: "Recipients could not be loaded. Try again.", failed: true } }
}

export function RecipientPreviewResultDialog({ result, onClose }: { result: { message: string; failed: boolean }; onClose: () => void }) {
  return <Dialog open onOpenChange={open => { if (!open) onClose() }}>
    <DialogContent>
      <DialogHeader><DialogTitle>Preview recipients</DialogTitle><DialogDescription className={result.failed ? "text-destructive" : undefined}>{result.message}</DialogDescription></DialogHeader>
      <DialogFooter><Button variant="outline" onClick={onClose}>Close</Button></DialogFooter>
    </DialogContent>
  </Dialog>
}

