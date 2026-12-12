import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";

const SKELETON_ROW_COUNT = 6;

/** One placeholder row mirroring StudentsTable: avatar + name, ID, program
 *  badge, year level, section, status badge and the view action, with the
 *  same columns hidden below the same breakpoints as the real table. */
function SkeletonRow() {
  return (
    <TableRow aria-hidden="true">
      <TableCell className="px-3">
        <div className="flex items-center gap-2">
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="min-w-0 space-y-1.5">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3 w-28 md:hidden" />
          </div>
        </div>
      </TableCell>
      <TableCell className="hidden px-3 md:table-cell">
        <Skeleton className="h-4 w-16" />
      </TableCell>
      <TableCell className="hidden px-3 lg:table-cell">
        <Skeleton className="h-5 w-12 rounded-full" />
      </TableCell>
      <TableCell className="hidden px-3 lg:table-cell">
        <Skeleton className="h-4 w-14" />
      </TableCell>
      <TableCell className="hidden px-3 xl:table-cell">
        <Skeleton className="h-4 w-10" />
      </TableCell>
      <TableCell className="px-3">
        <Skeleton className="h-5 w-36 rounded-full" />
      </TableCell>
      <TableCell className="px-3">
        <Skeleton className="ml-auto size-8 rounded-full" />
      </TableCell>
    </TableRow>
  );
}

/** Mirrors the panel layout — heading, filters, table header and rows,
 *  footer — so the page does not shift once data lands. */
export function PanelSkeleton() {
  return (
    <>
      <div aria-hidden="true" className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-5 w-full max-w-lg" />
        </div>
      </div>
    <Card aria-busy="true" aria-label="Loading students">
      <CardHeader>
        <Skeleton className="h-5 w-40" />
        <Skeleton className="mt-2 h-4 w-72" />
      </CardHeader>
      <CardContent className="space-y-4">
        <div aria-hidden="true" className="flex flex-wrap items-start gap-x-4 gap-y-1">
          <Skeleton className="my-[7px] h-[30px] w-60" />
          <Skeleton className="my-[7px] h-[30px] w-40" />
          <Skeleton className="my-[7px] h-[30px] w-40" />
          <Skeleton className="my-[7px] h-[30px] w-44" />
          <Skeleton className="my-[7px] h-[30px] w-40" />
        </div>
        <div aria-hidden="true" className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="px-3">
                  <Skeleton className="h-4 w-28" />
                </TableHead>
                <TableHead className="hidden px-3 md:table-cell">
                  <Skeleton className="h-4 w-20" />
                </TableHead>
                <TableHead className="hidden px-3 lg:table-cell">
                  <Skeleton className="h-4 w-16" />
                </TableHead>
                <TableHead className="hidden px-3 lg:table-cell">
                  <Skeleton className="h-4 w-20" />
                </TableHead>
                <TableHead className="hidden px-3 xl:table-cell">
                  <Skeleton className="h-4 w-14" />
                </TableHead>
                <TableHead className="px-3">
                  <Skeleton className="h-4 w-32" />
                </TableHead>
                <TableHead className="px-3">
                  <Skeleton className="ml-auto h-4 w-12" />
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => (
                <SkeletonRow key={index} />
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      <CardFooter className="flex-wrap justify-between gap-3">
        <Skeleton aria-hidden="true" className="h-4 w-52" />
        <div aria-hidden="true" className="flex gap-1.5">
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-8" />
        </div>
      </CardFooter>
    </Card>
    </>
  );
}
