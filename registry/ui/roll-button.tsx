'use client'

import { cn } from '@/lib/utils'

// --c is the width of the round chip; the sliding arrows travel exactly that far.
const sizes = { sm: 'h-9 pl-4 text-xs [--c:1.5rem]', md: 'h-11 pl-6 text-sm [--c:2rem]', lg: 'h-14 pl-8 text-base [--c:2.5rem]' }
const shapes = { pill: 'rounded-full', rounded: 'rounded-xl', square: 'rounded-none' }
const chips = { pill: 'rounded-full', rounded: 'rounded-lg', square: 'rounded-none' }

/** Black or white, whichever reads better on `hex`; undefined when `hex` is not a colour. */
function readableOn(hex: string): string | undefined {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim())
  if (!match) return undefined
  const full = match[1].length === 3 ? [...match[1]].map((digit) => digit + digit).join('') : match[1]
  const [r, g, b] = [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55 ? '#0a0a0a' : '#ffffff'
}

function Arrow() {
  return (
    <span className="grid size-[var(--c)] shrink-0 place-items-center">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </span>
  )
}

export type RollButtonProps = Omit<React.ComponentProps<'button'>, 'children'> & {
  /** Button label. */
  children: string
  size?: keyof typeof sizes
  /** Corner style. */
  shape?: keyof typeof shapes
  /** Fill colour, as a hex value. Black on light pages and white on dark ones when left out. */
  color?: string
  /** Show the round arrow chip. */
  arrow?: boolean
}

export function RollButton({ children, size = 'md', shape = 'pill', color, arrow = true, className, style, type = 'button', ...props }: RollButtonProps) {
  const ease = 'ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transition-none'
  return (
    <button
      {...props}
      type={type}
      data-slot="roll-button"
      style={{ ...(color ? { backgroundColor: color, color: readableOn(color) } : {}), ...style }}
      className={cn(
        'group/roll relative inline-flex items-center gap-3 font-medium whitespace-nowrap transition-transform active:scale-[0.97]',
        'bg-neutral-900 text-white shadow-[0_1px_2px_rgba(0,0,0,0.2),0_8px_20px_-8px_rgba(0,0,0,0.45)] dark:bg-white dark:text-neutral-900',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-neutral-400',
        'disabled:cursor-not-allowed disabled:opacity-50',
        sizes[size],
        shapes[shape],
        arrow ? 'pr-1.5' : 'pr-6',
        className,
      )}
    >
      {/* Two copies of the label stacked; the stack slides up by one line on hover. */}
      <span className="block h-[1.25em] overflow-hidden leading-[1.25em]">
        <span className={cn('block transition-transform duration-500 group-hover/roll:-translate-y-1/2 group-focus-visible/roll:-translate-y-1/2', ease)}>
          <span className="block h-[1.25em]">{children}</span>
          <span aria-hidden="true" className="block h-[1.25em]">
            {children}
          </span>
        </span>
      </span>
      {arrow && (
        <span aria-hidden="true" className={cn('grid size-[var(--c)] place-items-center overflow-hidden bg-white text-neutral-900 dark:bg-neutral-900 dark:text-white', chips[shape])} style={color ? { backgroundColor: readableOn(color), color } : undefined}>
          <span className={cn('flex w-[var(--c)] transition-transform duration-500 group-hover/roll:-translate-x-full group-focus-visible/roll:-translate-x-full', ease)}>
            <Arrow />
            <Arrow />
          </span>
        </span>
      )}
    </button>
  )
}
