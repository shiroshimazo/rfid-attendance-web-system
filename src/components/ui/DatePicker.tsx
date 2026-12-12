"use client"

import * as React from "react"
import { format, isValid, parseISO } from "date-fns"
import { CalendarIcon } from "lucide-react"
import type { Matcher } from "react-day-picker"

import { Button } from "@/components/ui/Button"
import { Calendar } from "@/components/ui/Calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/Popover"
import { useIsMobile } from "@/hooks/UseIsMobile"
import { cn } from "@/lib/Utils"

const dateKeyPattern = /^\d{4}-\d{2}-\d{2}$/

/** Stored form value: the `yyyy-MM-dd` key a date column expects. */
export function toDateKey(date: Date) {
  return format(date, "yyyy-MM-dd")
}

function parseDateKey(value: string | undefined) {
  if (!value || !dateKeyPattern.test(value)) return undefined

  const parsed = parseISO(value)

  return isValid(parsed) ? parsed : undefined
}

export interface DatePickerProps {
  /** `yyyy-MM-dd`, or an empty string when nothing is chosen. */
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  placeholder?: string
  displayFormat?: string
  /** Inclusive `yyyy-MM-dd` bounds; days outside them cannot be picked. */
  min?: string
  max?: string
  disabled?: boolean
  /** Offers a Clear action, for fields that may stay empty. */
  clearable?: boolean
  presets?: readonly { label: string; value: string }[]
  captionLayout?: React.ComponentProps<typeof Calendar>["captionLayout"]
  className?: string
  id?: string
  name?: string
  "aria-invalid"?: boolean
  "aria-describedby"?: string
}

/**
 * Single-date field built on the shadcn Calendar, so every date in the app
 * uses the same popover instead of the browser's native picker.
 */
export function DatePicker({
  value,
  onChange,
  onBlur,
  placeholder = "Select date",
  displayFormat = "MMM d, yyyy",
  min,
  max,
  disabled,
  clearable = true,
  presets,
  captionLayout = "dropdown",
  className,
  id,
  name,
  ...props
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [draftValue, setDraftValue] = React.useState(value)
  const isMobile = useIsMobile()

  const selected = parseDateKey(value)
  const minDate = parseDateKey(min)
  const maxDate = parseDateKey(max)
  const availablePresets = presets?.filter(({ value }) => {
    const date = parseDateKey(value)
    return date && (!minDate || date >= minDate) && (!maxDate || date <= maxDate)
  })

  const hasPresets = (availablePresets?.length ?? 0) > 0
  const draftSelected = parseDateKey(draftValue)

  // With presets the menu stages a draft (like the range picker's Apply
  // flow); without, a day click commits immediately as before. Preset menus
  // use label captions: dropdown captions build one year option per year in
  // bounds (thousands for wide ranges) on every open.
  function selectDate(date: string) {
    if (hasPresets) {
      setDraftValue(date)
      return
    }
    onChange(date)
    setOpen(false)
  }

  function applyDraft() {
    onChange(draftValue)
    setOpen(false)
  }

  const disabledDays: Matcher[] = [
    ...(minDate ? [{ before: minDate }] : []),
    ...(maxDate ? [{ after: maxDate }] : []),
  ]

  // Dropdown captions need explicit bounds, or the year list has nothing to
  // offer beyond the visible month.
  const startMonth = minDate ?? new Date(1940, 0, 1)
  const endMonth = maxDate ?? new Date(new Date().getFullYear() + 5, 11, 31)

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) setDraftValue(value)
        if (!next) onBlur?.()
      }}
    >
      <PopoverTrigger asChild>
        <Button
          id={id}
          name={name}
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn(
            "w-full justify-start gap-2 px-3 font-normal tabular-nums",
            !selected && "text-muted-foreground",
            className
          )}
          {...props}
        >
          <CalendarIcon aria-hidden className="size-4 text-muted-foreground" />
          {selected ? format(selected, displayFormat) : placeholder}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="start" className={cn("w-auto overflow-hidden p-0", hasPresets && "max-h-[var(--radix-popover-content-available-height)] max-w-[calc(100vw-2rem)] overflow-x-hidden overflow-y-auto")}>
        <div className={hasPresets ? "flex flex-col sm:flex-row" : undefined}>
          {hasPresets && (
            <div className="w-full border-b bg-muted/20 p-3 sm:w-40 sm:border-r sm:border-b-0">
              <div className="mb-2 px-2 text-xs font-medium text-muted-foreground">Presets</div>
              <div className="grid grid-cols-2 gap-1 sm:block sm:space-y-1">
                {availablePresets?.map(({ label, value: presetDate }) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={draftValue === presetDate}
                    onClick={() => selectDate(presetDate)}
                    className={cn(
                      "w-full rounded-md px-2.5 py-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
                      draftValue === presetDate && "bg-accent font-medium text-accent-foreground"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div>
            <Calendar
              mode="single"
              selected={hasPresets ? draftSelected : selected}
              defaultMonth={(hasPresets ? draftSelected : selected) ?? maxDate}
              numberOfMonths={hasPresets && !isMobile ? 2 : 1}
              captionLayout={hasPresets ? "label" : captionLayout}
              startMonth={startMonth}
              endMonth={endMonth}
              disabled={disabledDays}
              autoFocus
              onSelect={date => { if (date) selectDate(toDateKey(date)) }}
            />

            {hasPresets ? (
              <div className="flex items-center justify-between border-t px-4 py-3">
                <div className="text-xs text-muted-foreground">
                  {draftSelected ? format(draftSelected, displayFormat) : placeholder}
                </div>
                <Button type="button" size="sm" onClick={applyDraft} disabled={!draftValue}>
                  Apply
                </Button>
              </div>
            ) : clearable && selected ? (
              <div className="border-t p-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  onClick={() => selectDate("")}
                >
                  Clear
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
