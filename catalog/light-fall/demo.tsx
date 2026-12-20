'use client'

import { LightFall, type LightFallProps } from '@/components/ui/light-fall'

type Props = LightFallProps & { bare?: boolean }

// `bare` is set when the docs lay their own page content over the background.
export default function LightFallDemo({ bare, ...props }: Props) {
  return (
    <LightFall {...props} className="grid h-full w-full place-items-start justify-center pt-[12%]">
      {!bare && <p className="font-display text-4xl font-bold text-white uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)]">Light Fall</p>}
    </LightFall>
  )
}
