"use client"

import { useId, type ComponentProps } from "react"
import { ChevronDown, Search } from "lucide-react"
import { SearchTagInput } from "@/components/SearchTagInput"
import { DatePicker } from "@/components/ui/DatePicker"
import { DateRangePicker } from "@/components/ui/DateRangePicker"
import { Input } from "@/components/ui/Input"
import { SelectTrigger } from "@/components/ui/Select"
import { useIsMobile } from "@/hooks/UseIsMobile"
import { cn } from "@/lib/Utils"

export const tableFilterClassName = "relative my-[7px] h-[30px] rounded-lg after:absolute after:-inset-y-[7px] after:inset-x-0"
export const tableFilterIconClassName = `${tableFilterClassName} mx-[7px] w-[30px] after:-inset-x-[7px]`
export const tableDateRangeClassName = cn(tableFilterClassName,
  "@container/table-date w-72 max-w-full justify-between gap-[12px] py-0 font-normal tabular-nums",
  "[&>div>svg]:@max-[15rem]/table-date:hidden [&_[data-slot=date-range-label]]:@max-[16rem]/table-date:text-xs")

export function TableSearch({ id, placeholder, ...props }: Omit<ComponentProps<typeof SearchTagInput>, "size" | "className"> & { placeholder: string }) {
  const defaultId = useId()
  const inputId = id ?? defaultId
  return (
    <div className="relative grid w-fit max-w-full grid-cols-1 items-start py-[7px] text-sm">
      <label htmlFor={inputId} aria-hidden="true" className="absolute inset-0 cursor-text" />
      <span aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-nowrap pl-[41px] pr-[13px]">{placeholder}</span>
      <SearchTagInput
        {...props}
        id={inputId}
        placeholder={placeholder}
        size="sm"
        className="col-start-1 row-start-1 [--tag-input-padding:4px_12px] [--tag-input-leading-padding:40px] [--tag-input-icon-left:12px] [&_[data-slot=tag-input-control]]:[--control-height:30px] [&_[data-slot=tag-input-control]]:rounded-lg! [&_[data-slot=tag-input-control]:focus-within]:border-muted-foreground! [&_[data-slot=tag-input-control]:focus-within]:shadow-none!"
      />
    </div>
  )
}

export function TableSearchInput({ id, placeholder, className, ...props }: Omit<ComponentProps<typeof Input>, "type">) {
  const defaultId = useId()
  const inputId = id ?? defaultId

  return (
    <div className={cn("relative grid w-fit max-w-full grid-cols-1 items-center py-[7px] text-base md:text-sm", className)}>
      <label htmlFor={inputId} aria-hidden="true" className="absolute inset-0 cursor-text" />
      <span aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-nowrap pl-[41px] pr-6">{placeholder}</span>
      <Input size={1} {...props} id={inputId} type="search" placeholder={placeholder} className="relative col-start-1 row-start-1 h-[30px] min-w-0 rounded-lg py-0 pr-3 pl-[40px] focus-visible:border-muted-foreground focus-visible:ring-0" />
      <Search aria-hidden="true" className="pointer-events-none absolute left-[13px] size-4 text-muted-foreground" />
    </div>
  )
}

export function TableNativeSelect({ id, className, ...props }: ComponentProps<"select"> & { id: string }) {
  return (
    <div className={cn("relative grid w-80 max-w-full grid-cols-1 items-center py-[7px]", className)}>
      <label htmlFor={id} aria-hidden="true" className="absolute inset-0 cursor-pointer" />
      <select {...props} id={id} className="relative h-[30px] w-full min-w-0 appearance-none truncate rounded-lg border border-input bg-background pr-[40px] pl-3 text-sm outline-none focus-visible:border-muted-foreground disabled:opacity-50" />
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-[13px] size-4 text-muted-foreground" />
    </div>
  )
}

export function TableFilterSelect({ className, ...props }: Omit<ComponentProps<typeof SelectTrigger>, "size">) {
  return (
    <SelectTrigger {...props} size="sm" className={cn(tableFilterClassName,
      "w-40 max-w-full min-w-0 gap-[12px] py-0 data-[size=sm]:h-[30px] *:data-[slot=select-value]:block *:data-[slot=select-value]:truncate",
      className)} />
  )
}

export function TableDateFilter({ className, ...props }: ComponentProps<typeof DatePicker>) {
  return <DatePicker {...props} className={cn(tableFilterClassName, "w-40 max-w-full gap-[12px] py-0", className)} />
}

export function TableDateRangeFilter({ className, numberOfMonths, ...props }: ComponentProps<typeof DateRangePicker>) {
  const isMobile = useIsMobile()

  return (
    <DateRangePicker
      {...props}
      showMobilePresets
      numberOfMonths={isMobile ? 1 : numberOfMonths ?? 2}
      className={cn(tableDateRangeClassName, className)}
    />
  )
}
