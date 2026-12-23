'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-contact-field { display: flex; flex-direction: column; gap: 0.375rem; }
.wefik-contact-label { font-size: 0.875rem; font-weight: 500; }
.wefik-contact-input {
  min-height: 2.75rem; padding: 0 0.875rem;
  border-radius: 10px; border: 1.5px solid;
  border-color: color-mix(in srgb, currentColor 18%, transparent);
  background: color-mix(in srgb, currentColor 3%, transparent);
  color: inherit; font: inherit; font-size: 0.9375rem;
  transition: border-color 0.15s, background 0.15s;
  width: 100%;
}
.wefik-contact-input:focus { outline: none; border-color: color-mix(in srgb, currentColor 50%, transparent); background: color-mix(in srgb, currentColor 5%, transparent); }
.wefik-contact-input[aria-invalid="true"] { border-color: #ef4444; }
.dark .wefik-contact-input[aria-invalid="true"] { border-color: #f87171; }
.wefik-contact-textarea { resize: vertical; padding: 0.75rem 0.875rem; min-height: 7rem; }
.wefik-contact-error { font-size: 0.8125rem; color: #dc2626; }
.dark .wefik-contact-error { color: #f87171; }
.wefik-contact-submit {
  width: 100%; min-height: 2.875rem; padding: 0 1.5rem;
  border-radius: 10px; border: none;
  background: #171717; color: #f5f5f5;
  font: inherit; font-size: 0.9375rem; font-weight: 600; cursor: pointer;
  transition: background 0.15s, transform 0.1s;
}
.dark .wefik-contact-submit { background: #f5f5f5; color: #171717; }
.wefik-contact-submit:hover:not(:disabled) { background: #2d2d2d; }
.dark .wefik-contact-submit:hover:not(:disabled) { background: #e0e0e0; }
.wefik-contact-submit:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
.wefik-contact-submit:active:not(:disabled) { transform: scale(0.98); }
.wefik-contact-submit:disabled { opacity: 0.6; cursor: default; }
`

export type ContactSectionProps = Omit<React.ComponentProps<'section'>, 'children'> & {
  /** Section eyebrow. */
  eyebrow?: string
  /** Section headline. */
  heading?: React.ReactNode
  /** Text to the left of the form. */
  intro?: React.ReactNode
  /** Contact details shown below the intro. */
  details?: { label: string; value: string; href?: string }[]
  /** Submit button label. */
  submitLabel?: string
  /** Label while sending. */
  sendingLabel?: string
  /** Called with form data. The returned promise resolves when the message is sent. */
  onSubmit?: (data: { name: string; email: string; message: string }) => Promise<void>
  /** Success message after sending. */
  successMessage?: React.ReactNode
}

type FieldId = 'name' | 'email' | 'message'

function validate(id: FieldId, value: string): string {
  if (!value.trim()) return 'This field is required.'
  if (id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Please enter a valid email address.'
  if (id === 'message' && value.trim().length < 10) return 'Please write at least 10 characters.'
  return ''
}

/** A contact form with inline validation, sending state, and a sent confirmation. */
export function ContactSection({
  eyebrow = 'The Dye Works Gallery',
  heading = 'Get in touch',
  intro = 'For exhibition proposals, school visits, accessibility requests or general questions, write to us below. We aim to reply within two working days.',
  details = [
    { label: 'General enquiries', value: 'hello@dyeworks.gallery', href: 'mailto:hello@dyeworks.gallery' },
    { label: 'Opening hours', value: 'Wed to Sun, 10:00 to 17:00' },
    { label: 'Address', value: '7 Canal Side, Millbrook' },
  ],
  submitLabel = 'Send message',
  sendingLabel = 'Sending…',
  onSubmit,
  successMessage = 'Your message has been sent. We will get back to you shortly.',
  className,
  style,
  ...props
}: ContactSectionProps) {
  const [fields, setFields] = useState({ name: '', email: '', message: '' })
  const [touched, setTouched] = useState({ name: false, email: false, message: false })
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  const errors = {
    name: touched.name ? validate('name', fields.name) : '',
    email: touched.email ? validate('email', fields.email) : '',
    message: touched.message ? validate('message', fields.message) : '',
  }

  const handleBlur = (id: FieldId) => setTouched((prev) => ({ ...prev, [id]: true }))
  const handleChange = (id: FieldId, value: string) => setFields((prev) => ({ ...prev, [id]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setTouched({ name: true, email: true, message: true })
    const allErrors = (['name', 'email', 'message'] as FieldId[]).map((id) => validate(id, fields[id]))
    if (allErrors.some(Boolean)) return
    setStatus('sending')
    try {
      await (onSubmit ? onSubmit(fields) : new Promise<void>((r) => setTimeout(r, 800)))
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  return (
    <>
      <style href="wefik-contact-section" precedence="default">{css}</style>
      <section
        {...props}
        data-slot="contact-section"
        className={cn('py-16 md:py-24', className)}
        style={style}
      >
        <div className="mx-auto w-full max-w-5xl px-5 md:px-8">
          {(eyebrow || heading) && (
            <div className="mb-10">
              {eyebrow && (
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest opacity-75">{eyebrow}</p>
              )}
              {heading && (
                <h2 className="text-2xl font-bold tracking-tight md:text-3xl">{heading}</h2>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_2fr]">
            {/* Left column */}
            <div className="flex flex-col gap-6">
              {intro && (
                <p className="leading-relaxed text-neutral-600 dark:text-neutral-400">{intro}</p>
              )}
              {details.length > 0 && (
                <dl className="flex flex-col gap-3">
                  {details.map((d) => (
                    <div key={d.label}>
                      <dt className="text-xs font-semibold uppercase tracking-widest opacity-75">{d.label}</dt>
                      <dd className="mt-0.5 text-sm font-medium">
                        {d.href ? (
                          <a href={d.href} className="transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current">
                            {d.value}
                          </a>
                        ) : d.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            {/* Form */}
            <div>
              {status === 'sent' ? (
                <div
                  role="alert"
                  className="flex min-h-48 items-center justify-center rounded-xl border border-green-200 bg-green-50 p-8 text-center text-sm font-medium text-green-700 dark:border-green-900 dark:bg-green-950/40 dark:text-green-400"
                >
                  {successMessage}
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
                  {status === 'error' && (
                    <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400">
                      Something went wrong. Please try again.
                    </p>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="wefik-contact-field">
                      <label className="wefik-contact-label" htmlFor="contact-name">Your name</label>
                      <input
                        id="contact-name"
                        className="wefik-contact-input"
                        type="text"
                        value={fields.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        onBlur={() => handleBlur('name')}
                        autoComplete="name"
                        aria-invalid={!!errors.name}
                        aria-describedby={errors.name ? 'contact-name-error' : undefined}
                        required
                      />
                      {errors.name && <span id="contact-name-error" className="wefik-contact-error" role="alert">{errors.name}</span>}
                    </div>

                    <div className="wefik-contact-field">
                      <label className="wefik-contact-label" htmlFor="contact-email">Email address</label>
                      <input
                        id="contact-email"
                        className="wefik-contact-input"
                        type="email"
                        value={fields.email}
                        onChange={(e) => handleChange('email', e.target.value)}
                        onBlur={() => handleBlur('email')}
                        autoComplete="email"
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? 'contact-email-error' : undefined}
                        required
                      />
                      {errors.email && <span id="contact-email-error" className="wefik-contact-error" role="alert">{errors.email}</span>}
                    </div>
                  </div>

                  <div className="wefik-contact-field">
                    <label className="wefik-contact-label" htmlFor="contact-message">Message</label>
                    <textarea
                      id="contact-message"
                      className="wefik-contact-input wefik-contact-textarea"
                      value={fields.message}
                      onChange={(e) => handleChange('message', e.target.value)}
                      onBlur={() => handleBlur('message')}
                      aria-invalid={!!errors.message}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      required
                    />
                    {errors.message && <span id="contact-message-error" className="wefik-contact-error" role="alert">{errors.message}</span>}
                  </div>

                  <button
                    type="submit"
                    className="wefik-contact-submit"
                    disabled={status === 'sending'}
                  >
                    {status === 'sending' ? sendingLabel : submitLabel}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
