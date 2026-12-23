'use client'

import { Hint } from '../hint'
import { SpringTooltip, TooltipGroup, type SpringTooltipProps } from '@/components/ui/spring-tooltip'

type Props = Pick<SpringTooltipProps, 'side' | 'delay'>

const ArchiveIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/>
  </svg>
)
const TrashIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
  </svg>
)

const ACTIONS = [
  { label: 'Share', icon: '↗', tip: 'Share this page with a link' },
  { label: 'Copy', icon: '⎘', tip: 'Copy content to clipboard' },
  { label: 'Download', icon: '↓', tip: 'Download as PDF' },
  { label: 'Archive', icon: <ArchiveIcon />, tip: 'Move to archive' },
  { label: 'Delete', icon: <TrashIcon />, tip: 'Permanently delete this item' },
]

export default function SpringTooltipDemo({ side = 'top', delay = 300 }: Props) {
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-10 p-10">
      <div className="flex flex-col items-center gap-4">
        <p className="text-xs font-medium uppercase tracking-widest text-neutral-600 dark:text-neutral-400"><Hint mouse="Hover or focus" touch="Tap a button" /></p>
        <SpringTooltip content="This tooltip follows your trigger's preferred side and flips if there is not enough room." side={side} delay={delay}>
          <button className="rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100">
            Hover me
          </button>
        </SpringTooltip>
      </div>

      <div className="flex flex-col items-center gap-4">
        <p className="text-xs font-medium uppercase tracking-widest text-neutral-600 dark:text-neutral-400">Group: instant switch</p>
        <TooltipGroup>
          <div className="flex items-center gap-1 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-sm dark:border-neutral-700 dark:bg-neutral-900">
            {ACTIONS.map(({ label, icon, tip }) => (
              <SpringTooltip key={label} content={tip} side="top" delay={300}>
                <button
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-base text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
                >
                  {icon}
                </button>
              </SpringTooltip>
            ))}
          </div>
        </TooltipGroup>
      </div>
    </div>
  )
}
