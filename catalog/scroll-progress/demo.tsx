'use client'

import { ScrollProgress, type ScrollProgressProps } from '@/components/ui/scroll-progress'

export default function ScrollProgressDemo(props: ScrollProgressProps) {
  return (
    <div className="relative w-full" style={{ minHeight: 1600 }}>
      <ScrollProgress {...props} />

      <div className="mx-auto max-w-xl px-6 pt-16">
        <h1 className="mb-6 font-[family-name:var(--font-instrument-serif)] text-3xl font-normal tracking-tight text-neutral-900 dark:text-neutral-100">
          The Long Read
        </h1>
        <p className="mb-8 text-sm font-medium uppercase tracking-widest text-neutral-600 dark:text-neutral-400">12 min read</p>

        {[
          {
            heading: 'Why slowness is a feature',
            body: 'The fastest path between two ideas is not always the most useful one. In the rush to minimise latency, product teams often optimise for the moment a result arrives rather than the moment it is understood. Speed without comprehension is a faster kind of confusion.',
          },
          {
            heading: 'The anatomy of a decision',
            body: 'Most decisions are not events - they are processes. The final click or signature is just the last step in a sequence that began long before. Understanding that sequence means looking at how information is surfaced, doubted, confirmed and finally acted upon over days or weeks.',
          },
          {
            heading: 'On constraints and creativity',
            body: 'A blank canvas is not freedom. It is an instruction to build the canvas first. The most productive creative environments come with shape: a time limit, a word count, a single colour palette, a form with strict rules. Constraints define the game, and games get played.',
          },
          {
            heading: 'Signal and patience',
            body: 'Markets, organisations and people are all noisy systems. The signal you want is there, but it arrives surrounded by coincidence, recency bias and confirmation loops. Patience is not passivity - it is the act of holding your model lightly enough to revise it when the real signal appears.',
          },
          {
            heading: 'The shape of good work',
            body: 'Good work has a recognisable silhouette. It is thorough but not exhaustive. It is confident but not closed. It earns its length. That silhouette is hard to fake and easy to spot - which is why reviewing your own work from the reader\'s vantage point, even briefly, almost always changes it.',
          },
        ].map(({ heading, body }, i) => (
          <section key={i} className="mb-14">
            <h2 className="mb-3 font-[family-name:var(--font-space-grotesk)] text-xl font-semibold text-neutral-900 dark:text-neutral-100">
              {heading}
            </h2>
            <p className="leading-relaxed text-neutral-600 dark:text-neutral-400">{body}</p>
          </section>
        ))}
      </div>
    </div>
  )
}
