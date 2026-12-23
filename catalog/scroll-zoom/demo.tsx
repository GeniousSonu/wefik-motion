'use client'

import { ScrollZoom, type ScrollZoomProps } from '@/components/ui/scroll-zoom'

export default function ScrollZoomDemo(props: ScrollZoomProps) {
  return (
    <div className="w-full" style={{ minHeight: 1600 }}>
      {/* image starts in view - scroll to see it fill the screen */}
      <ScrollZoom
        {...props}
        src={props.src ?? '/images/landscapes/heather-mist.webp'}
        alt={props.alt ?? 'Heather mist landscape'}
        fromScale={props.fromScale ?? 0.82}
        fromRadius={props.fromRadius ?? 20}
        scrollHeight={props.scrollHeight ?? 1000}
      />

      <div className="px-8 pb-20 pt-10 text-center">
        <p className="text-sm font-medium text-neutral-600 dark:text-neutral-300">
          Heather Mist, early morning light
        </p>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Scroll back to the top to see the transition again
        </p>
      </div>
    </div>
  )
}
