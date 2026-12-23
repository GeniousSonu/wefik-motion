'use client'

import { StarField, type StarFieldProps } from '@/components/ui/star-field'

export default function StarFieldDemo(props: StarFieldProps) {
  return (
    <StarField {...props} className="grid h-full w-full place-items-center">
      <div className="pointer-events-none space-y-3 text-center text-white">
        <p className="text-xs tracking-[0.3em] text-neutral-600 dark:text-neutral-400 uppercase">Mission control</p>
        <h1 className="text-5xl font-bold leading-tight">
          Ready for<br />liftoff
        </h1>
        <p className="mt-2 max-w-xs mx-auto text-neutral-600 dark:text-neutral-400">
          Hover to jump to warp. The universe is waiting.
        </p>
      </div>
    </StarField>
  )
}
