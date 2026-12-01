import { useLayoutEffect, useRef, type RefObject } from "react"
import { animateInputCharacter, blinkInputCaret, inputMotionQuery } from "./InputTypingMotion"

const printableAscii = /^[\x20-\x7e]*$/

export function useLabelInputTyping(
  viewportRef: RefObject<HTMLSpanElement | null>,
  value: unknown,
  masked: boolean,
  revealedPassword: boolean,
) {
  const sync = useRef<() => void>(null)

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    const input = viewport?.parentElement?.querySelector("input")
    // Native password dots use browser-specific widths that the mirror cannot measure.
    if (!viewport || !input || input.type === "password") return

    const media = window.matchMedia(inputMotionQuery)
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

    const clearMirror = () => {
      prefix.textContent = ""
      character.textContent = ""
      suffix.data = ""
    }

    const reset = () => {
      if (previousText === undefined) return
      clearTyping()
      blink?.cancel()
      blink = undefined
      previousText = undefined
      clearMirror()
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
          const animation = animateInputCharacter(character)
          typing = animation
          animation.onfinish = () => {
            if (typing !== animation) return
            typing = undefined
            input.removeAttribute("data-animated-typing")
            if (revealedPassword) clearMirror()
          }
        }
      }

      const scroll = input.scrollLeft
      line.style.transform = `translateX(${-scroll}px)`
      // Measure the visible password without leaving it in the mirror between keystrokes.
      if (revealedPassword && !typing) prefix.textContent = text.slice(0, index)
      const position = prefix.getBoundingClientRect().width + character.getBoundingClientRect().width - scroll
      if (revealedPassword && !typing) clearMirror()
      const x = Math.max(0, Math.min(viewport.clientWidth - 2, position))
      const transform = `translateX(${x}px)`
      const moved = caret.style.transform !== transform
      caret.style.transform = transform
      input.setAttribute("data-animated-caret", "")

      blink ??= blinkInputCaret(caret)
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
  }, [viewportRef, masked, revealedPassword])

  useLayoutEffect(() => {
    sync.current?.()
  }, [value])
}
