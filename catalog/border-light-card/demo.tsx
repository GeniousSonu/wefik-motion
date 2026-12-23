'use client'

import { BorderLightCard, type BorderLightCardProps } from '@/components/ui/border-light-card'

const features = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    ),
    title: 'Instant rendering',
    body: 'Pages load in under 100 ms with edge-cached assets and smart prefetching built in.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="11" width="18" height="11" rx="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
    title: 'Zero-trust auth',
    body: 'Every request is verified at the edge. Sessions expire, tokens rotate, audit logs keep up.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v4l3 3" />
      </svg>
    ),
    title: 'Scheduled jobs',
    body: 'Run cron tasks on a global fleet with retry logic, dead-letter queues, and live dashboards.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
    title: 'Observability',
    body: 'Traces, metrics, and logs in one place. Drill from an alert to the offending line in seconds.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    ),
    title: 'Live collaboration',
    body: 'Multiple people editing at once, with conflict-free merges and presence indicators.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="18" cy="18" r="3" /><circle cx="6" cy="6" r="3" /><path d="M13 6h3a2 2 0 0 1 2 2v7M11 18H8a2 2 0 0 1-2-2V9" />
      </svg>
    ),
    title: 'Workflow engine',
    body: 'Chain steps, fan out work, wait for events. Reliable at any scale without a queue to manage.',
  },
]

type Props = BorderLightCardProps & Record<string, unknown>

export default function BorderLightCardDemo({ hue = 220, gap = 16, minWidth = 240, ...props }: Props) {
  return (
    <div className="w-full max-w-3xl mx-auto p-6">
      <BorderLightCard
        {...props}
        hue={hue}
        gap={gap}
        minWidth={minWidth}
        items={features.map((f) => ({
          children: (
            <div className="space-y-3">
              <div className="text-neutral-600 dark:text-neutral-400">{f.icon}</div>
              <div className="font-semibold text-sm">{f.title}</div>
              <div className="text-sm leading-relaxed opacity-75">{f.body}</div>
            </div>
          ),
        }))}
      />
    </div>
  )
}
