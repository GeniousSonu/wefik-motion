'use client'

import { useEffect } from 'react'
import { cn } from '@/lib/utils'

const styleId = 'wefik-chevron-button-style'
const css = `
@keyframes wefik-chevron-wave { 0%, 70%, 100% { opacity: 0.25; transform: scale(0.85); } 35% { opacity: 1; transform: scale(1); } }
.wefik-chevron-dot { transform-box: fill-box; transform-origin: center; animation: wefik-chevron-wave var(--wefik-chevron-speed, 1.4s) ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .wefik-chevron-dot { animation: none; opacity: 1; } }
`

const shapes = { rounded: 'rounded-xl', pill: 'rounded-full', square: 'rounded-none' }
const chips = { rounded: 'rounded-md', pill: 'rounded-full', square: 'rounded-none' }

// Two columns of dots that make a double chevron; each dot waits a little longer than the one before it.
const dots = [
  { cx: 2, cy: 2, wait: 0 },
  { cx: 5, cy: 5, wait: 0.05 },
  { cx: 8, cy: 8, wait: 0.1 },
  { cx: 5, cy: 11, wait: 0.15 },
  { cx: 2, cy: 14, wait: 0.2 },
  { cx: 6, cy: 2, wait: 0.05 },
  { cx: 9, cy: 5, wait: 0.1 },
  { cx: 12, cy: 8, wait: 0.15 },
  { cx: 9, cy: 11, wait: 0.2 },
  { cx: 6, cy: 14, wait: 0.25 },
]

function DoubleChevron({ index, color }: { index: number; color: string }) {
  return (
    <svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true" focusable="false" className="shrink-0 overflow-visible">
      <g fill={color}>
        {dots.map((dot, position) => (
          <circle key={position} cx={dot.cx} cy={dot.cy} r="1" className="wefik-chevron-dot" style={{ animationDelay: `${index * 0.12 + dot.wait}s` }} />
        ))}
      </g>
    </svg>
  )
}

export type ChevronButtonProps = React.ComponentProps<'button'> & {
  /** Button label. Children work too. */
  label?: string
  /** Top colour of the sliding chip, as a hex value. */
  accentFrom?: string
  /** Bottom colour of the sliding chip, as a hex value. */
  accentTo?: string
  /** Colour of the dots on the chip. */
  dotColor?: string
  /** Width of the button in pixels. */
  width?: number
  /** Corner style. */
  shape?: keyof typeof shapes
  /** Seconds one pass of the dot wave takes. */
  speed?: number
}

export function ChevronButton({
  label,
  children,
  accentFrom = '#d4d4d4',
  accentTo = '#a3a3a3',
  dotColor = '#0f0f0f',
  width = 144,
  shape = 'rounded',
  speed = 1.4,
  className,
  style,
  type = 'button',
  ...props
}: ChevronButtonProps) {
  useEffect(() => {
    if (document.getElementById(styleId)) return
    const element = document.createElement('style')
    element.id = styleId
    element.textContent = css
    document.head.appendChild(element)
  }, [])

  return (
    <button
      {...props}
      type={type}
      data-slot="chevron-button"
      style={{ width, '--wefik-chevron-speed': `${speed}s`, ...style } as React.CSSProperties}
      className={cn(
        'group/chevron relative inline-flex h-11 overflow-hidden transition-transform active:scale-[0.98]',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-neutral-400',
        'disabled:cursor-not-allowed disabled:opacity-50',
        shapes[shape],
        'bg-[linear-gradient(180deg,#1a1a1a_0%,#0a0a0a_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_4px_12px_rgba(0,0,0,0.18)]',
        'dark:bg-[linear-gradient(180deg,#ffffff_0%,#ededed_100%)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_12px_rgba(0,0,0,0.35)]',
        className,
      )}
    >
      <span className="absolute inset-y-0 right-4 flex items-center text-[14px] font-medium tracking-tight whitespace-nowrap text-white dark:text-[#0a0a0a]">{label ?? children ?? 'Book a demo'}</span>
      <span
        aria-hidden="true"
        className={cn(
          'absolute top-1 bottom-1 left-1 z-10 flex w-9 items-center justify-start gap-2.5 overflow-hidden pr-2.5 pl-3',
          'transition-[width,gap] duration-200 ease-[cubic-bezier(0.65,0,0.35,1)] group-hover/chevron:w-[calc(100%-0.5rem)] group-focus-visible/chevron:w-[calc(100%-0.5rem)] motion-reduce:transition-none',
          chips[shape],
        )}
        style={{
          background: `linear-gradient(180deg, ${accentFrom} 0%, ${accentTo} 100%)`,
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -2px 4px rgba(0,0,0,0.12), 0 2px 4px rgba(0,0,0,0.08)',
        }}
      >
        {[0, 1, 2, 3, 4].map((index) => (
          <DoubleChevron key={index} index={index} color={dotColor} />
        ))}
      </span>
    </button>
  )
}
