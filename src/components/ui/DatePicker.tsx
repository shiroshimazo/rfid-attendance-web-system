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

  const selected = parseDateKey(value)
  const minDate = parseDateKey(min)
  const maxDate = parseDateKey(max)
  const availablePresets = presets?.filter(({ value }) => {
    const date = parseDateKey(value)
    return date && (!minDate || date >= minDate) && (!maxDate || date <= maxDate)
  })

  function selectDate(date: string) {
    onChange(date)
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

      <PopoverContent align="start" className="w-auto overflow-hidden p-0">
        {availablePresets && availablePresets.length > 0 && (
          <div role="group" aria-label="Date presets" className="flex flex-wrap gap-1 border-b bg-muted/20 p-2">
            {availablePresets.map(({ label, value: presetDate }) => (
              <Button key={label} type="button" variant="ghost" size="sm" className="min-h-11" onClick={() => selectDate(presetDate)}>
                {label}
              </Button>
            ))}
          </div>
        )}
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected ?? maxDate}
          captionLayout={captionLayout}
          startMonth={startMonth}
          endMonth={endMonth}
          disabled={disabledDays}
          autoFocus
          onSelect={date => { if (date) selectDate(toDateKey(date)) }}
        />

        {clearable && selected ? (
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
      </PopoverContent>
    </Popover>
  )
}
