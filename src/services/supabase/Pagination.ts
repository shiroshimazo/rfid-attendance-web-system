import type { PostgrestError } from "@supabase/supabase-js"

/** PostgREST caps a single response at 1000 rows, so reads are paginated. */
export const pageSize = 1000

const maxPages = 1000

type PageResponse<T> = { data: T[] | null; error: PostgrestError | null }

/**
 * Callers must use a stable unique order. Advance by the actual rows returned:
 * the deployed server may impose a smaller cap than our requested page size.
 * Only an empty page proves completion; never return a silently capped result.
 */
export async function fetchAllRows<T>(
  loadPage: (from: number, to: number) => PromiseLike<PageResponse<T>>
): Promise<T[]> {
  const rows: T[] = []

  for (let page = 0; page < maxPages; page += 1) {
    const from = rows.length
    const { data, error } = await loadPage(from, from + pageSize - 1)

    if (error) throw new Error(error.message)
    if (!data || data.length === 0) return rows

    rows.push(...data)

  }

  throw new Error("The result is too large to load completely. Narrow the date range and try again.")
}

/** Keep each `.in(...)` list short enough for a request URL. */
const maxStudentIdsPerRequest = 200

/**
 * Runs `loadRows` once per batch of student ids and concatenates the rows,
 * so callers can scope a query with `.in("student_id", …)` in the database
 * instead of fetching every row and filtering in memory.
 */
export async function fetchRowsForStudentIds<T>(
  studentIds: readonly number[],
  loadRows: (studentIds: number[]) => Promise<T[]>,
): Promise<T[]> {
  const rows: T[] = []

  for (let start = 0; start < studentIds.length; start += maxStudentIdsPerRequest) {
    const batch = studentIds.slice(start, start + maxStudentIdsPerRequest)
    rows.push(...await loadRows(batch))
  }

  return rows
}
