import { Hint } from '../hint'
import { CrosshairCursor, type CrosshairCursorProps } from '@/components/ui/crosshair-cursor'

export default function CrosshairCursorDemo(props: CrosshairCursorProps) {
  return (
    <CrosshairCursor {...props} className="grid h-full min-h-80 w-full place-items-center p-6 bg-neutral-100 text-neutral-950 dark:text-neutral-50 dark:bg-neutral-950">
      <div className="pointer-events-none text-center select-none">
        <h2 className="text-4xl leading-tight font-bold text-balance sm:text-5xl">Find the crack</h2>
        <p className="mt-3 opacity-75"><Hint mouse="Move the mouse over the plate." touch="Draw a finger across the plate." /></p>
      </div>
    </CrosshairCursor>
  )
}
