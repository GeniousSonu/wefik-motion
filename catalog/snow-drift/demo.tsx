import { Hint } from '../hint'
import { SnowDrift, type SnowDriftProps } from '@/components/ui/snow-drift'

export default function SnowDriftDemo(props: SnowDriftProps) {
  return (
    <SnowDrift {...props} className="grid h-full min-h-80 w-full place-items-center p-6 text-sky-950 dark:text-sky-50">
      <div className="pointer-events-none text-center select-none">
        <h2 className="text-4xl leading-tight font-bold text-balance sm:text-5xl">The pass opens on Friday</h2>
        <p className="mt-3 opacity-75"><Hint mouse="Move the mouse to turn the wind." touch="Swipe sideways to turn the wind." /></p>
      </div>
    </SnowDrift>
  )
}
