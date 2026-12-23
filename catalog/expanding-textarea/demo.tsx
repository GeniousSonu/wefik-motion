'use client'

import { ExpandingTextarea } from '@/components/ui/expanding-textarea'

export default function ExpandingTextareaDemo() {
  return (
    <div className="w-full max-w-sm p-6 space-y-4">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-200">
          Message
        </label>
        <ExpandingTextarea
          placeholder="Type your message… it grows as you type"
          minRows={2}
          maxRows={8}
          className="w-full"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-200">
          Bio (single-line minimum)
        </label>
        <ExpandingTextarea
          placeholder="Tell us about yourself…"
          minRows={1}
          maxRows={4}
          className="w-full"
        />
      </div>
    </div>
  )
}
