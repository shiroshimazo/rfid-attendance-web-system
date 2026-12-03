"use client"

import * as React from "react"
import { BarChart3 } from "lucide-react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import { useReducedMotion } from "motion/react"

import { ReportDataArea } from "@/features/reports/ReportLoading"
import { EmptyState } from "@/components/EmptyState"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/Chart"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs"
import type { GroupBreakdown } from "@/features/reports/Panel"
import { formatNumber } from "@/lib/Format"

const chartConfig = {
  present: { label: "Present", color: "var(--chart-2)" },
  absent: { label: "Absent", color: "var(--destructive)" },
} satisfies ChartConfig

type Grouping = "program" | "yearLevel"

const maxGroups = 10

export function GroupBreakdownChart({
  byProgram,
  byYearLevel,
}: {
  byProgram: GroupBreakdown[]
  byYearLevel: GroupBreakdown[]
}) {
  const reduceMotion = useReducedMotion()
  const [grouping, setGrouping] = React.useState<Grouping>("program")
  const source = grouping === "program" ? byProgram : byYearLevel

  const groups = React.useMemo(
    () => [...source].sort((a, b) => (b.rate ?? -1) - (a.rate ?? -1)).slice(0, maxGroups),
    [source]
  )

  const groupLabel = grouping === "program" ? "program" : "year level"
  const truncated = source.length > groups.length

  return (
    <Card data-print="block">
      <CardHeader>
        <CardTitle>
          Attendance by {grouping === "program" ? "Program" : "Year level"}
        </CardTitle>
        <CardDescription>
          {truncated
            ? `Top ${maxGroups} of ${formatNumber(source.length)} groups by attendance rate`
            : `Present against absent students per ${groupLabel}, highest rate first`}
        </CardDescription>
        <CardAction>
          <Tabs
            value={grouping}
            onValueChange={(value) => setGrouping(value as Grouping)}
          >
            <TabsList aria-label="Group attendance by">
              <TabsTrigger value="program">Program</TabsTrigger>
              <TabsTrigger value="yearLevel">Year level</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ReportDataArea>
          {groups.length > 0 ? (
            <ChartContainer
              config={chartConfig}
              role="img"
              aria-label={`Present and absent students per ${groupLabel}`}
              className="aspect-auto h-64 w-full"
            >
              <BarChart
                accessibilityLayer
                data={groups}
                margin={{ left: 4, right: 12 }}
              >
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="group"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  interval={0}
                  minTickGap={4}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={36}
                  allowDecimals={false}
                  tickFormatter={(value: number) => formatNumber(value)}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dashed" />}
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar
                  isAnimationActive={!reduceMotion}
                  animationDuration={900}
                  animationEasing="ease-out"
                  dataKey="present"
                  fill="var(--color-present)"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  isAnimationActive={!reduceMotion}
                  animationDuration={900}
                  animationEasing="ease-out"
                  dataKey="absent"
                  fill="var(--color-absent)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          ) : (
            <EmptyState
              icon={BarChart3}
              title="No groups to chart"
              description="Add student class details to see attendance by group."
            />
          )}
        </ReportDataArea>
      </CardContent>
    </Card>
  )
}
