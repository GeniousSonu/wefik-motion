'use client'

import { SoftGradient, type SoftGradientProps } from '@/components/ui/soft-gradient'

export default function SoftGradientDemo(props: SoftGradientProps) {
  return (
    <SoftGradient {...props} className="grid h-full w-full place-items-center">
      <div className="pointer-events-none space-y-3 text-center text-white">
        <p className="text-xs tracking-[0.3em] text-violet-300 uppercase">Creative studio</p>
        <h2 className="text-5xl font-bold leading-tight">
          Ideas worth<br />remembering
        </h2>
        <p className="mt-2 max-w-xs mx-auto text-white/60">
          A space for thinking slowly and building carefully.
        </p>
      </div>
    </SoftGradient>
  )
}
