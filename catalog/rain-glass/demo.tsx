'use client'

import { RainGlass, type RainGlassProps } from '@/components/ui/rain-glass'

export default function RainGlassDemo(props: RainGlassProps) {
  return (
    <RainGlass {...props} className="grid h-full w-full place-items-center">
      <div className="pointer-events-none space-y-3 text-center text-white">
        <p className="text-xs tracking-[0.3em] text-blue-300 uppercase">Weather journal</p>
        <h2 className="text-5xl font-bold leading-tight">
          Some days<br />you just watch the rain
        </h2>
        <p className="mt-2 text-blue-300 max-w-xs mx-auto">
          A place for quiet thoughts.
        </p>
      </div>
    </RainGlass>
  )
}
