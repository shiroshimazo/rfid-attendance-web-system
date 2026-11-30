import { spring } from "motion"

export const inputMotionQuery = "(pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)"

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

export function animateInputCharacter(character: HTMLElement) {
  return character.animate(characterKeyframes, characterDuration)
}

export function blinkInputCaret(caret: HTMLElement) {
  return caret.animate(
    [{ opacity: 1, offset: 0, easing: "step-end" }, { opacity: 0, offset: 0.55 }, { opacity: 0, offset: 1 }],
    { duration: 1000, iterations: Infinity },
  )
}
