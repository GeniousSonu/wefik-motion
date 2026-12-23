'use client'

import { useEffect, useRef, useState } from 'react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { cn } from '@/lib/utils'
import { animate, spring } from '@/lib/wefik/wasp'

const icons = {
  share: 'M12 15V4m0 0L8 8m4-4l4 4M5 12v6a2 2 0 002 2h10a2 2 0 002-2v-6',
  email: 'M3 6h18v12H3zM3 7l9 6 9-6',
  message: 'M4 5h16v11H9l-5 4z',
  x: 'M5 4l14 16M19 4L5 20',
  linkedin: 'M6 10v8M6 6v.01M10 18v-8m0 4a4 4 0 018 0v4',
  copy: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
  done: 'M5 12.5l4.5 4.5L19 7.5',
  more: 'M6 12h.01M12 12h.01M18 12h.01',
}

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={name === 'more' ? 3 : 1.8} strokeLinecap="round" strokeLinejoin="round" className="size-[1.15em]">
      <path d={icons[name]} />
    </svg>
  )
}

const links = {
  email: { label: 'Email', to: (url: string, text: string) => `mailto:?subject=${text}&body=${url}` },
  message: { label: 'Text message', to: (url: string, text: string) => `sms:?&body=${text}%20${url}` },
  x: { label: 'X', to: (url: string, text: string) => `https://x.com/intent/post?url=${url}&text=${text}` },
  linkedin: { label: 'LinkedIn', to: (url: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${url}` },
}
type LinkTarget = keyof typeof links

const sizes = { sm: 'h-9 px-4 text-xs', md: 'h-11 px-5 text-sm', lg: 'h-13 px-6 text-base' }
const round = 'grid size-10 place-items-center rounded-full text-base text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white'

export type ShareButtonProps = Omit<React.ComponentProps<'button'>, 'children'> & {
  /** What is shared. The page it is on when left out. */
  url?: string
  /** A line to go with the link. */
  text?: string
  label?: string
  /** Which places are offered. Copy link is always there. */
  targets?: LinkTarget[]
  size?: keyof typeof sizes
}

export function ShareButton({ url, text = '', label = 'Share', targets = ['email', 'message', 'x', 'linkedin'], size = 'md', type = 'button', onClick, className, ...props }: ShareButtonProps) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState<'yes' | 'no' | null>(null)
  const button = useRef<HTMLButtonElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // The tray only exists after a press, so reading the page's address here never runs on the server.
  const address = open ? (url ?? location.href) : ''

  const root = useWasp<HTMLDivElement>(
    (element) => {
      if (!open) return
      animate('[data-tray]', { opacity: [0, 1], scale: [0.8, 1], y: [10, 0] }, { duration: 0.35 })
      animate('[data-tray] > *', { scale: [0, 1] }, { ease: spring({ stiffness: 420, damping: 22 }), stagger: 0.035 })
      element.querySelector<HTMLElement>('[data-tray] > *')?.focus()
    },
    [open],
  )

  const close = (refocus = false) => {
    setOpen(false)
    setCopied(null)
    if (refocus) button.current?.focus()
  }

  useEffect(() => {
    if (!open) return
    const away = (event: PointerEvent) => {
      if (root.current?.contains(event.target as Node)) return
      setOpen(false)
      setCopied(null)
    }
    document.addEventListener('pointerdown', away)
    return () => {
      document.removeEventListener('pointerdown', away)
      clearTimeout(timer.current)
    }
  }, [open, root])

  const copy = async () => {
    const worked = await navigator.clipboard?.writeText(address).then(() => true, () => false)
    setCopied(worked ? 'yes' : 'no')
    if (worked) timer.current = setTimeout(() => close(true), 1200)
  }

  return (
    <div
      ref={root}
      className="relative inline-flex"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) close(true)
      }}
      onBlur={(event) => {
        if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close()
      }}
    >
      {open && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 pb-2">
          <div data-tray role="group" aria-label={`${label} with`} className="flex origin-bottom gap-0.5 rounded-full border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-700 dark:bg-neutral-900">
            {targets.map((name) => (
              <a key={name} href={links[name].to(encodeURIComponent(address), encodeURIComponent(text))} target="_blank" rel="noreferrer" aria-label={links[name].label} onClick={() => close()} className={round}>
                <Icon name={name} />
              </a>
            ))}
            <button type="button" aria-label="Copy link" onClick={copy} className={cn(round, copied === 'yes' && 'text-emerald-700 dark:text-emerald-400')}>
              <Icon name={copied === 'yes' ? 'done' : 'copy'} />
            </button>
            {'share' in navigator && (
              // Closing the system's own sheet counts as an error there; nothing needs saying about it.
              <button type="button" aria-label="More ways to share" onClick={() => void navigator.share({ url: address, text }).then(() => close(true), () => {})} className={round}>
                <Icon name="more" />
              </button>
            )}
          </div>
        </div>
      )}
      <button
        {...props}
        ref={button}
        type={type}
        aria-expanded={open}
        data-slot="share-button"
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented) return
          if (open) close()
          else setOpen(true)
        }}
        className={cn('inline-flex items-center gap-2 rounded-full bg-neutral-900 font-medium text-white outline-offset-4 disabled:pointer-events-none disabled:opacity-45 dark:bg-white dark:text-neutral-900', sizes[size], className)}
      >
        <Icon name="share" />
        {label}
      </button>
      <span role="status" className="sr-only">
        {copied === 'yes' ? 'Link copied' : copied === 'no' ? 'The link could not be copied' : ''}
      </span>
    </div>
  )
}
