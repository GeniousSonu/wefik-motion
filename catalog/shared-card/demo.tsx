'use client'

import { SharedCardGrid, SharedCard } from '@/components/ui/shared-card'

const items = [
  {
    id: 'valley',
    title: 'Dry Valley',
    sub: 'Landscapes',
    body: 'A wide river basin that floods in winter and bakes in summer. The road cuts straight through the flat land for about 60 km.',
    img: '/images/landscapes/dry-valley.webp',
  },
  {
    id: 'peaks',
    title: 'Blue Peaks',
    sub: 'Mountains',
    body: 'The peaks are most visible in the first two hours after sunrise before the haze settles in. The trail to the base camp takes half a day.',
    img: '/images/mountains/blue-peaks.webp',
  },
  {
    id: 'chapel',
    title: 'Misty Chapel',
    sub: 'Landscapes',
    body: 'A small stone chapel set on a hillside above the river. It has been here since the twelfth century and is still used for Sunday services.',
    img: '/images/landscapes/misty-chapel.webp',
  },
  {
    id: 'neon',
    title: 'Neon Cubes',
    sub: '3D render',
    body: 'A grid of cubes lit from beneath with coloured light. Rendered for a poster series about artificial light and urban geometry.',
    img: '/images/3d-renders/neon-cubes.webp',
  },
  {
    id: 'storm',
    title: 'Storm Valley',
    sub: 'Landscapes',
    body: 'The sky changes fast here when the wind comes in from the coast. Taken on a Thursday afternoon, the light lasted about fifteen minutes.',
    img: '/images/landscapes/storm-valley.webp',
  },
  {
    id: 'snow',
    title: 'Snow Summit',
    sub: 'Mountains',
    body: 'The summit is accessible from May to October. Above 3000 m the temperature drops quickly even in summer. Bring layers.',
    img: '/images/mountains/snow-summit.webp',
  },
]

export default function SharedCardDemo() {
  return (
    <div className="p-6">
      <SharedCardGrid className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {items.map((item) => (
          <SharedCard
            key={item.id}
            cardId={item.id}
            detail={
              <div className="mt-4">
                <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{item.body}</p>
              </div>
            }
          >
            <div className="overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-800">
              <img
                src={item.img}
                alt={item.title}
                className="h-28 w-full object-cover"
              />
              <div className="p-3">
                <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">{item.title}</p>
                <p className="text-xs text-neutral-600 dark:text-neutral-400">{item.sub}</p>
              </div>
            </div>
          </SharedCard>
        ))}
      </SharedCardGrid>
      <p className="mt-4 text-center text-xs text-neutral-600 dark:text-neutral-400">Click any card to expand it. Escape or click outside to close.</p>
    </div>
  )
}
