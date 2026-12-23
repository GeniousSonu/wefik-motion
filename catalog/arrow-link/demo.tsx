'use client'

import { ArrowLink, type ArrowLinkProps } from '@/components/ui/arrow-link'

type Props = Pick<ArrowLinkProps, 'direction' | 'duration'> & { fontSize?: number }

export default function ArrowLinkDemo({ direction = 'up-right', duration = 0.35, fontSize = 16 }: Props) {
  return (
    <div className="flex flex-col items-start gap-6 w-full max-w-sm mx-auto" style={{ fontSize }}>
      <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 w-full">
        <p className="text-xs text-neutral-600 dark:text-neutral-400 uppercase tracking-widest mb-2">Case study</p>
        <p className="font-semibold text-neutral-900 dark:text-white mb-1">How Meridian cut deploy time by 60%</p>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-4">A four-week sprint that removed the manual steps slowing down their team.</p>
        <ArrowLink href="#" direction={direction} duration={duration}>Read the story</ArrowLink>
      </div>
      <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 w-full">
        <p className="text-xs text-neutral-600 dark:text-neutral-400 uppercase tracking-widest mb-2">Documentation</p>
        <p className="font-semibold text-neutral-900 dark:text-white mb-1">Getting started with the API</p>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-4">Set up authentication, make your first request and handle errors correctly.</p>
        <ArrowLink href="#" direction={direction} duration={duration}>View the docs</ArrowLink>
      </div>
    </div>
  )
}
