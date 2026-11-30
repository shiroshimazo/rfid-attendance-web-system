import { useLayoutEffect, useRef, type RefObject } from "react"
import { spring } from "motion"

const motionQuery = "(pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)"
const printableAscii = /^[\x20-\x7e]*$/
const characterDuration = 160
const characterSampleInterval = 10
const characterSpring = spring({ keyframes: [2, 0], duration: characterDuration, bounce: 0.4 })
const characterKeyframes = Array.from({ length: characterDuration / characterSampleInterval + 1 }, (_, index) => {
  const time = index * characterSampleInterval
  return {
    opacity: 0.35 + 0.65 * (time / characterDuration),
    transform: `translateY(${characterSpring.next(time).value}px)`,
  }
})

export function useLabelInputTyping(
  viewportRef: RefObject<HTMLSpanElement | null>,
  value: unknown,
  masked: boolean,
  enabled: boolean,
) {
  const sync = useRef<() => void>(null)

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    const input = viewport?.parentElement?.querySelector("input")
    if (!viewport || !input || !enabled) return

    const media = window.matchMedia(motionQuery)
    if (masked && !CSS.supports("-webkit-text-security", "disc")) return

    const line = document.createElement("span")
    const prefix = document.createElement("span")
    const character = document.createElement("span")
    const suffix = document.createTextNode("")
    const caret = document.createElement("span")
    line.className = "lbi-typing-line"
    character.className = "lbi-typing-character"
    caret.className = "lbi-typing-caret"
    // Measure masked glyphs without putting the password in the mirror.
    if (masked) line.style.setProperty("-webkit-text-security", "disc")
    line.append(prefix, character, suffix)
    viewport.append(line, caret)

    let composing = false
    let blink: Animation | undefined
    let typing: Animation | undefined
    let previousText: string | undefined
    let previousIndex: number | undefined

    const clearTyping = () => {
      typing?.cancel()
      typing = undefined
      input.removeAttribute("data-animated-typing")
    }

    const reset = () => {
      if (previousText === undefined) return
      clearTyping()
      blink?.cancel()
      blink = undefined
      previousText = undefined
      prefix.textContent = ""
      character.textContent = ""
      suffix.data = ""
      input.removeAttribute("data-animated-caret")
    }

    const update = (event?: Event) => {
      const index = input.selectionStart
      if (
        !media.matches || composing || document.activeElement !== input ||
        input.readOnly || index === null || index !== input.selectionEnd ||
        !printableAscii.test(input.value) || getComputedStyle(input).direction !== "ltr"
      ) {
        reset()
        return
      }

      const text = input.value
      const displayText = masked ? "x".repeat(text.length) : text
      if (displayText !== previousText || index !== previousIndex || event?.type === "input") {
        clearTyping()
        const inserted = event instanceof InputEvent && event.inputType === "insertText" &&
          event.data?.length === 1 && index > 0 && text[index - 1] === event.data
        const start = inserted ? index - 1 : index
        prefix.textContent = displayText.slice(0, start)
        character.textContent = displayText.slice(start, index)
        suffix.data = displayText.slice(index)
        previousText = displayText
        previousIndex = index

        if (inserted) {
          input.setAttribute("data-animated-typing", "")
          const animation = character.animate(characterKeyframes, characterDuration)
          typing = animation
          animation.onfinish = () => {
            if (typing === animation) input.removeAttribute("data-animated-typing")
          }
        }
      }

      const scroll = input.scrollLeft
      line.style.transform = `translateX(${-scroll}px)`
      const position = prefix.getBoundingClientRect().width + character.getBoundingClientRect().width - scroll
      const x = Math.max(0, Math.min(viewport.clientWidth - 2, position))
      const transform = `translateX(${x}px)`
      const moved = caret.style.transform !== transform
      caret.style.transform = transform
      input.setAttribute("data-animated-caret", "")

      blink ??= caret.animate(
        [{ opacity: 1, offset: 0, easing: "step-end" }, { opacity: 0, offset: 0.55 }, { opacity: 0, offset: 1 }],
        { duration: 1000, iterations: Infinity },
      )
      if (moved || event?.type === "input" || event?.type === "click") blink.currentTime = 0
    }

    const listeners = new AbortController()
    const options = { signal: listeners.signal }
    input.addEventListener("compositionstart", () => { composing = true; reset() }, options)
    input.addEventListener("compositionend", () => { composing = false; update() }, options)
    input.addEventListener("blur", () => { composing = false; reset() }, options)
    for (const event of ["focus", "input", "selectionchange", "select", "keyup", "click", "scroll"]) {
      input.addEventListener(event, update, options)
    }
    media.addEventListener("change", () => update(), options)
    const observer = new ResizeObserver(() => update())
    observer.observe(viewport)
    observer.observe(line)
    sync.current = update
    update()

    return () => {
      sync.current = null
      listeners.abort()
      observer.disconnect()
      reset()
      line.remove()
      caret.remove()
    }
  }, [viewportRef, masked, enabled])

  useLayoutEffect(() => {
    sync.current?.()
  }, [value])
}
