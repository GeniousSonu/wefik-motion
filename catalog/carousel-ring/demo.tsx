'use client'

import { CarouselRing, type CarouselRingProps } from '@/components/ui/carousel-ring'

const cards = [
  ['Copper', '3d-renders/copper-ribbons'],
  ['Alpine dusk', 'mountains/alpine-dusk'],
  ['Cosmos', 'flowers/cosmos'],
  ['Andromeda', 'space/andromeda'],
  ['Navy', '3d-renders/navy-blades'],
  ['Meadow', 'landscapes/rolling-meadows'],
  ['Gerbera', 'flowers/gerbera'],
  ['Frost', 'macro/frost-light'],
  ['Dunes', '3d-renders/sand-dunes'],
]

export default function CarouselRingDemo(props: CarouselRingProps) {
  return (
    <CarouselRing
      {...props}
      labels={cards.map(([name]) => name)}
      items={cards.map(([name, file]) => (
        <img key={name} src={`/images/${file}.webp`} alt={name} draggable={false} className="size-full rounded-xl object-cover" />
      ))}
    />
  )
}
