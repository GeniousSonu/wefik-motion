'use client'

import { TiltCard, type TiltCardProps } from '@/components/ui/tilt-card'

export default function TiltCardDemo(props: TiltCardProps) {
  return (
    <div className="grid size-full place-items-center p-4">
      <TiltCard {...props} className="w-[min(20rem,82cqi)] bg-white text-neutral-950 shadow-xl transform-3d dark:bg-neutral-900 dark:text-white">
        <img src="/images/3d-renders/sand-dunes.webp" alt="Curved folds of copper-coloured sand" draggable={false} className="aspect-[4/3] w-full rounded-t-[inherit] object-cover" />
        <div className="p-5" style={{ transform: 'translateZ(36px)' }}>
          <p className="text-xl font-medium">Desert, second study</p>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">Pigment print, 60 by 45 cm</p>
        </div>
      </TiltCard>
    </div>
  )
}
