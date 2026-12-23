import { PixelCursor, type PixelCursorProps } from '@/components/ui/pixel-cursor'

export default function PixelCursorDemo(props: PixelCursorProps) {
  return (
    <PixelCursor {...props} className="grid h-full min-h-80 w-full place-items-center p-6 text-neutral-950 dark:text-neutral-50">
      <div className="pointer-events-none text-center select-none">
        <h2 className="text-4xl leading-tight font-bold text-balance sm:text-5xl">Draw something</h2>
        <p className="mt-3 opacity-75">It fades before anyone sees.</p>
      </div>
    </PixelCursor>
  )
}
