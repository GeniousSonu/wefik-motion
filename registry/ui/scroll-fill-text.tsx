'use client'

import { useWasp } from '@/hooks/wefik/use-wasp'
import { splitText } from '@/lib/wefik/wasp-text'
import { onScroll } from '@/lib/wefik/wasp-scroll'
import { cn } from '@/lib/utils'

/** As pale as text may be on white and on black while people can still read it. */
const DIM = 0.56

export type ScrollFillTextProps = Omit<React.HTMLAttributes<HTMLParagraphElement>, 'children'> & {
  /** The paragraph text to light up word by word. */
  text: string
  /** Font size (any CSS value). */
  fontSize?: string
  /** How far through the viewport trigger the fill ends, 0–1. */
  fillEnd?: number
}

/** A paragraph whose words light up progressively as you scroll past them. */
export function ScrollFillText({
  text,
  fontSize,
  fillEnd = 0.65,
  className,
  style,
  ...props
}: ScrollFillTextProps) {
  const root = useWasp<HTMLParagraphElement>(
    (el) => {
      const { words } = splitText(el)
      if (!words.length) return

      const count = words.length
      // Words not reached yet are paler, and still readable
      words.forEach((w) => { w.style.opacity = String(DIM); w.style.transition = 'none' })

      onScroll({
        trigger: el,
        start: 'top 80%',
        end: `bottom ${Math.round((1 - fillEnd) * 100)}%`,
        scrub: 0.3,
        onUpdate({ progress }) {
          words.forEach((word, i) => {
            // Each word lights up when progress passes its threshold
            const threshold = i / count
            const lit = Math.max(0, Math.min(1, (progress - threshold) / (1 / count)))
            word.style.opacity = `${DIM + (1 - DIM) * lit}`
          })
        },
      })
    },
    [text, fillEnd],
  )

  return (
    <p
      {...props}
      ref={root}
      data-slot="scroll-fill-text"
      className={cn('leading-relaxed', className)}
      style={{ fontSize, ...style }}
    >
      {text}
    </p>
  )
}
