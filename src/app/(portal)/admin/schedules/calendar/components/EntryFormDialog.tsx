"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/Dialog"
import { Input } from "@/components/ui/Input"
import { Textarea } from "@/components/ui/Textarea"
import { Label } from "@/components/ui/Label"
import { Checkbox } from "@/components/ui/Checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select"
import { DateRangePicker } from "@/components/ui/DateRangePicker"
import { gooeyToast } from "@/components/ui/GoeyToaster"
import { calendarDate, calendarDateKey, calendarLabels } from "@/features/calendar/AdminView"
import { calendarDateSchema, calendarTags, calendarAudiences, type CalendarEntryValues } from "@/features/calendar/Schema"
import { calendarCreationSteps, calendarFormValues, calendarScopeLocked, calendarTagChange, validateCalendarForm } from "@/features/calendar/Form"
import { saveCalendarEntryAction } from "@/features/calendar/Actions"
import { pilotCampuses } from "@/features/academic/Pilot"
import type { CalendarEntryRow } from "@/services/calendar/Query"
import { cn } from "@/lib/Utils"

type Props = { date: string; today: string; campuses: string[]; entry?: CalendarEntryRow; open?: boolean; onOpenChange?: (open: boolean) => void; hideTrigger?: boolean }

export function EntryFormDialog(props: Props) {
  const [internalOpen, setInternalOpen] = React.useState(false)
  const open = props.open ?? internalOpen
  const [saving, setSaving] = React.useState(false)
  const setOpen = (value: boolean) => { if (props.open === undefined) setInternalOpen(value); props.onOpenChange?.(value) }
  return <Dialog open={open} onOpenChange={value => { if (!saving) setOpen(value) }}>
    {props.hideTrigger ? null : <DialogTrigger asChild><Button variant={props.entry ? "outline" : "default"} size={props.entry ? "sm" : "default"} aria-label={props.entry ? `Edit ${props.entry.title}` : "New announcement"}>{props.entry ? "Edit" : "New announcement"}</Button></DialogTrigger>}
    <DialogContent className="flex max-h-[90svh] flex-col overflow-hidden sm:max-w-2xl" showCloseButton={!saving} onEscapeKeyDown={event => { if (saving) event.preventDefault() }} onInteractOutside={event => event.preventDefault()}>
      <DialogHeader className="shrink-0"><DialogTitle>{props.entry ? "Edit announcement" : "New announcement"}</DialogTitle><DialogDescription>{props.entry ? "Review and save changes. Publication status stays unchanged." : "Create a draft, then publish it separately."}</DialogDescription></DialogHeader>
      {open && <EntryForm {...props} saving={saving} onSaving={setSaving} onClose={() => setOpen(false)} />}
    </DialogContent>
  </Dialog>
}

function EntryForm({ entry, date, today, campuses, saving, onSaving, onClose }: Props & { saving: boolean; onSaving: (value: boolean) => void; onClose: () => void }) {
  const [values, setValues] = React.useState(() => calendarFormValues(date, entry))
  const [notifyRecipients, setNotifyRecipients] = React.useState(false)
  const [allCampuses, setAllCampuses] = React.useState(!entry?.campuses.length)
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [message, setMessage] = React.useState("")
  const [step, setStep] = React.useState(0)
  const [detailsOpen, setDetailsOpen] = React.useState(false)
  const stepHeading = React.useRef<HTMLHeadingElement>(null)
  const form = React.useRef<HTMLFormElement>(null)
  const summary = React.useRef<HTMLParagraphElement>(null)
  const id = React.useId()
  const router = useRouter()
  const locked = calendarScopeLocked(entry, today)
  const lastStep = calendarCreationSteps.length - 1
  const options = [...new Set([...pilotCampuses, ...campuses, ...(entry?.campuses ?? [])])].sort()
  const patch = (value: Partial<CalendarEntryValues>) => setValues(current => ({ ...current, ...value }))
  const error = (name: string) => errors[name] ? <p id={`${id}-${name}-error`} className="text-sm text-destructive">{errors[name]}</p> : null
  const a11y = (name: string) => ({ id: `${id}-${name}`, "aria-invalid": Boolean(errors[name]), "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined })

  function showErrors(next: Record<string, string>, text: string) {
    if (next.description || (next.reason && values.attendanceImpact === "normal")) setDetailsOpen(true)
    const owningStep = calendarCreationSteps.findIndex(item => item.fields.some(field => field in next))
    if (owningStep >= 0) setStep(owningStep)
    setErrors(next); setMessage(text)
    requestAnimationFrame(() => {
      const control = form.current?.querySelector<HTMLElement>('[aria-invalid="true"]:not(:disabled)')
      if (control && control.tabIndex >= 0) control.focus()
      else summary.current?.focus()
    })
  }

  function changeStep(next: number) {
    setStep(next); setMessage(""); setErrors({})
    requestAnimationFrame(() => stepHeading.current?.focus())
  }

  function nextStep() {
    if (saving) return
    const { parsed, errors: allErrors } = validateCalendarForm(values, allCampuses)
    const currentErrors = Object.fromEntries(Object.entries(allErrors).filter(([field]) => calendarCreationSteps[step].fields.some(name => name === field)))
    if (Object.keys(currentErrors).length) { showErrors(currentErrors, "Check the highlighted fields before continuing."); return }
    if (step === lastStep - 1 && parsed.success) setValues(parsed.data)
    changeStep(step + 1)
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    if (step < lastStep) { nextStep(); return }
    const { parsed, errors: allErrors } = validateCalendarForm(values, allCampuses)
    if (!parsed.success || Object.keys(allErrors).length) {
      showErrors(allErrors, "Check the highlighted fields.")
      return
    }
    onSaving(true); setMessage(""); setErrors({})
    try {
      const result = await saveCalendarEntryAction({ ...parsed.data, ...(entry ? { id: entry.id } : {}), notifyRecipients: entry?.status === "published" && notifyRecipients })
      if (!result.ok) { showErrors(result.fieldErrors ?? {}, result.message); return }
      gooeyToast.success(result.message)
      onClose(); router.refresh()
    } catch { showErrors({}, "Save result unknown. Check the announcement list before retrying.") }
    finally { onSaving(false) }
  }

  const reasonField = <div className="space-y-1.5"><Label htmlFor={`${id}-reason`}>Reason{values.attendanceImpact !== "normal" ? " (required)" : " (optional)"}</Label><Textarea {...a11y("reason")} value={values.reason ?? ""} maxLength={500} placeholder="For example: Storm or semestral break" onChange={event => patch({ reason: event.target.value })} />{error("reason")}</div>
  const descriptionField = <div className="space-y-1.5"><Label htmlFor={`${id}-description`}>Description (optional)</Label><Textarea {...a11y("description")} value={values.description ?? ""} maxLength={5000} rows={3} onChange={event => patch({ description: event.target.value })} />{error("description")}</div>

  return <form ref={form} onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col gap-5" aria-busy={saving}>
    <div className="-mx-1 min-h-0 space-y-5 overflow-y-auto px-1">
    <div className="space-y-3">
      <ol aria-label="Announcement progress" className="flex items-start">
        {calendarCreationSteps.map((item, index) => {
          const isDone = index < step
          const isCurrent = index === step
          return <li key={item.title} className="flex min-w-0 flex-1 flex-col items-center last:flex-none">
            <button type="button" disabled aria-label={`Step ${index + 1}: ${item.title}`} aria-current={isCurrent ? "step" : undefined} className="flex w-full flex-col items-center gap-1.5 rounded-md text-left disabled:cursor-default">
              <div className="flex w-full items-center gap-2">
                <span aria-hidden className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs tabular-nums",
                  isDone && "border-primary bg-primary text-primary-foreground",
                  isCurrent && "border-2 border-primary font-semibold",
                  !isDone && !isCurrent && "text-muted-foreground"
                )}>{isDone ? <Check className="size-3.5" /> : index + 1}</span>
                {index < calendarCreationSteps.length - 1 && <span aria-hidden className={cn("h-px flex-1", isDone ? "bg-primary" : "bg-border")} />}
              </div>
              <span className={cn("max-w-full text-center text-xs", isCurrent ? "font-medium" : "text-muted-foreground")}><span className="sm:hidden">{index === 0 ? "Details" : item.title}</span><span className="hidden sm:inline">{item.title}</span>{isCurrent && <span className="sr-only"> (current step)</span>}</span>
            </button>
          </li>
        })}
      </ol>
      <h2 ref={stepHeading} tabIndex={-1} className="text-lg font-semibold outline-none">Step {step + 1} of {calendarCreationSteps.length}: {calendarCreationSteps[step].title}</h2>
      <p className="text-sm text-muted-foreground">{["Enter the announcement and its attendance effect.", "Choose recipients and campuses.", "Set dates. Event times and location are optional.", entry ? "Review changes. Publication status stays unchanged." : "Save the draft. Review recipients before publishing."][step]}</p>
    </div>
    {message && <p ref={summary} tabIndex={-1} role="alert" className="rounded-md border border-destructive/30 p-3 text-sm text-destructive">{message}</p>}
    {locked && <p className="rounded-md bg-muted p-3 text-sm">Past attendance details are locked. Cancel and create a new announcement to change future dates or scope. You can still edit the title, reason, description, location, and pin.</p>}
    <fieldset disabled={saving} className="min-w-0 space-y-5">
      <div hidden={step !== 0} className="space-y-5">
      <div className="space-y-1.5"><Label htmlFor={`${id}-title`}>Title</Label><Input {...a11y("title")} autoFocus value={values.title} maxLength={160} required onChange={event => patch({ title: event.target.value })} />{error("title")}</div>
      <fieldset disabled={locked} className="space-y-2"><legend className="mb-2 text-sm font-medium">Tags</legend><div className="flex flex-wrap gap-x-4 gap-y-3">
        {calendarTags.map((tag) => <div key={tag} className="flex items-center gap-2"><Checkbox id={`${id}-tag-${tag}`} aria-invalid={Boolean(errors.tags)} aria-describedby={errors.tags ? `${id}-tags-error` : undefined} checked={values.tags.includes(tag)} onCheckedChange={checked => setValues(current => calendarTagChange(current, checked ? [...current.tags, tag] : current.tags.filter(value => value !== tag)))} /><Label htmlFor={`${id}-tag-${tag}`}>{calendarLabels[tag]}</Label></div>)}
      </div>{error("tags")}</fieldset>
      <p className="rounded-md bg-muted p-3 text-sm">Attendance: <strong>{calendarLabels[values.attendanceImpact]}</strong>. {values.attendanceImpact === "normal" ? "RFID attendance stays unchanged." : values.attendanceImpact === "no_classes" ? "RFID taps are not expected. A reason is required." : "Teachers confirm subject attendance. A reason is required."}</p>{error("attendanceImpact")}
      {(values.attendanceImpact !== "normal") && reasonField}
      <details open={detailsOpen} onToggle={event => setDetailsOpen(event.currentTarget.open)} className="space-y-4"><summary className="cursor-pointer text-sm font-medium">Additional details (optional)</summary>{values.attendanceImpact === "normal" && reasonField}{descriptionField}</details>
      </div>
      <div hidden={step !== 1} className="space-y-5">
      {values.attendanceImpact !== "normal" ? <p className="rounded-md bg-muted p-3 text-sm">Audience: <strong>Everyone</strong>. No classes and Online / manual apply to teachers and students.</p> : <div className="space-y-1.5"><Label htmlFor={`${id}-audience`}>Audience</Label><Select value={values.audience} disabled={locked || values.attendanceImpact !== "normal"} onValueChange={value => patch({ audience: value as CalendarEntryValues["audience"] })}><SelectTrigger {...a11y("audience")} className="w-full"><SelectValue /></SelectTrigger><SelectContent>{calendarAudiences.map(audience => <SelectItem value={audience} key={audience}>{calendarLabels[audience]}</SelectItem>)}</SelectContent></Select>{values.attendanceImpact !== "normal" && <p className="text-xs text-muted-foreground">No classes and Online / manual apply to teachers and students.</p>}{error("audience")}</div>}
      <fieldset disabled={locked} className="space-y-3"><legend className="mb-2 text-sm font-medium">Campuses</legend>
        <div className="flex items-center gap-2"><Checkbox id={`${id}-all-campuses`} checked={allCampuses} onCheckedChange={checked => { setAllCampuses(checked === true); patch({ campuses: [] }) }} /><Label htmlFor={`${id}-all-campuses`}>All campuses</Label></div>
        {!allCampuses && <div className="flex flex-wrap gap-4">{options.map(campus => <div className="flex items-center gap-2" key={campus}><Checkbox id={`${id}-campus-${campus}`} aria-invalid={Boolean(errors.campuses)} aria-describedby={errors.campuses ? `${id}-campuses-error` : undefined} checked={values.campuses.includes(campus)} onCheckedChange={checked => patch({ campuses: checked ? [...values.campuses, campus] : values.campuses.filter(value => value !== campus) })} /><Label htmlFor={`${id}-campus-${campus}`}>{campus}</Label></div>)}</div>}{error("campuses")}
      </fieldset>
      </div>
      <div hidden={step !== 2} className="space-y-5">
      <fieldset disabled={locked} className="space-y-3"><legend className="mb-2 text-sm font-medium">Dates</legend>
        {!locked && <DateRangePicker allowFuture numberOfMonths={1} value={calendarDateSchema.safeParse(values.startsOn).success && calendarDateSchema.safeParse(values.endsOn).success ? { from: calendarDate(values.startsOn), to: calendarDate(values.endsOn) } : undefined} onApply={range => { if (range?.from && range.to) patch({ startsOn: calendarDateKey(range.from), endsOn: calendarDateKey(range.to) }) }} />}
        <div className="grid gap-3 sm:grid-cols-2">{(["startsOn", "endsOn"] as const).map(name => <div className="space-y-1.5" key={name}><Label htmlFor={`${id}-${name}`}>{name === "startsOn" ? "Start date" : "End date"}</Label><Input {...a11y(name)} type="date" value={values[name]} onChange={event => patch({ [name]: event.target.value })} />{error(name)}</div>)}</div>
      </fieldset>
      <div hidden={values.attendanceImpact !== "normal"} className="space-y-2"><div className="grid gap-3 sm:grid-cols-2">{(["startTime", "endTime"] as const).map(name => <div className="space-y-1.5" key={name}><Label htmlFor={`${id}-${name}`}>{name === "startTime" ? "Start time (PHT)" : "End time (PHT)"}</Label><Input {...a11y(name)} type="time" disabled={values.attendanceImpact !== "normal"} value={values[name] ?? ""} onChange={event => patch({ [name]: event.target.value || null })} />{error(name)}</div>)}</div>
      <p className="text-xs text-muted-foreground">Leave times blank for an all-day event. Timed events must start and end on one date.</p>
      </div>
      {values.attendanceImpact !== "normal" && <p className="text-sm text-muted-foreground">Applies all day. RFID attendance taps are blocked.</p>}
      <div className="space-y-1.5"><Label htmlFor={`${id}-location`}>Location (optional)</Label><Input {...a11y("location")} value={values.location ?? ""} maxLength={200} onChange={event => patch({ location: event.target.value })} />{error("location")}</div>
      </div>
      <div hidden={step !== lastStep} className="space-y-5">
      <dl className="space-y-3 rounded-md border p-4 text-sm">
        {[
          ["Title", values.title], ["Tags", values.tags.map(tag => calendarLabels[tag]).join(", ")],
          ["Attendance", calendarLabels[values.attendanceImpact]], ["Audience", calendarLabels[values.audience]],
          ["Campuses", allCampuses ? "All campuses" : values.campuses.join(", ")],
          ["Dates (PHT)", `${values.startsOn} to ${values.endsOn}`],
          ["Time (PHT)", values.startTime && values.endTime ? `${values.startTime} to ${values.endTime}` : "All day"],
          ["Reason", values.reason || ""], ["Location", values.location || ""],
          ["Description", values.description || ""],
        ].filter(([, value]) => Boolean(value)).map(([label, value]) => <div key={label}><dt className="font-medium">{label}</dt><dd className="whitespace-pre-wrap break-words text-muted-foreground">{value}</dd></div>)}
      </dl>
      <div className="flex items-center gap-2"><Checkbox id={`${id}-pin`} checked={values.isPinned} onCheckedChange={checked => patch({ isPinned: checked === true })} /><Label htmlFor={`${id}-pin`}>Pin to top</Label></div>
      {entry?.status === "published" && <div className="space-y-1.5"><div className="flex items-center gap-2"><Checkbox id={`${id}-notify`} checked={notifyRecipients} onCheckedChange={checked => setNotifyRecipients(checked === true)} /><Label htmlFor={`${id}-notify`}>Notify recipients</Label></div><p className="text-xs text-muted-foreground">Email recipients when key details change. Pin changes alone send no email.</p></div>}
      </div>
    </fieldset>
    </div>
    <DialogFooter className="shrink-0 flex-row flex-wrap border-t pt-4">
      <Button type="button" variant="outline" disabled={saving} onClick={onClose}>Close</Button>
      {step > 0 && <Button type="button" variant="outline" disabled={saving} onClick={() => changeStep(step - 1)}>Back</Button>}
      {step < lastStep ? <Button type="submit" disabled={saving}>Continue</Button> : <Button type="submit" disabled={saving}>{saving ? "Saving…" : entry ? "Save changes" : "Save draft"}</Button>}
    </DialogFooter>
  </form>
}
