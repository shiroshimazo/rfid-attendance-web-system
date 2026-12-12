"use client"

import { useEffect } from "react"
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react"
import { cn } from "@/lib/Utils"
import type { RecoveryStep } from "@/features/auth/PasswordRecovery"

const steps = [
  { key: "email", label: "Email" },
  { key: "code", label: "Verify code" },
  { key: "password", label: "New password" },
] as const

// Spring values from Design Bookmark's Step Progress source, with unit mass.
const springs = {
  track: { type: "spring", stiffness: 160, damping: 22 },
  fill: { type: "spring", stiffness: 260, damping: 24 },
  check: { type: "spring", stiffness: 140, damping: 20 },
  pop: { type: "spring", stiffness: 500, damping: 14 },
  active: { type: "spring", stiffness: 300, damping: 26 },
} as const

const stepEntranceStaggerSeconds = 0.04

function StepMarker({
  number,
  current,
  complete,
  reduced,
}: {
  number: number
  current: boolean
  complete: boolean
  reduced: boolean
}) {
  const scale = useMotionValue(1)

  useEffect(() => {
    if (reduced) {
      scale.set(1)
      return
    }
    if (current) scale.set(0.7)
    const animation = animate(scale, 1, { ...springs.pop, velocity: current ? 6 : 0 })
    return () => animation.stop()
  }, [current, reduced, scale])

  return (
    <motion.span
      aria-hidden="true"
      style={{ scale }}
      className="bg-muted text-muted-foreground relative grid size-8 place-items-center rounded-full text-[13px] font-semibold"
    >
      <motion.span
        className="bg-primary absolute inset-0 rounded-full"
        initial={false}
        animate={{ opacity: current ? 1 : 0 }}
        transition={reduced ? { duration: 0 } : springs.active}
      />
      <motion.span
        className="bg-primary absolute inset-0 rounded-full"
        initial={false}
        animate={{ opacity: complete ? 1 : 0 }}
        transition={reduced ? { duration: 0 } : springs.fill}
      />
      <motion.b
        className={cn("relative font-semibold", current && "text-primary-foreground")}
        initial={false}
        animate={{ opacity: complete ? 0 : 1 }}
        transition={reduced ? { duration: 0 } : springs.fill}
      >
        {number}
      </motion.b>
      <svg className="text-primary-foreground absolute size-4" viewBox="0 0 24 24" fill="none">
        <motion.path
          d="M5 12.5l4.5 4.5L19 7.5"
          stroke="currentColor"
          strokeWidth={2.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{ pathLength: complete ? 1 : 0, opacity: complete ? 1 : 0 }}
          transition={reduced ? { duration: 0 } : { ...springs.check, delay: complete ? 0.12 : 0 }}
        />
      </svg>
    </motion.span>
  )
}

export function RecoveryProgress({ step }: { step: RecoveryStep }) {
  const reduced = useReducedMotion() ?? false
  const current = step === "complete" ? steps.length : steps.findIndex((item) => item.key === step)

  return (
    <div className="relative my-3">
      <div aria-hidden="true" className="bg-muted absolute inset-x-1/6 top-3.5 h-1 overflow-hidden rounded-sm">
        <motion.div
          className="bg-primary size-full origin-left"
          initial={false}
          animate={{ scaleX: Math.min(current / (steps.length - 1), 1) }}
          transition={reduced ? { duration: 0 } : springs.track}
        />
      </div>
      <ol aria-label="Password recovery progress" className="relative grid grid-cols-3">
        {steps.map((item, index) => {
          const complete = index < current
          const active = index === current
          return (
            <motion.li
              key={item.key}
              aria-current={active ? "step" : undefined}
              className="flex min-w-0 flex-col items-center gap-2.5"
              initial={reduced ? false : { opacity: 0, filter: "blur(4px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              transition={reduced ? { duration: 0 } : { duration: 0.35, delay: (index + 1) * stepEntranceStaggerSeconds, ease: [0.23, 1, 0.32, 1] }}
            >
              <StepMarker number={index + 1} current={active} complete={complete} reduced={reduced} />
              <span className={cn("text-xs", index <= current ? "text-foreground" : "text-muted-foreground")}>
                {item.label}
                <span className="sr-only">{complete ? ", completed" : active ? ", current step" : ", upcoming"}</span>
              </span>
            </motion.li>
          )
        })}
      </ol>
    </div>
  )
}
