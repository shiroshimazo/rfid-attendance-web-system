"use client"

import { useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"
import type { ComponentProps, CSSProperties } from "react"
import { Eye, EyeOff } from "lucide-react"
import { useLabelInputTyping } from "./UseLabelInputTyping"

/* Adapted from https://bencho.dev/blocks/label-input

   MIT License
   Copyright (c) 2026 Lorenzo Cabra

   Permission is hereby granted, free of charge, to any person obtaining a copy
   of this software and associated documentation files (the "Software"), to deal
   in the Software without restriction, including without limitation the rights
   to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
   copies of the Software, and to permit persons to whom the Software is
   furnished to do so, subject to the following conditions:

   The above copyright notice and this permission notice shall be included in all
   copies or substantial portions of the Software.

   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
   IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
   FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
   AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
   LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
   OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
   SOFTWARE. */

/* ══ Label input ══════════════════════════════════════════
   A field whose label is its placeholder until you are in it.
   On focus the label lifts into the top edge with a small hop
   running along its letters, the outline darkens in place, and
   the top line parts under the label from its middle outward.

   ── ONE THING MOVES ─────────────────────────────────────
   It used to DRAW its outline out of the notch, both ways
   round the field — and that was the field performing, which
   is too much for a thing you focus forty times a day. Now the
   outline is always whole; focus only changes its ink and
   opens the gap. The label is the event, and the line makes
   room for it.

   The gap is two short paths across the notch, each from the
   middle to one side, retracted from the middle outward by a
   negative dash offset. */

const defaultWidth = 280
const height = 40
/* the lifted label's size, against its resting one */
const labelScale = 0.78
/* the stroke sits half a stroke inside the box so none of it
   is clipped by the svg's own edge */
const inset = 0.75

const coarsePointerQuery = "(pointer: coarse)"

function subscribeToPointer(change: () => void) {
  const query = window.matchMedia(coarsePointerQuery)
  query.addEventListener("change", change)
  return () => query.removeEventListener("change", change)
}

interface LabelInputProps extends Omit<ComponentProps<"input">, "type"> {
  /* A different kind of field starts empty. Give each credential
     its own input so an email left in a password box cannot be
     shown in the clear. */
  field?: "Email" | "Password"
  label?: string
  /* override the theme corner in px — at half the height it is a pill */
  corner?: number
  /* a showcase, not a form: on a touch screen, keep the device's
     keyboard down. Off by default — a real field wants its
     keyboard — and the bench turns it on for its feed */
  showcase?: boolean
}

export function LabelInput({
  field = "Email",
  label: labelText = field,
  corner,
  showcase = false,
  id,
  className,
  name,
  placeholder = " ",
  autoComplete,
  inputMode,
  style,
  disabled,
  ...props
}: LabelInputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const isPassword = field === "Password"
  const [flip, setFlip] = useState(0)
  const showPassword = flip % 2 === 1
  const masked = isPassword && !showPassword
  const typingViewport = useRef<HTMLSpanElement>(null)
  useLabelInputTyping(typingViewport, props.value, masked, isPassword && !masked)
  const quiet = useSyncExternalStore(
    showcase ? subscribeToPointer : noSubscription,
    () => showcase && window.matchMedia(coarsePointerQuery).matches,
    () => false,
  )

  /* the notch is the label's own width, so it is measured */
  const box = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLLabelElement>(null)
  const [{ width, labelWidth, themeRadius }, setSize] = useState({
    width: defaultWidth,
    labelWidth: 40,
    themeRadius: 8,
  })

  useLayoutEffect(() => {
    const boxElement = box.current
    const labelElement = label.current
    if (!boxElement || !labelElement) return

    const observer = new ResizeObserver(() => {
      const width = boxElement.clientWidth
      const labelWidth = labelElement.offsetWidth
      // The SVG outline needs the same radius as rounded-md, resolved to pixels.
      const themeRadius = parseFloat(getComputedStyle(boxElement).borderTopLeftRadius)
      if (width > 0) setSize({ width, labelWidth, themeRadius })
    })
    observer.observe(boxElement)
    observer.observe(labelElement)
    return () => observer.disconnect()
  }, [corner])

  /* ── where the label sits, and the gap it leaves ─────────
     Never inside the corner's curve: the notch has to open on
     the straight part of the top edge, so a rounder field
     starts its label further in. */
  const radius = Math.min(height / 2, Math.max(0, corner ?? themeRadius))
  const labelX = Math.max(14, radius + 4)
  const gapStart = Math.max(radius, labelX - 5)
  const gapEnd = labelX + labelWidth * labelScale + 5
  const arc = radius - inset
  const rightEdge = width - inset
  const bottomEdge = height - inset
  const bottomMiddle = width / 2
  /* the gap, as two halves from its middle to each side */
  const gapMiddle = (gapStart + gapEnd) / 2
  const gapLeft = `M${gapMiddle},${inset} L${gapStart},${inset}`
  const gapRight = `M${gapMiddle},${inset} L${gapEnd},${inset}`
  /* right: from the notch, clockwise, to the bottom middle */
  const right = arc > 0
    ? `M${gapEnd},${inset} L${width - radius},${inset} A${arc},${arc} 0 0 1 ${rightEdge},${radius} L${rightEdge},${height - radius} A${arc},${arc} 0 0 1 ${width - radius},${bottomEdge} L${bottomMiddle},${bottomEdge}`
    : `M${gapEnd},${inset} L${rightEdge},${inset} L${rightEdge},${bottomEdge} L${bottomMiddle},${bottomEdge}`
  /* left: from the notch, the other way round, to the same point */
  const left = arc > 0
    ? `M${gapStart},${inset} L${radius},${inset} A${arc},${arc} 0 0 0 ${inset},${radius} L${inset},${height - radius} A${arc},${arc} 0 0 0 ${radius},${bottomEdge} L${bottomMiddle},${bottomEdge}`
    : `M${gapStart},${inset} L${inset},${inset} L${inset},${bottomEdge} L${bottomMiddle},${bottomEdge}`

  return (
    <div className={className ? `lbi ${className}` : "lbi"}>
      <div
        className="lbi-box rounded-md"
        ref={box}
        style={{
          borderRadius: corner === undefined ? undefined : radius,
          "--lbi-height": `${height}px`,
          "--lbi-x": `${labelX}px`,
          "--lbi-end": `${isPassword ? 48 : labelX}px`,
          "--lbi-label-scale": labelScale,
        } as CSSProperties}
      >
        <svg
          className="lbi-ring"
          width="100%"
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d={right} />
          <path d={left} />
          <path className="lbi-gap" d={gapLeft} pathLength={1} />
          <path className="lbi-gap" d={gapRight} pathLength={1} />
        </svg>

        <input
          id={inputId}
          className="lbi-field"
          aria-label={labelText}
          data-flip={flip > 0 ? flip % 2 : undefined}
          /* ── no autofill, when it is only being shown ───────
             An email or password box is an invitation: the browser
             drops its saved addresses under it, a password manager
             pins its badge in it, the phone offers a contact. On
             the bench it is a preview, not a form, so it is a plain
             text field — a hidden password masked by the font
             rather than by the type — named so Safari takes it for
             a search, and marked off for the managers that read
             their own attribute. A real form keeps native password
             masking and allows autofill. */
          /* Text inputs expose caret position. Form validation and
             inputMode handle the email format and keyboard. */
          type={masked && !showcase ? "password" : "text"}
          name={showcase ? "search-preview" : name}
          data-1p-ignore={showcase || undefined}
          data-lpignore={showcase ? "true" : undefined}
          data-bwignore={showcase || undefined}
          data-form-type={showcase ? "other" : undefined}
          autoCorrect="off"
          autoCapitalize="off"
          autoComplete={showcase ? "off" : autoComplete ?? (isPassword ? "current-password" : "email")}
          spellCheck={false}
          disabled={disabled}
          placeholder={placeholder}
          /* ── no keyboard, when it is only being shown ─────
             In a feed you are scrolling on a phone, a tap that
             lands on the field threw the keyboard up over the
             page. inputMode "none" keeps everything the block is
             about — the focus, the label lifting, the gap
             opening — and only tells the device not to raise its
             keyboard. A mouse and a hardware keyboard are
             untouched, and so is any real use of this field. */
          inputMode={quiet ? "none" : inputMode ?? (isPassword ? undefined : "email")}
          style={{
            ...(showcase && masked ? { WebkitTextSecurity: "disc" } : {}),
            ...style,
          } as CSSProperties}
          {...props}
        />

        <label className="lbi-label" htmlFor={inputId} ref={label}>
          {[...labelText].map((character, index) => (
            <span key={index} style={{ "--i": index } as CSSProperties}>{character}</span>
          ))}
        </label>

        <span className="lbi-typing" ref={typingViewport} aria-hidden="true" />

        {isPassword && (
          <button
            className="lbi-eye"
            type="button"
            data-show={showPassword}
            disabled={disabled}
            /* keep focus in the field: the eye is a toggle on
               what you are typing, not somewhere to go */
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => setFlip((count) => count + 1)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            <Eye size={16} strokeWidth={2} aria-hidden="true" />
            <EyeOff size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  )
}

function noSubscription() {
  return () => {}
}
