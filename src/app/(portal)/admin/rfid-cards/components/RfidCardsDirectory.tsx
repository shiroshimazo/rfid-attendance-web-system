"use client"

import { TableFilterSelect, TableSearch } from "@/components/TableFilters"
import * as React from "react"
import {
  Eye,
  MoreHorizontal,
  PencilLine,
  Plus,
  ScanLine,
  Search,
  ShieldCheck,
} from "lucide-react"

import { RfidStatusBadge } from "@/components/AttendanceStatusBadge"
import {
  SortableHeader,
  TablePagination,
  nextSortState,
  type SortState,
} from "@/components/DataTable"
import { EmptyState } from "@/components/EmptyState"
import { Skeleton } from "@/components/ui/Skeleton"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/Select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table"
import type { RfidCardDirectory, RfidCardView } from "@/features/rfid/Cards"
import { rfidCardStatuses } from "@/features/rfid/Schema"
import { formatDateValue, formatNumber } from "@/lib/Format"
import { normalizeRfidUid } from "@/lib/RfidUid"
import { matchesAnySearchTag } from "@/lib/SearchTags"

import { RfidCardEditDialog } from "./RfidCardEditDialog"
import { RfidCardRegisterDialog } from "./RfidCardRegisterDialog"
import { RfidCardStatusDialog } from "./RfidCardStatusDialog"
import { RfidCardViewDialog } from "./RfidCardViewDialog"

type SortColumn =
  | "rfidNumber"
  | "student"
  | "studentId"
  | "assignedDate"
  | "cardStatus"

const pageSize = 10

const statusOrder: Record<RfidCardView["cardStatus"], number> = {
  Active: 0,
  Inactive: 1,
  Lost: 2,
  Deactivated: 3,
}

const collator = new Intl.Collator(undefined, { numeric: true })

function matchesQuery(card: RfidCardView, tags: string[]) {
  if (tags.length === 0) return true

  // A term that reads as a full card number should match the card exactly.
  const cardHit = tags.some((tag) => {
    const uid = normalizeRfidUid(tag)
    if (!uid) return false

    return normalizeRfidUid(card.rfidNumber) === uid
  })
  if (cardHit) return true

  return matchesAnySearchTag(
    [
      card.rfidNumber,
      card.cardStatus,
      card.student?.fullName,
      card.student?.studentId,
      card.student?.email,
      card.student?.programCode,
      card.student?.programName,
      card.student?.yearLevel,
      card.student?.section,
      card.student?.campus,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase(),
    tags
  )
}

function compareCards(
  a: RfidCardView,
  b: RfidCardView,
  { column, direction }: SortState<SortColumn>
) {
  const factor = direction === "asc" ? 1 : -1

  switch (column) {
    case "student":
      return (
        collator.compare(a.student?.fullName ?? "", b.student?.fullName ?? "") *
        factor
      )
    case "studentId":
      return (
        collator.compare(
          a.student?.studentId ?? "",
          b.student?.studentId ?? ""
        ) * factor
      )
    case "assignedDate":
      return collator.compare(a.assignedDate, b.assignedDate) * factor
    case "cardStatus":
      return (statusOrder[a.cardStatus] - statusOrder[b.cardStatus]) * factor
    default:
      return collator.compare(a.rfidNumber, b.rfidNumber) * factor
  }
}

function DirectoryRowSkeleton() {
  return (
    <TableRow>
      <TableCell className="px-3"><Skeleton className="ml-auto h-5 w-4" /></TableCell>
      <TableCell className="px-3"><Skeleton className="h-5 w-24" /></TableCell>
      <TableCell className="px-3">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-4 w-28 md:h-[22px]" />
      </TableCell>
      <TableCell className="hidden px-3 md:table-cell"><Skeleton className="h-5 w-24" /></TableCell>
      <TableCell className="hidden px-3 lg:table-cell"><Skeleton className="h-5 w-24" /></TableCell>
      <TableCell className="px-3"><Skeleton className="h-[22px] w-16" /></TableCell>
      <TableCell className="px-3"><Skeleton className="ml-auto size-8" /></TableCell>
    </TableRow>
  )
}

export function RfidCardsDirectory({
  directory,
  loading = false,
}: {
  loading?: boolean
  directory: RfidCardDirectory
}) {
  const { cards, programs, stats } = directory

  const [query, setQuery] = React.useState<string[]>([])
  const [status, setStatus] = React.useState("all")
  const [program, setProgram] = React.useState("all")
  const [sort, setSort] = React.useState<SortState<SortColumn>>({
    column: "assignedDate",
    direction: "desc",
  })
  const [page, setPage] = React.useState(1)

  const [isRegisterOpen, setRegisterOpen] = React.useState(false)
  const [viewing, setViewing] = React.useState<RfidCardView | null>(null)
  const [editing, setEditing] = React.useState<RfidCardView | null>(null)
  const [changingStatus, setChangingStatus] =
    React.useState<RfidCardView | null>(null)

  const filtered = React.useMemo(() => {
    return cards
      .filter((card) => {
        if (status !== "all" && card.cardStatus !== status) return false
        if (
          program !== "all" &&
          String(card.student?.programId ?? "") !== program
        ) {
          return false
        }

        return matchesQuery(card, query)
      })
      .sort((a, b) => compareCards(a, b, sort))
  }, [cards, query, status, program, sort])

  // Any change to the result set restarts paging so the view never lands on a
  // page that no longer exists.
  React.useEffect(() => {
    setPage(1)
  }, [query, status, program])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const start = (currentPage - 1) * pageSize
  const rows = filtered.slice(start, start + pageSize)

  const filtersActive =
    query.length > 0 || status !== "all" || program !== "all"

  return (
    <Card>
      <CardHeader>
        <CardTitle>RFID cards</CardTitle>
        <CardDescription>
          {formatNumber(stats.total)} card{stats.total === 1 ? "" : "s"}{" "}
          stored, {formatNumber(stats.active)} active,{" "}
          {formatNumber(stats.unassigned)} unassigned
          {stats.lost > 0 ? `, ${formatNumber(stats.lost)} reported lost` : ""}.
          {stats.withoutActiveCard > 0
            ? ` ${formatNumber(stats.withoutActiveCard)} active student${
                stats.withoutActiveCard === 1 ? "" : "s"
              } cannot tap in yet.`
            : ""}
        </CardDescription>
        <CardAction>
          <Button size="sm" onClick={() => setRegisterOpen(true)}>
            <Plus aria-hidden />
            Register card
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-start gap-x-4 gap-y-1">
          <TableSearch
            id="rfid-card-search"
            label="Search RFID cards"
            value={query}
            onValueChange={setQuery}
            placeholder="Search RFID, student, or ID"
          />

          <Select value={status} onValueChange={setStatus}>
            <TableFilterSelect aria-label="Filter by card status" className="w-44">
              <SelectValue>
                <span className="block min-w-0 truncate">
                  {status === "all" ? "All statuses" : status}
                </span>
              </SelectValue>
            </TableFilterSelect>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {rfidCardStatuses.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={program} onValueChange={setProgram}>
            <TableFilterSelect aria-label="Filter by program">
              <SelectValue>
                <span className="block min-w-0 truncate">
                  {program === "all"
                    ? "All programs"
                    : (programs.find((option) => String(option.id) === program)
                        ?.code ?? "All programs")}
                </span>
              </SelectValue>
            </TableFilterSelect>
            <SelectContent>
              <SelectItem value="all">All programs</SelectItem>
              {programs.map((option) => (
                <SelectItem key={option.id} value={String(option.id)}>
                  <span className="min-w-0 break-all">{option.code}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {!loading && cards.length === 0 ? (
          <EmptyState
            icon={ScanLine}
            title="No RFID cards yet"
            description="Register a card, then assign it in Students."
          />
        ) : !loading && rows.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching cards"
            description="Change the search or filters."
          />
        ) : (
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-12 px-3 text-right">No.</TableHead>
                  <SortableHeader
                    column="rfidNumber"
                    label="RFID number"
                    sort={sort}
                    onSort={(column) =>
                      setSort((current) => nextSortState(current, column))
                    }
                    className="px-3"
                  />
                  <SortableHeader
                    column="student"
                    label="Student name"
                    sort={sort}
                    onSort={(column) =>
                      setSort((current) => nextSortState(current, column))
                    }
                    className="px-3"
                  />
                  <SortableHeader
                    column="studentId"
                    label="Student ID"
                    sort={sort}
                    onSort={(column) =>
                      setSort((current) => nextSortState(current, column))
                    }
                    className="hidden px-3 md:table-cell"
                  />
                  <SortableHeader
                    column="assignedDate"
                    label="Assigned on"
                    sort={sort}
                    onSort={(column) =>
                      setSort((current) => nextSortState(current, column))
                    }
                    className="hidden px-3 lg:table-cell"
                  />
                  <SortableHeader
                    column="cardStatus"
                    label="Card status"
                    sort={sort}
                    onSort={(column) =>
                      setSort((current) => nextSortState(current, column))
                    }
                    className="px-3"
                  />
                  <TableHead className="px-3 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? Array.from({ length: pageSize }, (_, index) => (
                  <DirectoryRowSkeleton key={index} />
                )) : rows.map((card, index) => (
                  <TableRow key={card.id}>
                    <TableCell className="px-3 text-right text-muted-foreground tabular-nums">
                      {formatNumber(start + index + 1)}
                    </TableCell>
                    <TableCell className="px-3 font-mono text-sm tabular-nums">
                      {card.rfidNumber}
                    </TableCell>
                    <TableCell className="px-3">
                      <div className="min-w-0">
                        <p className="font-medium">
                          {card.student?.fullName ?? "Unassigned"}
                        </p>
                        <p className="text-xs text-muted-foreground md:hidden">
                          {card.student?.studentId ?? "—"} ·{" "}
                          {formatDateValue(card.assignedDate)}
                        </p>
                        {card.student ? (
                          <p className="hidden text-xs text-muted-foreground md:block">
                            <Badge
                              variant="outline"
                              className="mr-1.5 border-primary/25 bg-primary/5"
                              title={card.student.programName}
                            >
                              {card.student.programCode}
                            </Badge>
                            {card.student.yearLevel} · {card.student.section}
                          </p>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="hidden px-3 tabular-nums md:table-cell">
                      {card.student?.studentId ?? "—"}
                    </TableCell>
                    <TableCell className="hidden px-3 lg:table-cell">
                      {formatDateValue(card.assignedDate)}
                    </TableCell>
                    <TableCell className="px-3">
                      <RfidStatusBadge status={card.cardStatus} />
                    </TableCell>
                    <TableCell className="px-3 text-right">
                      <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Actions for card ${card.rfidNumber}`}
                          >
                            <MoreHorizontal aria-hidden />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onSelect={() => setViewing(card)}>
                            <Eye aria-hidden />
                            View card details
                          </DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => setEditing(card)}>
                            <PencilLine aria-hidden />
                            Edit card details
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onSelect={() => setChangingStatus(card)}
                          >
                            <ShieldCheck aria-hidden />
                            Update card status
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      {loading || rows.length > 0 ? (
        <CardFooter className="flex-wrap justify-between gap-3">
          <p
            aria-live="polite"
            className="text-sm text-muted-foreground tabular-nums"
          >
            Showing {formatNumber(start + 1)}–{formatNumber(start + rows.length)}{" "}
            of {formatNumber(filtered.length)}
            {filtersActive ? " matching" : ""} cards
          </p>

          <TablePagination
            page={currentPage}
            pageCount={pageCount}
            showSinglePage={loading}
            onPageChange={setPage}
          />
        </CardFooter>
      ) : null}

      <RfidCardRegisterDialog
        open={isRegisterOpen}
        onOpenChange={setRegisterOpen}
      />
      <RfidCardViewDialog
        card={viewing}
        onOpenChange={(open) => {
          if (!open) setViewing(null)
        }}
      />
      <RfidCardEditDialog
        card={editing}
        onOpenChange={(open) => {
          if (!open) setEditing(null)
        }}
      />
      <RfidCardStatusDialog
        card={changingStatus}
        onOpenChange={(open) => {
          if (!open) setChangingStatus(null)
        }}
      />
    </Card>
  )
}
