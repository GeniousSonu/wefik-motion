'use client'

import { useEffect, useRef } from 'react'

/** Calls `callback(time, delta)` every frame while `active` and the tab is visible. Delta is capped at 64ms. */
export function useRafLoop(callback: (time: number, delta: number) => void, active: boolean): void {
  const latest = useRef(callback)
  useEffect(() => {
    latest.current = callback
  })

  useEffect(() => {
    if (!active) return
    let frame = 0
    let last: number | undefined

    const tick = (time: number) => {
      latest.current(time, last === undefined ? 0 : Math.min(time - last, 64))
      last = time
      frame = requestAnimationFrame(tick)
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      last = undefined
    }
    const sync = () => {
      stop()
      if (!document.hidden) frame = requestAnimationFrame(tick)
    }

    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      document.removeEventListener('visibilitychange', sync)
      stop()
    }
  }, [active])
}
