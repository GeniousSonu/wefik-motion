'use client'

import { ScrollFillText, type ScrollFillTextProps } from '@/components/ui/scroll-fill-text'

const passages = [
  'The goal was never to build the fastest tool, but to build the right one - the kind that gets out of the way and lets the work speak for itself.',
  'What matters is not how much you ship, but whether the things you ship leave the people who use them in a better state than you found them.',
  'Speed is a feature. So is restraint. The hardest part of the craft is knowing which one the moment calls for.',
]

export default function ScrollFillTextDemo({ text, fontSize, ...props }: ScrollFillTextProps & { fontSize?: number }) {
  const resolvedText = typeof text === 'string' && text.length > 0 ? text : undefined

  return (
    <div className="w-full" style={{ minHeight: 1800 }}>
      <div className="mx-auto max-w-xl px-8 pt-24">
        <p className="mb-20 text-xs font-medium uppercase tracking-widest text-neutral-600 dark:text-neutral-400">Scroll down</p>

        {(resolvedText ? [resolvedText] : passages).map((passage, i) => (
          <div key={i} style={{ marginBottom: 160 }}>
            <ScrollFillText
              {...props}
              text={passage}
              fontSize={fontSize ? `${fontSize}px` : '1.5rem'}
              className="font-[family-name:var(--font-instrument-serif)] text-neutral-900 dark:text-neutral-100"
            />
          </div>
        ))}
      </div>
    </div>
  )
}
