'use client'

import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const css = `
@keyframes wefik-cta-rise {
  from { opacity: 0; transform: translateY(16px); }
}
.wefik-cta-inner > * {
  animation: wefik-cta-rise 0.7s cubic-bezier(0.22, 1, 0.36, 1) backwards;
}
.wefik-cta-inner > *:nth-child(2) { animation-delay: 0.1s; }
.wefik-cta-inner > *:nth-child(3) { animation-delay: 0.2s; }
.wefik-cta-inner > *:nth-child(4) { animation-delay: 0.3s; }
@media (prefers-reduced-motion: reduce) {
  .wefik-cta-inner > * { animation: none; }
}
.wefik-cta-bg {
  position: absolute; inset: 0;
  background-image: url('/images/landscapes/stormy-fields.webp');
  background-size: cover; background-position: center;
  opacity: 0.18;
}
.wefik-cta-btn {
  display: inline-flex; align-items: center; gap: 0.5rem;
  min-height: 2.75rem; padding: 0 1.5rem; border-radius: 999px;
  font-size: 0.9375rem; font-weight: 600; white-space: nowrap;
  transition: opacity 0.15s, transform 0.15s;
  text-decoration: none;
}
.wefik-cta-btn:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
.wefik-cta-btn:hover { opacity: 0.85; }
.wefik-cta-btn:active { transform: scale(0.97); }
`

type Action = { label: string; href: string }

export type CtaBannerProps = Omit<React.ComponentProps<'section'>, 'children'> & {
  /** The main headline. */
  heading?: string
  /** Short supporting sentence. */
  body?: string
  /** All call-to-action buttons. */
  actions?: Action[]
}

/** A closing call-to-action section with a landscape backdrop and multiple action links. */
export function CtaBanner({
  heading = 'Your next walk is waiting.',
  body = 'Footpath Press publishes hand-drawn walking guides for routes the OS map does not tell you about. Paperback, digital and gift editions.',
  actions = [
    { label: 'Browse guides', href: '#' },
    { label: 'Order a bundle', href: '#' },
    { label: 'Gift a walk', href: '#' },
    { label: 'Wholesale enquiries', href: '#' },
  ],
  className,
  style,
  ...props
}: CtaBannerProps) {
  const motionSafe = useMotionSafe()

  return (
    <>
      <style href="wefik-cta-banner" precedence="default">{css}</style>
      <section
        {...props}
        data-slot="cta-banner"
        className={cn(
          'relative isolate overflow-hidden bg-stone-900 text-stone-50',
          'py-20 md:py-28',
          className,
        )}
        style={style}
      >
        <div className="wefik-cta-bg" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-3xl px-5 text-center md:px-8">
          <div
            className={cn('wefik-cta-inner flex flex-col items-center gap-6', !motionSafe && '[&>*]:animation-none')}
            aria-live="polite"
          >
            {heading && (
              <h2 className="text-[clamp(2rem,5vw,3rem)] font-bold tracking-tight text-balance leading-[1.1]">
                {heading}
              </h2>
            )}
            {body && (
              <p className="max-w-[44ch] text-base leading-relaxed text-stone-300 text-balance md:text-lg">
                {body}
              </p>
            )}
            <div className="flex flex-wrap justify-center gap-3">
              {actions.map((action, i) => (
                <a
                  key={i}
                  href={action.href}
                  className={cn(
                    'wefik-cta-btn',
                    i === 0
                      ? 'bg-stone-50 text-stone-900 hover:bg-white'
                      : 'border border-stone-600 hover:border-stone-400',
                  )}
                >
                  {action.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
