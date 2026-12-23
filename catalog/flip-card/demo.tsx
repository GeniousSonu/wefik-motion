'use client'

import { FlipCard, type FlipCardProps } from '@/components/ui/flip-card'

export default function FlipCardDemo(props: Omit<FlipCardProps, 'front' | 'back'>) {
  return (
    <div className="grid size-full place-items-center p-4">
      <FlipCard
        {...props}
        className="aspect-[3/4] w-[min(17rem,60cqi)] shadow-xl"
        front={
          <div className="relative size-full bg-cover bg-center text-white" style={{ backgroundImage: 'url(/images/flowers/cosmos.webp)' }}>
            <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-5 pt-12 text-2xl font-medium">Cosmos</p>
          </div>
        }
        back={
          <div className="flex size-full flex-col justify-between bg-[#f6f1e7] p-5 text-neutral-900">
            <p className="text-2xl font-medium">Cosmos</p>
            <dl className="space-y-3 text-sm">
              {[['Sow', 'April, under glass'], ['Flowers', 'July until frost'], ['Height', '90 to 120 cm'], ['Likes', 'Poor soil, full sun']].map(([term, text]) => (
                <div key={term} className="border-t border-black/15 pt-2">
                  <dt className="text-neutral-600">{term}</dt>
                  <dd className="font-medium">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        }
      />
    </div>
  )
}
