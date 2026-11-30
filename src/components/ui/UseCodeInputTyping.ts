import { useLayoutEffect, useRef } from "react"
import { animateInputCharacter, blinkInputCaret, inputMotionQuery } from "./InputTypingMotion"

export function useCodeInputTyping(enabled: boolean, value: string) {
  const caretRef = useRef<HTMLSpanElement>(null)
  const digitRef = useRef<HTMLSpanElement>(null)
  const animateDigit = useRef<((input: HTMLInputElement | null, value: string) => void) | null>(null)
  const sync = useRef<(() => void) | null>(null)

  useLayoutEffect(() => {
    const caret = caretRef.current
    const digit = digitRef.current
    const group = caret?.parentElement
    if (!enabled || !caret || !digit || !group) return

    const media = window.matchMedia(inputMotionQuery)
    let activeInput: HTMLInputElement | undefined
    let blink: Animation | undefined
    let typingInput: HTMLInputElement | undefined
    let typing: Animation | undefined

    const clearCaret = () => {
      activeInput?.removeAttribute("data-animated-caret")
      activeInput = undefined
      caret.removeAttribute("data-visible")
      blink?.cancel()
      blink = undefined
    }

    const clearDigit = () => {
      typing?.cancel()
      typing = undefined
      typingInput?.removeAttribute("data-animated-typing")
      typingInput = undefined
      digit.textContent = ""
    }

    const updateCaret = () => {
      const input = document.activeElement
      if (
        !media.matches || !(input instanceof HTMLInputElement) || input.parentElement !== group ||
        input.matches(":disabled") || input.readOnly || input.selectionStart !== input.selectionEnd
      ) {
        clearCaret()
        return
      }

      if (activeInput !== input) activeInput?.removeAttribute("data-animated-caret")
      activeInput = input
      input.setAttribute("data-animated-caret", "")
      const x = input.offsetLeft + input.offsetWidth / 2
      const y = input.offsetTop + input.offsetHeight / 2
      const digitOffset = input.value ? (input.selectionStart === 0 ? "-" : "+") + " 0.5ch" : ""
      const transform = `translate(calc(${x}px - 0.75px ${digitOffset}), ${y}px) translateY(-50%)`
      const moved = caret.style.transform !== transform
      caret.style.transform = transform
      caret.setAttribute("data-visible", "")
      blink ??= blinkInputCaret(caret)
      if (moved) blink.currentTime = 0
    }

    animateDigit.current = (input, value) => {
      if (!input || !media.matches) return

      clearDigit()
      typingInput = input
      input.setAttribute("data-animated-typing", "")
      digit.textContent = value
      Object.assign(digit.style, {
        left: `${input.offsetLeft}px`,
        top: `${input.offsetTop}px`,
        width: `${input.offsetWidth}px`,
        height: `${input.offsetHeight}px`,
        color: input.matches(":focus-visible") ? "var(--code-input-focus-ink, currentColor)" : "",
      })
      const animation = animateInputCharacter(digit)
      typing = animation
      animation.onfinish = () => { if (typing === animation) clearDigit() }
    }

    const listeners = new AbortController()
    const options = { signal: listeners.signal }
    for (const event of ["focusin", "input", "selectionchange", "select", "keyup", "click"]) {
      group.addEventListener(event, updateCaret, options)
    }
    group.addEventListener("focusout", (event) => {
      if (event.relatedTarget instanceof Node && group.contains(event.relatedTarget)) return
      clearDigit()
      clearCaret()
    }, options)
    media.addEventListener("change", () => {
      if (!media.matches) clearDigit()
      updateCaret()
    }, options)
    const observer = new ResizeObserver(() => {
      clearDigit()
      updateCaret()
    })
    observer.observe(group)
    for (const input of group.querySelectorAll("input")) observer.observe(input)
    sync.current = () => {
      if (typingInput && typingInput.value !== digit.textContent) clearDigit()
      updateCaret()
    }
    updateCaret()

    return () => {
      animateDigit.current = null
      sync.current = null
      listeners.abort()
      observer.disconnect()
      clearDigit()
      clearCaret()
    }
  }, [enabled])

  useLayoutEffect(() => {
    sync.current?.()
  }, [value])

  return { caretRef, digitRef, animateDigit }
}
