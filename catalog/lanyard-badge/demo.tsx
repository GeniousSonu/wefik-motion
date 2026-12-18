'use client'

import { LanyardBadge, type LanyardBadgeProps } from '@/components/ui/lanyard-badge'

const line = { stroke: '#161616', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

// A simple original line portrait, drawn for this demo.
const face = (
  <svg viewBox="0 0 140 140" aria-hidden="true" fill="none">
    <path d="M26 74c-8-30 6-54 44-54s52 24 44 54c-2 16-10 24-14 24H40c-4 0-12-8-14-24Z" fill="#fff" {...line} />
    <path d="M44 60h52v34c0 22-12 36-26 36S44 116 44 94Z" fill="#f4f4f4" {...line} />
    <path d="M44 86c0 30 12 42 26 42s26-12 26-42c-8 8-16 10-26 10s-18-2-26-10Z" fill="#161616" />
    <path d="M54 70q6 5 12 0M76 70q6 5 12 0" {...line} />
  </svg>
)

export default function LanyardBadgeDemo(props: Omit<LanyardBadgeProps, 'image' | 'media'>) {
  return (
    <div className="h-full w-full">
      <LanyardBadge {...props} media={face} />
    </div>
  )
}
