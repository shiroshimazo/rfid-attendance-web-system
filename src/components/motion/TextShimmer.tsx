import { cn } from "@/lib/Utils";
import type { ElementType, ReactNode } from "react";
import {
  textShimmerClassName,
  textShimmerKeyframes,
  textShimmerStyle,
} from "@/lib/TextShimmer";

export interface TextShimmerProps {
  children: ReactNode;
  as?: ElementType;
  duration?: number;
  className?: string;
}

export function TextShimmer({ children, as: Comp = "span", duration = 2.5, className }: TextShimmerProps) {
  return (
    <>
      <style>
        {textShimmerKeyframes}
      </style>
      <Comp
        style={textShimmerStyle(duration)}
        className={cn(
          "inline-block",
          textShimmerClassName,
          className,
        )}
      >
        {children}
      </Comp>
    </>
  );
}
