'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-status { transition: width 0.45s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.3s; }
.wefik-status-face { animation: wefik-status-in 0.35s cubic-bezier(0.16, 1, 0.3, 1) both; }
.wefik-status-spin { animation: wefik-status-spin 0.8s linear infinite; transform-origin: center; }
.wefik-status-draw { stroke-dasharray: 1; animation: wefik-status-draw 0.45s 0.1s ease-out both; }
@keyframes wefik-status-in { from { opacity: 0; transform: translateY(0.6em); filter: blur(3px); } }
@keyframes wefik-status-spin { to { transform: rotate(1turn); } }
@keyframes wefik-status-draw { from { stroke-dashoffset: 1; } }
@media (prefers-reduced-motion: reduce) { .wefik-status { transition: none; } .wefik-status-face, .wefik-status-draw { animation: none; } .wefik-status-spin { animation-duration: 3s; } }
`

type Status = 'idle' | 'loading' | 'success' | 'error'

const marks = { loading: 'M12 3a9 9 0 0 1 9 9', success: 'M5 12.5l4.5 4.5L19 7.5', error: 'M12 6v7M12 17.5v.01' }
const colours: Record<Status, string> = {
  idle: 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900',
  loading: 'bg-neutral-700 text-white dark:bg-neutral-300 dark:text-neutral-900',
  success: 'bg-emerald-700 text-white',
  error: 'bg-red-700 text-white',
}
const sizes = { sm: 'h-9 px-4 text-xs', md: 'h-11 px-6 text-sm', lg: 'h-13 px-8 text-base' }

export type StatusButtonProps = Omit<React.ComponentProps<'button'>, 'children'> & {
  /** Runs on click. The button follows the promise: it waits, then shows success or failure. */
  action?: () => Promise<unknown>
  /** Sets the state from outside instead. */
  status?: Status
  label?: string
  loadingLabel?: string
  successLabel?: string
  errorLabel?: string
  /** Milliseconds the result is shown before the button is ready again. */
  resetAfter?: number
  size?: keyof typeof sizes
}

export function StatusButton({ action, status, label = 'Save', loadingLabel = 'Saving', successLabel = 'Saved', errorLabel = 'Try again', resetAfter = 2000, size = 'md', type = 'button', onClick, className, ...props }: StatusButtonProps) {
  const button = useRef<HTMLButtonElement>(null)
  const face = useRef<HTMLSpanElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const live = useRef(true)
  const [own, setOwn] = useState<Status>('idle')
  const now = status ?? own
  const text = { idle: label, loading: loadingLabel, success: successLabel, error: errorLabel }[now]

  useEffect(() => {
    live.current = true
    return () => {
      live.current = false
      clearTimeout(timer.current)
    }
  }, [])

  // CSS cannot ease a width to "auto", so the button is told how wide its new face is.
  useLayoutEffect(() => {
    const [outer, inner] = [button.current, face.current]
    if (!outer || !inner?.offsetWidth) return
    const { paddingLeft, paddingRight } = getComputedStyle(outer)
    outer.style.width = `${Math.ceil(inner.offsetWidth + parseFloat(paddingLeft) + parseFloat(paddingRight))}px`
  }, [now, text, size])

  const run = async (event: React.MouseEvent<HTMLButtonElement>) => {
    // Kept focusable while it works, so a keyboard user is not thrown to the top of the page.
    if (now === 'loading') return event.preventDefault()
    onClick?.(event)
    if (!action || event.defaultPrevented) return
    clearTimeout(timer.current)
    setOwn('loading')
    const result = await action().then(() => 'success' as const, () => 'error' as const)
    if (!live.current) return
    setOwn(result)
    timer.current = setTimeout(() => setOwn('idle'), resetAfter)
  }

  return (
    <button {...props} ref={button} type={type} onClick={run} aria-disabled={now === 'loading' || undefined} aria-busy={now === 'loading'} data-slot="status-button" data-status={now} className={cn('wefik-status inline-flex items-center justify-center overflow-hidden rounded-full font-medium whitespace-nowrap outline-offset-4 aria-disabled:cursor-progress disabled:pointer-events-none disabled:opacity-45', sizes[size], colours[now], className)}>
      <style href="wefik-status-button" precedence="default">{css}</style>
      <span key={now} ref={face} className="wefik-status-face inline-flex shrink-0 items-center gap-2">
        {now !== 'idle' && (
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="size-[1.2em]">
            <path d={marks[now]} pathLength="1" className={now === 'loading' ? 'wefik-status-spin' : 'wefik-status-draw'} />
          </svg>
        )}
        {text}
      </span>
      <span role="status" className="sr-only">
        {now === 'idle' ? '' : text}
      </span>
    </button>
  )
}
