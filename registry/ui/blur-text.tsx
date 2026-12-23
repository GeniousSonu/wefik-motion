'use client'

import type { ElementType } from 'react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { cn } from '@/lib/utils'
import { animate } from '@/lib/wefik/wasp'
import { onScroll } from '@/lib/wefik/wasp-scroll'
import { splitText } from '@/lib/wefik/wasp-text'

export type BlurTextProps = Omit<React.HTMLAttributes<HTMLElement>, 'children'> & {
  text: string
  /** What comes into focus one after another. */
  by?: 'words' | 'chars'
  /** How far out of focus each piece starts, in pixels. */
  blur?: number
  /** Seconds each piece takes. */
  duration?: number
  /** Seconds between one piece and the next. */
  stagger?: number
  as?: ElementType
}

export function BlurText({ text, by = 'words', blur = 12, duration = 0.9, stagger = 0.08, as, className, ...props }: BlurTextProps) {
  const Tag = (as ?? 'p') as 'p'
  const root = useWasp<HTMLParagraphElement>(
    (element) => {
      const split = splitText(element, { chars: by === 'chars' })
      onScroll({
        trigger: element,
        once: true,
        animation: animate(split[by], { opacity: [0, 1], filter: [`blur(${blur}px)`, 'blur(0px)'], y: ['0.3em', '0em'] }, { duration, stagger, ease: 'out', onComplete: split.revert }),
      })
    },
    [text, by, blur, duration, stagger],
  )
  // A new sentence is a new element, because the old one has been taken apart.
  return (
    <Tag key={text} {...props} ref={root} data-slot="blur-text" className={cn(className)}>
      {text}
    </Tag>
  )
}
