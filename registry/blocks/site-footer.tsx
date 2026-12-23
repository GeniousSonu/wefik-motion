'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-footer-newsletter input {
  flex: 1; min-width: 0; min-height: 2.75rem; padding: 0 1rem;
  border-radius: 999px 0 0 999px; border: 1px solid;
  border-color: color-mix(in srgb, currentColor 20%, transparent);
  background: transparent; color: inherit; font: inherit; font-size: 0.9rem;
  transition: border-color 0.15s;
}
.wefik-footer-newsletter input:focus { outline: none; border-color: color-mix(in srgb, currentColor 50%, transparent); }
.wefik-footer-newsletter button {
  min-height: 2.75rem; padding: 0 1.25rem; border-radius: 0 999px 999px 0; border: 1px solid;
  border-color: color-mix(in srgb, currentColor 20%, transparent);
  background: color-mix(in srgb, currentColor 12%, transparent); color: inherit;
  font: inherit; font-size: 0.875rem; font-weight: 600; cursor: pointer;
  transition: background 0.15s, border-color 0.15s; white-space: nowrap;
}
.wefik-footer-newsletter button:hover { background: color-mix(in srgb, currentColor 20%, transparent); }
.wefik-footer-newsletter button:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
/* Wordmark sits below all content in document flow */
.wefik-footer-wordmark {
  /* As wide as the footer, whatever the length of the name. */
  container-type: inline-size;
  font-weight: 900; letter-spacing: -0.05em; line-height: 0.9;
  opacity: 0.06; pointer-events: none; user-select: none;
  overflow: hidden; white-space: nowrap; padding: 1rem 0 0;
}
.wefik-footer-wordmark > span { display: block;  font-size: min(calc(170cqi / var(--letters)), 12rem); }
.wefik-footer-wordmark > span::before { content: attr(data-name); }
`

type NavLink = { label: string; href: string }
type NavColumn = { heading: string; links: NavLink[] }

export type SiteFooterProps = Omit<React.ComponentProps<'footer'>, 'children'> & {
  /** Brand name shown as the giant wordmark and in the newsletter column. */
  brand?: string
  /** Navigation columns. */
  columns?: NavColumn[]
  /** Newsletter section heading. */
  newsletterHeading?: string
  /** Newsletter description. */
  newsletterBody?: string
  /** Newsletter email placeholder. */
  emailPlaceholder?: string
  /** Newsletter submit label. */
  submitLabel?: string
  /** Called with the email address. Return a promise to have the thank-you wait for it; a rejection shows an error. */
  onSubscribe?: (email: string) => void | Promise<void>
  /** Small print below the columns. */
  legal?: string
  /** Links in the small print row. */
  legalLinks?: NavLink[]
}

const defaultColumns: NavColumn[] = [
  {
    heading: 'Visit',
    links: [
      { label: 'Opening times', href: '#' },
      { label: 'Getting here', href: '#' },
      { label: 'Accessibility', href: '#' },
      { label: 'Cafe', href: '#' },
    ],
  },
  {
    heading: 'Get involved',
    links: [
      { label: 'Volunteer', href: '#' },
      { label: 'Donate a tree', href: '#' },
      { label: 'Work parties', href: '#' },
      { label: 'Schools', href: '#' },
    ],
  },
  {
    heading: 'The orchard',
    links: [
      { label: 'Variety map', href: '#' },
      { label: 'Harvest diary', href: '#' },
      { label: 'Seed library', href: '#' },
      { label: 'Press', href: '#' },
    ],
  },
]

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

/** A site footer with navigation columns, a newsletter sign-up, and a large wordmark at the very bottom. */
export function SiteFooter({
  brand = 'Millbrook Orchard',
  columns = defaultColumns,
  newsletterHeading = 'Orchard news',
  newsletterBody = 'Harvest dates, work parties and new varieties. A few emails a year.',
  emailPlaceholder = 'you@example.com',
  submitLabel = 'Subscribe',
  onSubscribe,
  legal = `\u00a9 ${new Date().getFullYear()} Millbrook Community Orchard. Registered charity.`,
  legalLinks = [{ label: 'Privacy', href: '#' }, { label: 'Cookie policy', href: '#' }],
  className,
  style,
  ...props
}: SiteFooterProps) {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'subscribed' | 'failed'>('idle')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateEmail(email)) return
    setStatus('sending')
    try {
      await onSubscribe?.(email)
      setStatus('subscribed')
      setEmail('')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <>
      <style href="wefik-site-footer" precedence="default">{css}</style>
      <footer
        {...props}
        data-slot="site-footer"
        className={cn(
          'border-t border-neutral-200 bg-neutral-50 text-neutral-700',
          'dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300',
          className,
        )}
        style={style}
      >
        <div className="mx-auto w-full max-w-7xl px-5 pb-6 pt-14 md:px-8">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto]">
            {/* Brand + newsletter */}
            <div className="flex flex-col gap-6">
              <span className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
                {brand}
              </span>
              <div>
                <p className="mb-1 text-sm font-semibold text-neutral-900 dark:text-neutral-100">{newsletterHeading}</p>
                <p className="mb-3 text-sm leading-relaxed opacity-85">{newsletterBody}</p>
                {status === 'failed' && <p role="alert" className="mb-2 text-sm text-red-700 dark:text-red-400">That did not go through. Please try again.</p>}
                {status === 'subscribed' ? (
                  <p role="status" className="text-sm font-medium text-green-700 dark:text-green-400">You are subscribed. Thank you.</p>
                ) : (
                  <form
                    className="wefik-footer-newsletter flex"
                    onSubmit={handleSubmit}
                    aria-label="Newsletter sign-up"
                  >
                    <label className="sr-only" htmlFor="footer-email">Email address</label>
                    <input
                      id="footer-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={emailPlaceholder}
                      autoComplete="email"
                      required
                    />
                    <button type="submit">{submitLabel}</button>
                  </form>
                )}
              </div>
            </div>

            {/* Nav columns */}
            {columns.map((col) => (
              <nav key={col.heading} aria-label={col.heading}>
                <p className="mb-3 text-xs font-semibold uppercase tracking-widest opacity-75">{col.heading}</p>
                <ul className="flex flex-col gap-2">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-sm transition-opacity hover:opacity-100 opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          {/* Legal row */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-5 dark:border-neutral-800">
            <p className="text-xs opacity-75">{legal}</p>
            <ul className="flex gap-5">
              {legalLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-xs opacity-75 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Wordmark: decorative, in document flow BELOW all content */}
          <div aria-hidden="true" className="wefik-footer-wordmark" style={{ '--letters': brand.length } as React.CSSProperties}><span data-name={brand} /></div>
        </div>
      </footer>
    </>
  )
}
