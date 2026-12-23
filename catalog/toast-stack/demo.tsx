'use client'

import { Hint } from '../hint'
import { useEffect } from 'react'
import { ToastProvider, useToast, type ToastKind } from '@/components/ui/toast-stack'

type Props = { kind?: ToastKind; duration?: number }

const SAMPLES: Array<{ kind: ToastKind; title: string; description: string }> = [
  { kind: 'success', title: 'Changes saved', description: 'Your profile has been updated.' },
  { kind: 'error', title: 'Upload failed', description: 'The file exceeds the 5 MB limit.' },
  { kind: 'warning', title: 'Session expiring', description: 'You will be signed out in 2 minutes.' },
  { kind: 'info', title: 'New version available', description: 'Refresh to get the latest features.' },
  { kind: 'default', title: 'Link copied', description: 'The share link is in your clipboard.' },
]

function ToastButtons({ kind = 'success', duration = 4000 }: Props) {
  const { add } = useToast()

  // Show a toast on mount so there is something visible immediately
  useEffect(() => {
    add({ title: 'Changes saved', description: 'Your profile has been updated.', kind: 'success', duration })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const show = (sample: (typeof SAMPLES)[number]) =>
    add({ title: sample.title, description: sample.description, kind, duration })

  return (
    <div className="flex w-full max-w-sm flex-col gap-4 p-6">
      <p className="text-sm text-neutral-600 dark:text-neutral-400"><Hint mouse="Hover or focus a notification to pause its timer." touch="Swipe one away, or let it go by itself." /></p>
      <div className="flex flex-wrap gap-2">
        {SAMPLES.map((s) => (
          <button
            key={s.kind}
            onClick={() => show(s)}
            className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            {s.kind}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function ToastStackDemo(props: Props) {
  return (
    <ToastProvider>
      <ToastButtons {...props} />
    </ToastProvider>
  )
}
