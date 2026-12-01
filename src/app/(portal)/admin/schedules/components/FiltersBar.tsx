"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { RotateCcw } from "lucide-react"

import { SearchTagInput } from "@/components/SearchTagInput"
import { Button } from "@/components/ui/Button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select"
import {
  isSchedulePanelFiltered,
  scheduleDays,
  scheduleSessions,
  type SchedulePanelQuery,
} from "@/features/schedules/Schema"
import { searchTagsEqual } from "@/lib/SearchTags"

const searchDebounceMs = 350

const sessionLabels: Record<string, string> = {
  morning: "Morning",
  afternoon: "Afternoon",
}

type ParamPatch = Record<string, string | string[] | null>

export function FiltersBar({ query }: { query: SchedulePanelQuery }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = React.useTransition()
  const [search, setSearch] = React.useState<string[]>(query.search)

  const applyParams = React.useCallback(
    (patch: ParamPatch) => {
      const next = new URLSearchParams(searchParams.toString())

      for (const [key, value] of Object.entries(patch)) {
        next.delete(key)

        if (value === null) continue

        const values = Array.isArray(value) ? value : [value]

        for (const entry of values) {
          if (entry === "") continue
          next.append(key, entry)
        }
      }

      const queryString = next.toString()

      startTransition(() => {
        router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
          scroll: false,
        })
      })
    },
    [pathname, router, searchParams]
  )

  React.useEffect(() => {
    setSearch((current) =>
      searchTagsEqual(current, query.search) ? current : query.search
    )
  }, [query.search])

  React.useEffect(() => {
    if (searchTagsEqual(search, query.search)) return

    const timer = setTimeout(() => applyParams({ search }), searchDebounceMs)

    return () => clearTimeout(timer)
  }, [search, query.search, applyParams])

  return (
    <div
      role="search"
      aria-busy={isPending}
      className="flex flex-wrap items-center gap-2"
    >
      <div className="w-64 max-w-full">
        <SearchTagInput
          id="schedule-search"
          size="sm"
          label="Search sections"
          value={search}
          onValueChange={setSearch}
          placeholder="Search section, e.g. 21003"
        />
      </div>

      <Select
        value={query.session}
        onValueChange={(value) =>
          applyParams({ session: value === "all" ? null : value })
        }
      >
        <SelectTrigger aria-label="Filter by session" size="sm" className="w-32 max-w-full">
          <SelectValue>
            {query.session === "all"
              ? "All sessions"
              : sessionLabels[query.session]}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All sessions</SelectItem>
          {scheduleSessions.map((session) => (
            <SelectItem key={session} value={session}>
              {sessionLabels[session]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex max-w-full flex-wrap items-center gap-2">
        <Select
          value={query.day === "all" ? "all" : String(query.day)}
          onValueChange={(value) =>
            applyParams({ day: value === "all" ? null : value })
          }
        >
          <SelectTrigger aria-label="Filter by class day" size="sm" className="w-32 max-w-full">
            <SelectValue>
              {query.day === "all"
                ? "All class days"
                : (scheduleDays.find((day) => day.value === query.day)?.label ??
                  "All class days")}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All class days</SelectItem>
            {scheduleDays.map((day) => (
              <SelectItem key={day.value} value={String(day.value)}>
                {day.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {isSchedulePanelFiltered(query) ? (
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Clear filters"
            onClick={() =>
              applyParams({ search: null, session: null, day: null })
            }
          >
            <RotateCcw aria-hidden />
          </Button>
        ) : null}
      </div>
    </div>
  )
}
