'use client'

import { ScrollSpy, type ScrollSpyProps } from '@/components/ui/scroll-spy'

const toc = [
  { id: 'ss-history', label: 'History' },
  { id: 'ss-menu', label: 'Menu' },
  { id: 'ss-starters', label: 'Starters', depth: 2 as const },
  { id: 'ss-mains', label: 'Mains', depth: 2 as const },
  { id: 'ss-visit', label: 'Visit' },
  { id: 'ss-contact', label: 'Contact' },
]

const sections = [
  {
    id: 'ss-history',
    heading: 'History',
    body: 'The restaurant opened in 1986 in a converted bakery on the edge of the old quarter. The original stone ovens are still in the kitchen. The family has run it without a break for three generations.',
    sub: false,
  },
  {
    id: 'ss-menu',
    heading: 'Menu',
    body: 'The menu changes with the season. Everything is sourced within 60 km. The wine list leans toward natural producers from the surrounding region.',
    sub: false,
  },
  {
    id: 'ss-starters',
    heading: 'Starters',
    body: 'Chilled tomato soup with herbs and croutons. Smoked trout on rye with pickled cucumber. Warm lentil salad with roasted peppers and a soft-boiled egg.',
    sub: true,
  },
  {
    id: 'ss-mains',
    heading: 'Mains',
    body: 'Roast lamb shoulder with white beans and gremolata. Grilled sea bass with fennel and lemon butter. Mushroom risotto with aged cheese and truffle oil.',
    sub: true,
  },
  {
    id: 'ss-visit',
    heading: 'Visit',
    body: 'Open Tuesday to Saturday, noon until 10 pm. Closed on Sundays and Mondays. The terrace is open from April to October, weather permitting. Bookings recommended for evenings.',
    sub: false,
  },
  {
    id: 'ss-contact',
    heading: 'Contact',
    body: 'Call the front desk to book a table or enquire about private dining. The private room seats up to 20 people and is available for lunch and dinner.',
    sub: false,
  },
]

export default function ScrollSpyDemo(props: Omit<ScrollSpyProps, 'items'>) {
  return (
    <div className="w-full overflow-x-hidden" style={{ minHeight: 1600 }}>
      {/* sticky row on narrow, sidebar on wide */}
      <div className="sticky top-0 z-10 overflow-x-auto bg-white/90 backdrop-blur-sm dark:bg-neutral-950/90 md:hidden">
        <ScrollSpy
          {...props}
          items={toc}
          className="flex-row overflow-x-auto px-4 py-2"
        />
      </div>

      <div className="flex gap-8">
        <div className="hidden shrink-0 md:block" style={{ width: 160 }}>
          <ScrollSpy {...props} items={toc} className="sticky top-8" />
        </div>

        <div className="min-w-0 flex-1 px-5 pb-64 pt-8 md:px-2">
          {sections.map(({ id, heading, body, sub }) => (
            <section key={id} id={id} style={{ marginBottom: sub ? 48 : 80 }}>
              <h2
                className={
                  sub
                    ? 'mb-2 font-[family-name:var(--font-space-grotesk)] text-sm font-semibold uppercase tracking-widest text-neutral-600 dark:text-neutral-400'
                    : 'mb-3 font-[family-name:var(--font-instrument-serif)] text-2xl font-normal text-neutral-900 dark:text-neutral-100'
                }
              >
                {heading}
              </h2>
              <p className="max-w-lg text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
