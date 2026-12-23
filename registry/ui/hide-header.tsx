'use client'

import { useEffect, useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const css = `
.wefik-hide-header {
  position: sticky; top: 0; z-index: 40; will-change: transform;
  transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}
.wefik-hide-header[data-hidden="true"] { transform: translateY(-110%); }
@media (prefers-reduced-motion: reduce) { .wefik-hide-header { transition: none; } }
`

export type HideHeaderProps = React.HTMLAttributes<HTMLElement> & {
  /** px scrolled down before the header hides. */
  threshold?: number
  /** Inner content of the header. */
  children: React.ReactNode
  as?: 'header' | 'div' | 'nav'
}

/** A header that hides on scroll-down and returns on scroll-up. */
export function HideHeader({ threshold = 60, children, as: Tag = 'header', className, style, ...props }: HideHeaderProps) {
  const motionSafe = useMotionSafe()
  const [hidden, setHidden] = useState(false)
  const lastY = useRef(0)
  const ticking = useRef(false)

  useEffect(() => {
    const onScroll = () => {
      if (ticking.current) return
      ticking.current = true
      requestAnimationFrame(() => {
        const y = window.scrollY
        const dy = y - lastY.current
        if (dy > threshold && y > 80) {
          setHidden(true)
        } else if (dy < -8) {
          setHidden(false)
        }
        lastY.current = y
        ticking.current = false
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold])

  return (
    <>
      <style href="wefik-hide-header" precedence="default">{css}</style>
      <Tag
        {...(props as React.HTMLAttributes<HTMLElement>)}
        data-slot="hide-header"
        data-hidden={motionSafe ? hidden : undefined}
        className={cn('wefik-hide-header', className)}
        style={style}
      >
        {children}
      </Tag>
    </>
  )
}
