'use client'

import { DrawOnScroll, type DrawOnScrollProps } from '@/components/ui/draw-on-scroll'

const milestones = [
  { label: 'The idea', body: 'A sketch on a napkin. No product, just a conviction.', position: 0.1 },
  { label: 'First users', body: 'Twelve people who said yes before there was anything to say yes to.', position: 0.3 },
  { label: 'The pivot', body: 'The original plan was wrong. The right one was hiding in the support emails.', position: 0.55 },
  { label: 'Team of five', body: 'Each person hired for a gap, not a title.', position: 0.75 },
  { label: 'Version one', body: 'Shipped on a Tuesday. The world did not end.', position: 0.92 },
]

export default function DrawOnScrollDemo(props: DrawOnScrollProps) {
  return (
    <div className="w-full" style={{ minHeight: 1800 }}>
      <div className="px-8 pb-10 pt-14 text-center">
        <p className="mb-2 text-xs font-medium uppercase tracking-widest text-neutral-600 dark:text-neutral-400">The story so far</p>
        <h2 className="font-[family-name:var(--font-instrument-serif)] text-3xl font-normal text-neutral-900 dark:text-neutral-100">
          Every company is a line
        </h2>
      </div>

      <DrawOnScroll
        {...props}
        milestones={props.milestones ?? milestones}
        scrollHeight={props.scrollHeight ?? 1600}
        className="mx-auto"
        style={{ maxWidth: 500 }}
      />
    </div>
  )
}
