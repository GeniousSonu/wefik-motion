import { Hint } from '../hint'
import { TrailCursor, type TrailCursorProps } from '@/components/ui/trail-cursor'

export default function TrailCursorDemo(props: TrailCursorProps) {
  return (
    <TrailCursor {...props} className="grid h-full min-h-80 w-full place-items-center p-6 bg-neutral-100 text-neutral-950 dark:text-neutral-50 dark:bg-neutral-950">
      <div className="pointer-events-none text-center select-none">
        <h2 className="text-4xl leading-tight font-bold text-balance sm:text-5xl">Skate here</h2>
        <p className="mt-3 opacity-75"><Hint mouse="Move the mouse and leave a line." touch="Swipe sideways and leave a line." /></p>
      </div>
    </TrailCursor>
  )
}
