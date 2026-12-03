"use client";

import { memo, useMemo } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/Utils";
import { useChartPortalContainer } from "./ChartContext";
import { useHeatmap } from "./HeatmapContext";
import { getHeatmapColumnMonthAnchor, isHeatmapGhostBin, type HeatmapDisplayRange } from "./HeatmapUtils";

export interface HeatmapXAxisProps {
  /** Additional class name for labels */
  className?: string;
  displayRange?: HeatmapDisplayRange;
}

const monthFmt = new Intl.DateTimeFormat("en-US", { month: "short" });

export const HeatmapXAxis = memo(function HeatmapXAxis({
  className,
  displayRange,
}: HeatmapXAxisProps) {
  const { containerRef, data, margin, xScale } = useHeatmap();

  const labels = useMemo(() => {
    const ticks: { label: string; x: number; key: string }[] = [];
    let lastMonthKey = "";

    for (let columnIndex = 0; columnIndex < data.length; columnIndex++) {
      const column = data[columnIndex];
      if (!column) {
        continue;
      }

      const bins = displayRange
        ? column.bins.filter(bin => !isHeatmapGhostBin(bin, displayRange))
        : column.bins;
      const monthAnchor = getHeatmapColumnMonthAnchor({ ...column, bins });
      if (!monthAnchor) {
        continue;
      }

      const monthKey = `${monthAnchor.getFullYear()}-${monthAnchor.getMonth()}`;
      if (monthKey === lastMonthKey) {
        continue;
      }

      ticks.push({
        label: monthFmt.format(monthAnchor),
        x: margin.left + xScale(columnIndex),
        key: monthKey,
      });
      lastMonthKey = monthKey;
    }

    return ticks;
  }, [data, displayRange, margin.left, xScale]);

  const container = useChartPortalContainer(containerRef);
  if (!container) {
    return null;
  }

  return createPortal(
    labels.map((tick) => (
      <div
        className="pointer-events-none absolute"
        key={tick.key}
        style={{
          top: 0,
          left: tick.x,
          width: 0,
          display: "flex",
          justifyContent: "flex-start",
        }}
      >
        <span
          className={cn(
            "whitespace-nowrap text-chart-label text-xs",
            className
          )}
        >
          {tick.label}
        </span>
      </div>
    )),
    container
  );
});

HeatmapXAxis.displayName = "HeatmapXAxis";

export default HeatmapXAxis;
