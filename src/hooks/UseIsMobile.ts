import * as React from "react"

const mobileBreakpoint = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const mobileMediaQuery = typeof window !== "undefined" ? window.matchMedia(`(max-width: ${mobileBreakpoint - 1}px)`) : null
    const onChange = () => {
      setIsMobile(typeof window !== "undefined" ? window.innerWidth < mobileBreakpoint : false)
    }

    if (mobileMediaQuery) {
      mobileMediaQuery.addEventListener("change", onChange)
    }
    setIsMobile(typeof window !== "undefined" ? window.innerWidth < mobileBreakpoint : false)

    return () => {
      if (mobileMediaQuery) {
        mobileMediaQuery.removeEventListener("change", onChange)
      }
    }
  }, [])

  return !!isMobile
}
