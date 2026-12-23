'use client'

import { LabelCursor, type LabelCursorProps } from '@/components/ui/label-cursor'

export default function LabelCursorDemo(props: LabelCursorProps) {
  return (
    <LabelCursor
      {...props}
      className="grid h-full w-full place-items-center bg-neutral-100 dark:bg-neutral-950"
    >
      <div className="grid grid-cols-2 gap-4 w-full max-w-md px-6">
        {[
          { label: 'View project', bg: 'bg-sky-700', text: 'Branding' },
          { label: 'Open link', bg: 'bg-emerald-700', text: 'Web App' },
          { label: 'Drag', bg: 'bg-orange-700', text: 'Gallery' },
          { label: 'Play', bg: 'bg-rose-600', text: 'Video' },
        ].map((item) => (
          <div
            key={item.label}
            data-cursor-label={item.label}
            className={`${item.bg} rounded-2xl h-28 grid place-items-center cursor-none select-none`}
          >
            <span className="text-white font-semibold text-sm">{item.text}</span>
          </div>
        ))}
      </div>
    </LabelCursor>
  )
}
