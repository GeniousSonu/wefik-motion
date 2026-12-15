'use client'

import { useCallback, useRef, useState, type ElementType } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useRafLoop } from '@/hooks/wefik/use-raf-loop'
import { cn } from '@/lib/utils'

const graphemes = (text: string) => [...new Intl.Segmenter().segment(text)].map((part) => part.segment)

/** `text` with everything right of `progress` (0 to 1) replaced by random characters. */
export function scrambleFrame(text: string, progress: number, random: () => number, characters: string): string {
  const parts = graphemes(text)
  const revealed = Math.floor(progress * parts.length)
  return parts
    .map((part, index) => (index < revealed || /^\s+$/.test(part) ? part : characters[Math.floor(random() * characters.length)]))
    .join('')
}

export type TextScrambleProps = Omit<React.HTMLAttributes<HTMLElement>, 'children'> & {
  text: string
  /** Milliseconds. */
  duration?: number
  trigger?: 'view' | 'hover'
  /** Pool the random characters are drawn from. */
  characters?: string
  as?: ElementType
}

export function TextScramble({
  text,
  duration = 900,
  trigger = 'view',
  characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&',
  as,
  className,
  onPointerEnter,
  ...props
}: TextScrambleProps) {
  const Tag = (as ?? 'span') as 'span'
  const element = useRef<HTMLSpanElement>(null)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(element)
  const [hovered, setHovered] = useState(false)
  const [finished, setFinished] = useState<string | null>(null)
  const [frame, setFrame] = useState<{ text: string; value: string } | null>(null)
  const started = useRef<{ text: string; time: number } | null>(null)
  const running = motionSafe && finished !== text && (trigger === 'view' ? onScreen : hovered)

  const tick = useCallback(
    (time: number) => {
      if (started.current?.text !== text) started.current = { text, time }
      const progress = Math.min(1, (time - started.current.time) / Math.max(duration, 1))
      setFrame({ text, value: scrambleFrame(text, progress, Math.random, characters) })
      if (progress === 1) {
        started.current = null
        setFinished(text)
      }
    },
    [text, duration, characters],
  )
  useRafLoop(tick, running)

  return (
    <Tag
      {...props}
      ref={element}
      className={cn('inline-block', className)}
      onPointerEnter={(event) => {
        if (trigger === 'hover') {
          started.current = null
          setFinished(null)
          setHovered(true)
        }
        onPointerEnter?.(event)
      }}
    >
      {/* Screen readers hear the real text once, never the noise. */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{running && frame?.text === text ? frame.value : text}</span>
    </Tag>
  )
}
