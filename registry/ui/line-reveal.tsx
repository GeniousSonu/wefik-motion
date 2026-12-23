'use client'

import type { ElementType } from 'react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { cn } from '@/lib/utils'
import { animate, set } from '@/lib/wefik/wasp'
import { onScroll } from '@/lib/wefik/wasp-scroll'
import { splitText } from '@/lib/wefik/wasp-text'

export type LineRevealProps = Omit<React.HTMLAttributes<HTMLElement>, 'children'> & {
  /** Plain text. It is split where it really wraps. */
  children: string
  /** Seconds each line takes to rise. */
  duration?: number
  /** Seconds between lines. */
  stagger?: number
  /** Degrees each line is tilted by before it settles. */
  tilt?: number
  as?: ElementType
}

export function LineReveal({ children, duration = 1, stagger = 0.12, tilt = 3, as, className, ...props }: LineRevealProps) {
  const Tag = (as ?? 'p') as 'p'
  const root = useWasp<HTMLParagraphElement>(
    (element) => {
      const hidden = set(element, { opacity: 0 })
      onScroll({
        trigger: element,
        once: true,
        // Split at the last moment, so the lines are the ones on screen now and not those from before a resize.
        onEnter: () => {
          const split = splitText(element, { lines: true, mask: true })
          hidden.revert()
          // Whole again afterwards, so the text wraps by itself from then on.
          animate(split.lines, { y: ['110%', '0%'], rotate: [tilt, 0] }, { duration, stagger, onComplete: split.revert })
        },
      })
    },
    [children, duration, stagger, tilt],
  )
  return (
    <Tag key={children} {...props} ref={root} data-slot="line-reveal" className={cn(className)}>
      {children}
    </Tag>
  )
}
