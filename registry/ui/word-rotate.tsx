'use client'

import { useEffect, useLayoutEffect, useRef, useState, type ElementType } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

type Effect = 'slide' | 'blur' | 'flip'
type Place = 'active' | 'leaving' | 'waiting'

// Where a word sits in each place. All the words are stacked in one spot, and the slot eases to the width of whichever is showing.
const looks: Record<Effect, Record<Place, React.CSSProperties>> = {
  slide: {
    active: { opacity: 1, transform: 'translateY(0)' },
    leaving: { opacity: 0, transform: 'translateY(-100%)' },
    waiting: { opacity: 0, transform: 'translateY(100%)' },
  },
  blur: {
    active: { opacity: 1, filter: 'blur(0)', transform: 'scale(1)' },
    leaving: { opacity: 0, filter: 'blur(8px)', transform: 'scale(0.9)' },
    waiting: { opacity: 0, filter: 'blur(8px)', transform: 'scale(1.1)' },
  },
  flip: {
    active: { opacity: 1, transform: 'rotateX(0deg)' },
    leaving: { opacity: 0, transform: 'rotateX(-90deg)' },
    waiting: { opacity: 0, transform: 'rotateX(90deg)' },
  },
}

/** The words that rotate, and the text around them. Mark the rotating part with braces, or leave them off to rotate the whole text. */
export function parseRotation(text: string): { before: string; words: string[]; after: string } {
  const match = /\{([^{}]*)\}/.exec(text)
  const split = (value: string) => value.split('|').map((word) => word.trim()).filter(Boolean)
  if (!match) return { before: '', words: split(text), after: '' }
  return { before: text.slice(0, match.index), words: split(match[1]), after: text.slice(match.index + match[0].length) }
}

export type WordRotateProps = Omit<React.HTMLAttributes<HTMLElement>, 'children'> & {
  /** The text, with the rotating words in braces and separated by bars: "Make it {fast|clean|yours}". */
  text: string
  /** Milliseconds each word stays. */
  interval?: number
  /** How one word gives way to the next. */
  effect?: Effect
  /** Milliseconds a change takes. */
  duration?: number
  /** Colour of the rotating word, as a hex value. */
  highlight?: string
  /** Classes for the rotating word alone, such as a different font or size. */
  wordClassName?: string
  as?: ElementType
}

export function WordRotate({ text, interval = 2000, effect = 'slide', duration = 600, highlight, wordClassName, as, className, ...props }: WordRotateProps) {
  const Tag = (as ?? 'span') as 'span'
  const element = useRef<HTMLSpanElement>(null)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(element)
  const { before, words, after } = parseRotation(text)
  const [index, setIndex] = useState(0)
  const [widths, setWidths] = useState<number[]>([])
  const measured = useRef<(HTMLSpanElement | null)[]>([])
  const count = words.length
  const active = count ? index % count : 0

  // Each word's own width, so the text after the slot follows the word instead of the longest one.
  useLayoutEffect(() => {
    const measure = () => setWidths(measured.current.map((word) => word?.offsetWidth ?? 0))
    measure()
    void document.fonts?.ready.then(measure)
  }, [text])

  useEffect(() => {
    if (!motionSafe || !onScreen || count < 2) return
    const timer = setInterval(() => setIndex((value) => (value + 1) % count), Math.max(interval, duration))
    return () => clearInterval(timer)
  }, [motionSafe, onScreen, count, interval, duration])

  const place = (position: number): Place => (position === active ? 'active' : position === (active + count - 1) % count ? 'leaving' : 'waiting')

  return (
    <Tag {...props} ref={element} data-slot="word-rotate" className={cn('inline-block', className)}>
      <span className="sr-only">
        {before}
        {words[active]}
        {after}
      </span>
      <span aria-hidden="true">
        {before}
        <span
          className={cn('relative -my-[0.15em] inline-block py-[0.15em] align-bottom transition-[width]', effect === 'slide' && 'overflow-hidden')}
          style={{ width: widths[active] || undefined, transitionDuration: motionSafe ? `${duration}ms` : '0ms', perspective: effect === 'flip' ? '600px' : undefined }}
        >
          {/* The showing word also sits in the flow, unseen, so the slot has a height. */}
          <span className="invisible whitespace-nowrap">{words[active]}</span>
          {words.map((word, position) => (
            <span
              key={position}
              ref={(node) => {
                measured.current[position] = node
              }}
              className={cn('absolute top-[0.15em] left-0 whitespace-nowrap', wordClassName)}
              style={{
                color: highlight,
                transition: motionSafe ? `opacity ${duration}ms ease, transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1), filter ${duration}ms ease` : 'none',
                ...looks[effect][motionSafe ? place(position) : position === 0 ? 'active' : 'waiting'],
              }}
            >
              {word}
            </span>
          ))}
        </span>
        {after}
      </span>
    </Tag>
  )
}
