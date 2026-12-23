'use client'

import { StackingCards, StackingCard, type StackingCardsProps } from '@/components/ui/stacking-cards'

const cards = [
  {
    num: '01',
    src: '/images/landscapes/dry-valley.webp',
    title: 'Dry Valley',
    note: 'A wide river basin that floods in winter and bakes in summer. The road cuts straight through.',
  },
  {
    num: '02',
    src: '/images/mountains/alpine-dusk.webp',
    title: 'Alpine Dusk',
    note: 'The last light catches the peaks for about twenty minutes. You have to be there early.',
  },
  {
    num: '03',
    src: '/images/landscapes/stormy-fields.webp',
    title: 'Stormy Fields',
    note: 'Wheat country, two hours south. The sky changes fast here when the wind comes in from the coast.',
  },
  {
    num: '04',
    src: '/images/mountains/lake-range.webp',
    title: 'Lake Range',
    note: 'Three lakes connected by a walking trail. The middle one is the quietest in the early morning.',
  },
]

export default function StackingCardsDemo(props: StackingCardsProps) {
  return (
    <div className="w-full">
      <StackingCards {...props}>
        {cards.map(({ num, src, title, note }) => (
          <StackingCard key={num} className="bg-white dark:bg-neutral-900">
            <div className="overflow-hidden rounded-2xl shadow-xl ring-1 ring-black/5 dark:ring-white/10">
              <img src={src} alt={title} className="h-56 w-full object-cover" />
              <div className="p-6">
                <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-neutral-600 dark:text-neutral-400">
                  {num}
                </span>
                <h3 className="mb-2 font-[family-name:var(--font-instrument-serif)] text-2xl font-normal text-neutral-900 dark:text-neutral-100">
                  {title}
                </h3>
                <p className="max-w-lg text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{note}</p>
              </div>
            </div>
          </StackingCard>
        ))}
      </StackingCards>
    </div>
  )
}
