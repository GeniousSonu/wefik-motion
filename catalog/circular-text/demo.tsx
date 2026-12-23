'use client'

import { CircularText, type CircularTextProps } from '@/components/ui/circular-text'

export default function CircularTextDemo(props: CircularTextProps) {
  return (
    <CircularText {...props} className="font-medium text-neutral-950 dark:text-white">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-9">
        <path d="M12 5v14M6 13l6 6 6-6" />
      </svg>
    </CircularText>
  )
}
