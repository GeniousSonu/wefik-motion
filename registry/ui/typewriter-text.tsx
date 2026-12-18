'use client'

import { useEffect, useRef, useState, type ElementType } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const styleId = 'wefik-typewriter-style'
const css = `
@keyframes wefik-typewriter-blink { 50% { opacity: 0; } }
.wefik-typewriter-caret[data-idle="true"] { animation: wefik-typewriter-blink 1s steps(1) infinite; }
@media (prefers-reduced-motion: reduce) { .wefik-typewriter-caret { animation: none !important; } }
`

type Step = { phrase: number; count: number; deleting: boolean }

export type TypewriterTextProps = Omit<React.HTMLAttributes<HTMLElement>, 'children'> & {
  /** What to type. Separate several phrases with a vertical bar and it types and deletes each in turn. */
  text: string
  /** Milliseconds per character while typing. */
  speed?: number
  /** Milliseconds per character while deleting. */
  deleteSpeed?: number
  /** Milliseconds a finished phrase stays before it is deleted. */
  pause?: number
  /** Keep cycling, or stop on the last phrase. */
  loop?: boolean
  /** Show the blinking caret. */
  cursor?: boolean
  as?: ElementType
}

export function TypewriterText({ text, speed = 60, deleteSpeed = 30, pause = 1400, loop = true, cursor = true, as, className, ...props }: TypewriterTextProps) {
  const Tag = (as ?? 'span') as 'span'
  const element = useRef<HTMLSpanElement>(null)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(element)
  const phrases = text.split('|').map((phrase) => [...phrase.trim()]).filter((phrase) => phrase.length)
  const [step, setStep] = useState<Step>({ phrase: 0, count: 0, deleting: false })
  const current = phrases[step.phrase % Math.max(1, phrases.length)] ?? []
  const finished = !step.deleting && step.count >= current.length
  const last = step.phrase >= phrases.length - 1
  const running = motionSafe && onScreen && phrases.length > 0 && !(finished && last && !loop)

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const style = document.createElement('style')
    style.id = styleId
    style.textContent = css
    document.head.appendChild(style)
  }, [])

  useEffect(() => {
    if (!running) return
    let wait: number
    let next: Step
    if (!step.deleting && step.count < current.length) {
      // A little jitter makes the typing feel like a person.
      wait = speed * (0.6 + Math.random() * 0.8)
      next = { ...step, count: step.count + 1 }
    } else if (!step.deleting) {
      wait = pause
      next = { ...step, deleting: true }
    } else if (step.count > 0) {
      wait = deleteSpeed
      next = { ...step, count: step.count - 1 }
    } else {
      wait = speed * 4
      next = { phrase: (step.phrase + 1) % phrases.length, count: 0, deleting: false }
    }
    const timer = setTimeout(() => setStep(next), wait)
    return () => clearTimeout(timer)
  }, [running, step, current.length, speed, deleteSpeed, pause, phrases.length])

  // Without motion, or before it starts, the first phrase is simply there.
  const shown = motionSafe ? current.slice(0, step.count).join('') : (phrases[0] ?? []).join('')

  return (
    <Tag {...props} ref={element} data-slot="typewriter-text" className={cn('inline-block', className)}>
      <span className="sr-only">{phrases.map((phrase) => phrase.join('')).join('. ')}</span>
      <span aria-hidden="true">
        {shown}
        {cursor && <span data-idle={!running || finished} className="wefik-typewriter-caret ml-[0.08em] inline-block h-[1em] w-[0.09em] translate-y-[0.12em] rounded-[1px] bg-current" />}
      </span>
    </Tag>
  )
}
