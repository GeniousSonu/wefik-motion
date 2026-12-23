'use client'

import { useState } from 'react'
import { RollingNumber } from '@/components/ui/rolling-number'
import { cn } from '@/lib/utils'

const css = `
.wefik-like-heart { transition: fill 0.2s, stroke 0.2s; }
[aria-pressed="true"] > .wefik-like-icon .wefik-like-heart { animation: wefik-like-pop 0.45s cubic-bezier(0.34, 1.8, 0.5, 1); }
.wefik-like-spark { position: absolute; top: 50%; left: 50%; width: 5px; height: 5px; margin: -2.5px; border-radius: 50%; animation: wefik-like-spark 0.6s ease-out both; }
@keyframes wefik-like-pop { from { transform: scale(0.4); } }
@keyframes wefik-like-spark { from { transform: rotate(var(--a)) translateY(-6px); } 60% { opacity: 1; } to { opacity: 0; transform: rotate(var(--a)) translateY(-22px) scale(0.3); } }
@media (prefers-reduced-motion: reduce) { .wefik-like-heart { animation: none !important; } .wefik-like-spark { display: none; } }
`

const sizes = { sm: 'h-8 gap-1.5 px-3 text-xs', md: 'h-10 gap-2 px-4 text-sm', lg: 'h-12 gap-2.5 px-5 text-base' }

export type LikeButtonProps = Omit<React.ComponentProps<'button'>, 'children'> & {
  /** The total to begin with. It already counts this person if they start out liking it. */
  count?: number
  defaultLiked?: boolean
  /** Sets the state from outside. */
  liked?: boolean
  onLikedChange?: (liked: boolean) => void
  color?: string
  showCount?: boolean
  size?: keyof typeof sizes
  /** What it is called for screen readers. */
  label?: string
}

export function LikeButton({ count = 0, defaultLiked = false, liked, onLikedChange, color = '#e11d48', showCount = true, size = 'md', label = 'Like', type = 'button', onClick, className, ...props }: LikeButtonProps) {
  const [own, setOwn] = useState(defaultLiked)
  const [began] = useState(liked ?? defaultLiked)
  // Each like gets its own burst; none is shown for a heart that was already full.
  const [bursts, setBursts] = useState(0)
  const on = liked ?? own
  const total = count + Number(on) - Number(began)

  return (
    <button
      {...props}
      type={type}
      aria-pressed={on}
      data-slot="like-button"
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        setOwn(!on)
        if (!on) setBursts((current) => current + 1)
        onLikedChange?.(!on)
      }}
      className={cn('inline-flex items-center rounded-full bg-neutral-100 font-medium text-neutral-900 outline-offset-4 transition-[background-color,scale] active:scale-95 disabled:pointer-events-none disabled:opacity-45 dark:bg-neutral-800 dark:text-white', sizes[size], className)}
    >
      <style href="wefik-like-button" precedence="default">{css}</style>
      <span className="sr-only">{showCount ? `${label}, ${total}` : label}</span>
      <span aria-hidden="true" className="wefik-like-icon relative">
        <svg viewBox="0 0 24 24" fill={on ? color : 'none'} stroke={on ? color : 'currentColor'} strokeWidth="2" strokeLinejoin="round" className="wefik-like-heart size-[1.35em]">
          <path d="M12 20.5C5.5 16 2.5 12.4 2.5 8.7 2.5 5.9 4.7 3.8 7.4 3.8c1.9 0 3.6 1 4.6 2.6 1-1.6 2.7-2.6 4.6-2.6 2.7 0 4.9 2.1 4.9 4.9 0 3.7-3 7.3-9.5 11.8z" />
        </svg>
        {on && bursts > 0 && <span key={bursts}>{Array.from({ length: 8 }, (_, index) => <span key={index} className="wefik-like-spark" style={{ '--a': `${index * 45}deg`, background: color } as React.CSSProperties} />)}</span>}
      </span>
      {showCount && <span aria-hidden="true"><RollingNumber value={total} duration={0.5} /></span>}
    </button>
  )
}
