"use client";
// beui.dev/charts/line-chart

import { cn } from "@/lib/Utils";
import { LineChartContext, type LineChartProps, useLineChartModel } from "./line-chart/Context";
import { LineChartLegend } from "./line-chart/LineChartLegend";
import { LineChartPlot } from "./line-chart/LineChartPlot";
import { LineChartTooltip } from "./line-chart/LineChartTooltip";
import { XYDataTable } from "./xy/XYDataTable";

/** Compose Plot, Tooltip and Legend, or omit children for the complete chart. */
export function LineChart({
  series,
  categories,
  variant,
  curve,
  domain,
  activeId,
  defaultActiveId,
  onActiveChange,
  hiddenSeries,
  defaultHiddenSeries,
  onHiddenSeriesChange,
  formatValue,
  formatTick,
  label,
  status,
  loadingLabel,
  children,
  className,
  ...props
}: LineChartProps) {
  const model = useLineChartModel({
    series,
    categories,
    variant,
    curve,
    domain,
    activeId,
    defaultActiveId,
    onActiveChange,
    hiddenSeries,
    defaultHiddenSeries,
    onHiddenSeriesChange,
    formatValue,
    formatTick,
    label,
    status,
    loadingLabel,
  });
  return (
    <LineChartContext.Provider value={model}>
      <section
        aria-label={model.label}
        aria-busy={model.loading || undefined}
        {...props}
        data-slot="line-chart"
        className={cn("w-full min-w-0 space-y-3", className)}
      >
        {children === undefined ? (
          <>
            <LineChartPlot />
            <LineChartTooltip />
            {model.rows.length > 1 ? <LineChartLegend /> : null}
          </>
        ) : (
          children
        )}
        {/* Placeholder or stale values are not data yet. */}
        {model.loading ? null : (
          <XYDataTable
            label={model.label}
            rows={model.rows}
            categories={model.categories}
            formatValue={model.formatValue}
          />
        )}
      </section>
    </LineChartContext.Provider>
  );
}

export type { LineChartProps } from "./line-chart/Context";
export { useLineChart } from "./line-chart/Context";
export type { LineChartLegendProps } from "./line-chart/LineChartLegend";
export { LineChartLegend } from "./line-chart/LineChartLegend";
export type { LineChartPlotProps } from "./line-chart/LineChartPlot";
export { LineChartPlot } from "./line-chart/LineChartPlot";
export type { LineChartTooltipData, LineChartTooltipProps } from "./line-chart/LineChartTooltip";
export { LineChartTooltip } from "./line-chart/LineChartTooltip";
export type { XYSeries as LineChartSeries } from "./xy/Model";
export type { XYCurve as LineChartCurve } from "./xy/Path";
