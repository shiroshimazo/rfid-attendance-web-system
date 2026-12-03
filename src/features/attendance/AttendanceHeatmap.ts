import { addDays, eachWeekOfInterval, format, parseISO, startOfMonth, startOfWeek, subMonths, subWeeks } from "date-fns"
import type { TrendPoint, TrendRange } from "./Dashboard"

export function buildAttendanceHeatmap(history: readonly TrendPoint[], range: TrendRange | { from: string; to: string }) {
  if (history.length === 0) return { columns: [], points: [] }

  const end = parseISO(typeof range === "object" ? range.to : history[history.length - 1].key)
  const start = typeof range === "object" ? parseISO(range.from) : range === "daily"
    ? parseISO(history[Math.max(0, history.length - 14)].key)
    : range === "weekly"
      ? startOfWeek(subWeeks(end, 11), { weekStartsOn: 1 })
      : startOfMonth(subMonths(end, 5))
  const startKey = format(start, "yyyy-MM-dd")
  const points = history.filter(point => point.key >= startKey)
  const byDate = new Map(points.map(point => [point.key, point]))
  const columns = eachWeekOfInterval({ start, end }).map((week, column) => ({
    bin: column,
    bins: Array.from({ length: 7 }, (_, row) => {
      const date = addDays(week, row)
      const rate = byDate.get(format(date, "yyyy-MM-dd"))?.rate
      return {
        bin: row,
        date,
        count: rate == null ? 0 : Math.min(4, Math.floor(rate / 25) + 1),
      }
    }),
  }))

  if (typeof range === "object") return { columns, points, displayRange: { start, end } }
  return { columns, points }
}
