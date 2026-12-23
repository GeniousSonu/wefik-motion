'use client'

import { type ReactNode } from 'react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { enter, stagger, type EntranceName } from '@/lib/wefik/wasp'
import { onScroll } from '@/lib/wefik/wasp-scroll'
import { cn } from '@/lib/utils'

export type ScrollRevealProps = React.HTMLAttributes<HTMLDivElement> & {
  /** Which WASP entrance preset to use. */
  preset?: EntranceName
  /** Animation duration in seconds. */
  duration?: number
  /** Stagger delay between children in seconds. Use 0 to animate all together. */
  staggerDelay?: number
  /** Play only once; do not reverse when scrolled back past. */
  once?: boolean
  /** CSS selector for the children to animate (defaults to direct children). */
  selector?: string
  children: ReactNode
}

/**
 * Wraps any content and brings it in with a WASP entrance when it enters the viewport.
 * Children can be staggered, and the animation can replay on scroll-back.
 */
export function ScrollReveal({
  preset = 'rise',
  duration = 0.7,
  staggerDelay = 0.08,
  once = true,
  selector,
  className,
  children,
  ...props
}: ScrollRevealProps) {
  const root = useWasp<HTMLDivElement>((el) => {
    const targets = selector ? el.querySelectorAll(selector) : [...el.children]
    if (!targets.length) return

    const anim = enter(targets, preset, {
      duration,
      stagger: staggerDelay > 0 ? stagger(staggerDelay) : undefined,
      autoplay: false,
    })

    onScroll({
      trigger: el,
      start: 'top 88%',
      end: 'bottom top',
      once,
      reverse: !once,
      animation: anim,
      scrub: false,
    })
  }, [preset, duration, staggerDelay, once, selector])

  return (
    <div
      {...props}
      ref={root}
      data-slot="scroll-reveal"
      className={cn(className)}
    >
      {children}
    </div>
  )
}
