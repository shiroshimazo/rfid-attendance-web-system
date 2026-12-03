"use client"

import * as React from "react"
import { CalendarIcon, ChevronDown } from "lucide-react"
import { format, subDays, startOfMonth, endOfMonth } from "date-fns"
import type { DateRange } from "react-day-picker"

import { cn } from "@/lib/Utils"
import { Button } from "@/components/ui/Button"
import { Calendar } from "@/components/ui/Calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/Popover"

const presets = [
  {
    label: "Today",
    getRange: () => {
      const today = new Date()
      return { from: today, to: today }
    },
  },
  {
    label: "Yesterday",
    getRange: () => {
      const yesterday = subDays(new Date(), 1)
      return { from: yesterday, to: yesterday }
    },
  },
  {
    label: "Last 7 days",
    getRange: () => ({
      from: subDays(new Date(), 6),
      to: new Date(),
    }),
  },
  {
    label: "Last 30 days",
    getRange: () => ({
      from: subDays(new Date(), 29),
      to: new Date(),
    }),
  },
  {
    label: "This month",
    getRange: () => {
      const today = new Date()
      return {
        from: startOfMonth(today),
        to: endOfMonth(today),
      }
    },
  },
]

export function DateRangeLabel({ from, to }: { from?: string; to?: string }) {
  return (
    <span data-slot="date-range-label" className="flex items-center gap-1.5 text-sm whitespace-nowrap">
      <span className={cn("whitespace-nowrap", !from && "text-muted-foreground")}>{from || "From"}</span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="text-muted-foreground">→</span>
        {to && <span className="sr-only">to</span>}
        <span className={cn(!to && "text-muted-foreground")}>{to || "To"}</span>
      </span>
    </span>
  )
}

interface DateRangePickerProps {
  id?: string
  showMobilePresets?: boolean
  autoApply?: boolean
  value?: DateRange
  onChange?: (range: DateRange | undefined) => void
  /** Fired when Apply is pressed, so callers commit only a finished range. */
  onApply?: (range: DateRange | undefined) => void
  className?: string
  allowFuture?: boolean
  numberOfMonths?: number
  resetOnSelect?: boolean
}

export function DateRangePicker({
  id,
  autoApply = false,
  showMobilePresets = false,
  value,
  onChange,
  onApply,
  className,
  allowFuture = false,
  numberOfMonths = 2,
  resetOnSelect,
}: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false)

  const [range, setRange] = React.useState<DateRange | undefined>(value)

  React.useEffect(() => {
    setRange(value)
  }, [value])

  const updateRange = (newRange: DateRange | undefined) => {
    setRange(newRange)
    onChange?.(newRange)
  }

  const formatDate = (date?: Date) => {
    if (!date) return ""
    return format(date, "MMM d, yyyy")
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          className={cn(
            "h-11 w-full justify-between rounded-lg px-3 font-normal tabular-nums",
            "hover:bg-background",
            className
          )}
        >
          <div className="flex min-w-0 items-center gap-3">
            <CalendarIcon aria-hidden="true" className="size-4 text-muted-foreground" />
            <DateRangeLabel from={formatDate(range?.from)} to={formatDate(range?.to)} />
          </div>

          <ChevronDown className="size-4 text-muted-foreground" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="max-h-[var(--radix-popover-content-available-height)] w-auto overflow-x-hidden overflow-y-auto rounded-xl p-0"
      >
        <div className={cn("flex", (autoApply || showMobilePresets) && "flex-col sm:flex-row")}>

          {/* Presets */}
          <div className={cn("w-40 border-r bg-muted/20 p-3", autoApply || showMobilePresets ? "w-full sm:w-40" : "hidden sm:block")}>
            <div className="mb-2 px-2 text-xs font-medium text-muted-foreground">
              Presets
            </div>

            <div className={autoApply || showMobilePresets ? "grid grid-cols-2 sm:block" : "space-y-1"}>
              {autoApply && <Button type="button" variant="ghost" size="sm" onClick={() => { updateRange(undefined); setOpen(false) }}>All dates</Button>}
              {presets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    updateRange(preset.getRange())
                    if (autoApply) setOpen(false)
                  }}
                  className={cn(
                    "w-full rounded-md px-2.5 py-2 text-left text-sm",
                    "transition-colors",
                    "hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Calendar */}
          <div>
            <div className="border-b px-4 py-3 sm:hidden">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="mb-1 text-xs text-muted-foreground">
                    From
                  </p>
                  <div className="rounded-md border px-3 py-2 text-sm">
                    {range?.from
                      ? formatDate(range.from)
                      : "Select date"}
                  </div>
                </div>

                <div>
                  <p className="mb-1 text-xs text-muted-foreground">
                    To
                  </p>
                  <div className="rounded-md border px-3 py-2 text-sm">
                    {range?.to
                      ? formatDate(range.to)
                      : "Select date"}
                  </div>
                </div>
              </div>
            </div>

            <Calendar
              mode="range"
              selected={range}
              onSelect={updateRange}
              numberOfMonths={numberOfMonths}
              resetOnSelect={resetOnSelect}
              defaultMonth={range?.from}
              disabled={allowFuture ? undefined : { after: new Date() }}
              autoFocus
              className="p-3"
            />

            {/* Footer */}
            {!autoApply && <div className="flex items-center justify-between border-t px-4 py-3">
              <div className="text-xs text-muted-foreground">
                {range?.from && range?.to ? (
                  <>
                    {formatDate(range.from)} →{" "}
                    {formatDate(range.to)}
                  </>
                ) : (
                  "Select a date range"
                )}
              </div>

              <Button
                type="button"
                size="sm"
                onClick={() => {
                  onApply?.(range)
                  setOpen(false)
                }}
                disabled={!range?.from || !range?.to}
              >
                Apply
              </Button>
            </div>}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
