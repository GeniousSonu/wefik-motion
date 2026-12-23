'use client'

import { useMemo, useState } from 'react'
import { SmoothAccordion, SmoothAccordionItem } from '@/components/ui/smooth-accordion'
import { cn } from '@/lib/utils'

const css = `
.wefik-faq-search {
  display: flex; align-items: center; gap: 0.5rem; padding: 0 1rem;
  border-radius: 999px; border: 1.5px solid;
  border-color: color-mix(in srgb, currentColor 18%, transparent);
  background: color-mix(in srgb, currentColor 4%, transparent);
  transition: border-color 0.15s;
}
.wefik-faq-search:focus-within { border-color: color-mix(in srgb, currentColor 45%, transparent); }
.wefik-faq-search input {
  flex: 1; min-height: 2.75rem; border: none; background: transparent;
  color: inherit; font: inherit; font-size: 0.9375rem;
}
.wefik-faq-search input:focus { outline: none; }
.wefik-faq-search svg { flex: none; opacity: 0.4; }
`

export type FaqItem = {
  /** The question. Used as a heading. */
  question: string
  /** Full answer. Can include HTML if passed as a ReactNode. */
  answer: React.ReactNode
}

export type FaqSectionProps = Omit<React.ComponentProps<'section'>, 'children'> & {
  /** Section eyebrow label. */
  eyebrow?: string
  /** Section headline. */
  heading?: React.ReactNode
  /** Array of FAQ items. */
  items?: FaqItem[]
  /** Show a search input. */
  searchable?: boolean
  /** Placeholder for the search field. */
  searchPlaceholder?: string
  /** Label for the no-results state. */
  emptyLabel?: string
}

const defaultItems: FaqItem[] = [
  {
    question: 'What formats do you hold in the archive?',
    answer: '16 mm and 35 mm film, VHS, Betacam, U-matic and digital files. We also hold paper ephemera: posters, press books and production stills from the same periods as the films.',
  },
  {
    question: 'How do I book a viewing session?',
    answer: 'Email us at least five working days in advance with the catalogue reference and your research purpose. Sessions run Tuesday to Thursday, 10:00 to 16:00. Bring photo ID on the day.',
  },
  {
    question: 'Can I obtain a copy of a film for my own project?',
    answer: 'We grant licences for educational screenings, festival use and academic research. Commercial broadcast rights are handled separately; contact our licensing team with full details of your project.',
  },
  {
    question: 'What condition are the older prints in?',
    answer: 'Each print carries a condition report on its catalogue entry: A (excellent), B (good, minor splices), C (watchable, some frame damage) or D (preservation copy only, not for general viewing). We show D-grade material only on request.',
  },
  {
    question: 'Do you accept donations of home movies or local footage?',
    answer: 'Yes. We assess every donation for local or historical significance. If we cannot house the material ourselves we can suggest partner institutions. Contact the acquisitions team before posting anything.',
  },
  {
    question: 'Is there an admission charge to visit?',
    answer: 'Viewing sessions are free for personal research. Group screenings and educational loans carry a small handling fee. Membership covers unlimited personal sessions for one year.',
  },
  {
    question: 'Are you wheelchair accessible?',
    answer: 'The ground-floor reading room and viewing booths are fully accessible. The upper stacks are not. If you need material from an upper level, staff will retrieve it for you.',
  },
]

/** A searchable FAQ with expandable answers in accessible headings. */
export function FaqSection({
  eyebrow = 'Reel Archive',
  heading = 'Questions about visiting and licensing',
  items = defaultItems,
  searchable = true,
  searchPlaceholder = 'Search questions…',
  emptyLabel = 'No questions match your search.',
  className,
  style,
  ...props
}: FaqSectionProps) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        (typeof item.answer === 'string' && item.answer.toLowerCase().includes(q)),
    )
  }, [items, query])

  return (
    <>
      <style href="wefik-faq-section" precedence="default">{css}</style>
      <section
        {...props}
        data-slot="faq-section"
        className={cn('py-16 md:py-24', className)}
        style={style}
      >
        <div className="mx-auto w-full max-w-3xl px-5 md:px-8">
          <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              {eyebrow && (
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest opacity-75">{eyebrow}</p>
              )}
              {heading && (
                <h2 className="text-2xl font-bold tracking-tight md:text-3xl">{heading}</h2>
              )}
            </div>
            {searchable && (
              <div className="wefik-faq-search w-full sm:max-w-xs" role="search">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M10.5 10.5L13 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                />
              </div>
            )}
          </div>

          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm opacity-75">{emptyLabel}</p>
          ) : (
            <SmoothAccordion mode="single" headingLevel={3}>
              {filtered.map((item) => (
                <SmoothAccordionItem key={item.question} value={item.question} title={item.question}>
                  <div className="pb-2 leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {item.answer}
                  </div>
                </SmoothAccordionItem>
              ))}
            </SmoothAccordion>
          )}
        </div>
      </section>
    </>
  )
}
