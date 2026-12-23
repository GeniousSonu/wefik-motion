'use client'

import { useState } from 'react'
import { BlurText } from '@/components/ui/blur-text'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const css = `
@keyframes wefik-heroctr-in {
  from { opacity: 0; transform: translateY(20px); }
}
.wefik-heroctr-eyebrow { animation: wefik-heroctr-in 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.1s backwards; }
.wefik-heroctr-body { animation: wefik-heroctr-in 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.5s backwards; }
.wefik-heroctr-form { animation: wefik-heroctr-in 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.65s backwards; }
@media (prefers-reduced-motion: reduce) {
  .wefik-heroctr-eyebrow, .wefik-heroctr-body, .wefik-heroctr-form { animation: none; }
}
/* Seed pattern background */
.wefik-heroctr-bg {
  position: absolute; inset: 0; overflow: hidden;
  background-image: url('/images/landscapes/rolling-meadows.webp');
  background-size: cover; background-position: center 60%;
  opacity: 0.18;
}
/* Email capture form */
.wefik-heroctr-capture {
  display: flex; flex-wrap: wrap; gap: 8px; justify-content: center;
}
.wefik-heroctr-capture input {
  flex: 1 1 200px; min-width: 0; min-height: 2.75rem; padding: 0 1.25rem;
  border-radius: 999px; border: 1.5px solid;
  border-color: color-mix(in srgb, currentColor 25%, transparent);
  background: color-mix(in srgb, currentColor 4%, transparent);
  color: inherit; font: inherit; font-size: 0.9375rem;
  transition: border-color 0.15s, background 0.15s;
}
.wefik-heroctr-capture input:focus { outline: none; border-color: color-mix(in srgb, currentColor 55%, transparent); background: color-mix(in srgb, currentColor 7%, transparent); }
.wefik-heroctr-capture input[aria-invalid="true"] { border-color: #ef4444; }
.wefik-heroctr-capture button {
  min-height: 2.75rem; padding: 0 1.5rem; border-radius: 999px;
  border: none; background: #166534; color: #f0fdf4;
  font: inherit; font-size: 0.9375rem; font-weight: 600; cursor: pointer;
  transition: background 0.15s, transform 0.1s;
  white-space: nowrap;
}
.dark .wefik-heroctr-capture button { background: #4ade80; color: #052e16; }
.wefik-heroctr-capture button:hover { background: #14532d; }
.dark .wefik-heroctr-capture button:hover { background: #86efac; }
.wefik-heroctr-capture button:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
.wefik-heroctr-capture button:active { transform: scale(0.97); }
.wefik-heroctr-capture button[disabled] { opacity: 0.6; cursor: default; }
.wefik-heroctr-error { color: #dc2626; font-size: 0.8125rem; margin-top: 0.25rem; }
.dark .wefik-heroctr-error { color: #f87171; }
`

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export type HeroCenteredProps = Omit<React.ComponentProps<'section'>, 'children'> & {
  /** Short label above the headline. */
  eyebrow?: string
  /** The main headline as a plain string (animated word by word). */
  heading?: string
  /** Supporting paragraph below the headline. */
  body?: string
  /** Placeholder text for the email field. */
  emailPlaceholder?: string
  /** CTA label. */
  ctaLabel?: string
  /** Label shown while submitting. */
  submittingLabel?: string
  /** Called when the form is submitted with a valid email. Return a promise; its text, if any, is shown as the thank-you line, and a rejection shows an error. */
  onSubmit?: (email: string) => Promise<string | void>
  /** Small note below the form. */
  note?: string
}

/** A centred first screen with a blur-text headline, supporting text and an inline email capture with validation. */
export function HeroCentered({
  eyebrow = 'Seed swap open every spring',
  heading = 'Saving rare seeds, one harvest at a time.',
  body = 'Common Ground Seed Library collects, dries and catalogues heritage varieties that supermarkets have forgotten. Join us to borrow seeds, grow them on, and return a portion of your harvest.',
  emailPlaceholder = 'your@email.com',
  ctaLabel = 'Join the library',
  submittingLabel = 'Sending…',
  onSubmit,
  note = 'Members pay what they can. No junk mail.',
  className,
  style,
  ...props
}: HeroCenteredProps) {
  const motionSafe = useMotionSafe()
  const [email, setEmail] = useState('')
  const [touched, setTouched] = useState(false)
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done' | 'failed'>('idle')
  const [successMsg, setSuccessMsg] = useState('')

  const invalid = touched && !validateEmail(email)
  const busy = status === 'submitting'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (!validateEmail(email)) return
    setStatus('submitting')
    try {
      setSuccessMsg((await onSubmit?.(email)) || "You're on the list. See you at the next swap.")
      setStatus('done')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <>
      <style href="wefik-hero-centered" precedence="default">{css}</style>
      <section
        {...props}
        data-slot="hero-centered"
        className={cn(
          'relative isolate flex min-h-[max(100svh,36rem)] flex-col items-center justify-center overflow-hidden',
          'bg-green-950 text-green-50',
          'px-5 py-20 text-center md:px-8',
          className,
        )}
        style={style}
      >
        <div className="wefik-heroctr-bg" aria-hidden="true" />

        <div className="relative z-10 mx-auto w-full max-w-3xl">
          {eyebrow && (
            <p className={cn('wefik-heroctr-eyebrow mb-6 inline-block rounded-full border border-green-600 bg-green-900 px-3 py-1 text-sm font-medium text-green-300', !motionSafe && '[animation:none]')}>
              {eyebrow}
            </p>
          )}

          <BlurText
            text={heading}
            by="words"
            as="h1"
            className={cn('text-[clamp(2.25rem,6vw,4rem)] font-bold leading-[1.1] tracking-tight text-balance text-green-50 mb-6')}
          />

          <p className={cn('wefik-heroctr-body mx-auto max-w-[48ch] text-base leading-relaxed text-green-200 text-balance md:text-lg', !motionSafe && '[animation:none]')}>
            {body}
          </p>

          <div className={cn('wefik-heroctr-form mt-8', !motionSafe && '[animation:none]')}>
            {status === 'done' ? (
              <p role="status" className="text-base font-medium text-green-300">{successMsg}</p>
            ) : (
              <form onSubmit={handleSubmit} noValidate aria-label="Library membership sign-up">
                <div className="wefik-heroctr-capture">
                  <label className="sr-only" htmlFor="heroctr-email">Email address</label>
                  <input
                    id="heroctr-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => setTouched(true)}
                    placeholder={emailPlaceholder}
                    autoComplete="email"
                    aria-invalid={invalid}
                    aria-describedby={invalid ? 'heroctr-error' : undefined}
                    required
                  />
                  <button type="submit" disabled={busy}>
                    {busy ? submittingLabel : ctaLabel}
                  </button>
                </div>
                {status === 'failed' && (
                  <p role="alert" className="wefik-heroctr-error">That did not go through. Please try again.</p>
                )}
                {invalid && (
                  <p id="heroctr-error" role="alert" className="wefik-heroctr-error">
                    Please enter a valid email address.
                  </p>
                )}
              </form>
            )}
            {note && status !== 'done' && (
              <p className="mt-3 text-xs text-green-400">{note}</p>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
