'use client'

import { type ReactNode } from 'react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { onScroll } from '@/lib/wefik/wasp-scroll'
import { animate } from '@/lib/wefik/wasp'
import { cn } from '@/lib/utils'

export type StackingCardsProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** Height each card occupies in the scroll timeline (more = slower stack). */
  stepHeight?: number
  /** How much each buried card shrinks; 0.03 = 3% smaller per depth level. */
  shrinkPerLevel?: number
  children: ReactNode
}

/**
 * Cards that pin and stack as you scroll. Each new card slides on top; the ones beneath
 * shrink slightly to signal depth.
 */
export function StackingCards({ stepHeight = 350, shrinkPerLevel = 0.03, className, style, children, ...props }: StackingCardsProps) {
  const root = useWasp<HTMLDivElement>(
    (el) => {
      const cards = [...el.querySelectorAll<HTMLElement>('[data-card]')]
      const count = cards.length

      cards.forEach((card, i) => {
        if (i < count - 1) {
          // When the NEXT card enters, shrink this card
          const nextCard = cards[i + 1]
          onScroll({
            trigger: nextCard,
            start: 'top top',
            end: `+=${stepHeight}`,
            scrub: 0.4,
            animation: animate(
              card,
              { scale: [1, 1 - shrinkPerLevel], y: [0, -12] },
              { duration: 1, ease: 'linear', autoplay: false },
            ),
          })
        }
      })
    },
    [stepHeight, shrinkPerLevel],
  )

  return (
    <div
      {...props}
      ref={root}
      data-slot="stacking-cards"
      className={cn('relative', className)}
      style={style}
    >
      {children}
    </div>
  )
}

export type StackingCardProps = React.HTMLAttributes<HTMLDivElement> & {
  /** Background gradient or colour, as a Tailwind class or CSS string. */
  color?: string
  children: ReactNode
}

/** A single card in a StackingCards sequence. Must be a direct child of StackingCards. */
export function StackingCard({ color, className, style, children, ...props }: StackingCardProps) {
  return (
    <div
      {...props}
      data-card
      className={cn('sticky top-0 flex min-h-screen items-start justify-center pt-24 will-change-transform', className)}
    >
      <div
        className="w-full max-w-2xl rounded-2xl p-8 shadow-xl"
        style={{ background: color, ...style }}
      >
        {children}
      </div>
    </div>
  )
}
