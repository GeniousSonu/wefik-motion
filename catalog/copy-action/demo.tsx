'use client'

import { CopyAction, type CopyActionProps } from '@/components/ui/copy-action'

export default function CopyActionDemo(props: CopyActionProps) {
  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-3 rounded-2xl border border-neutral-200 py-2 pr-2 pl-4 dark:border-neutral-800">
      <div className="min-w-0">
        <p className="text-xs text-neutral-600 dark:text-neutral-400">Booking reference</p>
        <p className="truncate font-mono text-lg text-neutral-950 dark:text-white">{props.text}</p>
      </div>
      <CopyAction {...props} />
    </div>
  )
}
