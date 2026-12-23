'use client'

import { StickySteps, type StickyStepsProps } from '@/components/ui/sticky-steps'

const steps = [
  {
    label: 'Connect your sources',
    body: 'Point the platform at your existing data - a spreadsheet, a database, a live API feed. No migration needed. Your data stays where it is.',
    image: '/images/landscapes/heather-mist.webp',
    imageAlt: 'Heather mist landscape',
  },
  {
    label: 'Configure your view',
    body: 'Choose which columns appear, in what order, with what filters and aggregations. Every setting is a live edit - there is no save-and-reload cycle.',
    image: '/images/landscapes/green-ridges.webp',
    imageAlt: 'Green ridges landscape',
  },
  {
    label: 'Set up your alerts',
    body: 'Write a condition in plain words - "notify me when conversion drops below 3%". The rule is checked on every update and silences itself once the issue clears.',
    image: '/images/landscapes/farm-hills.webp',
    imageAlt: 'Farm hills landscape',
  },
  {
    label: 'Share with your team',
    body: 'Send a link, embed a live tile in Notion or Confluence, or export a snapshot for a weekly report. The same view serves all three use cases.',
    image: '/images/landscapes/rolling-meadows.webp',
    imageAlt: 'Rolling meadows landscape',
  },
]

export default function StickyStepsDemo(props: StickyStepsProps) {
  return (
    <div className="w-full" style={{ minHeight: 1800 }}>
      <div className="px-8 pb-4 pt-14">
        <p className="mb-2 text-xs font-medium uppercase tracking-widest text-neutral-600 dark:text-neutral-400">How it works</p>
        <h2 className="font-[family-name:var(--font-instrument-serif)] text-3xl font-normal text-neutral-900 dark:text-neutral-100">
          Four steps to insight
        </h2>
      </div>

      <StickySteps {...props} steps={props.steps ?? steps} className="px-8" />
    </div>
  )
}
