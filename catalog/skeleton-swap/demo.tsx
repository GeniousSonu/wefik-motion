'use client'

import { useEffect, useState } from 'react'
import { SkeletonLine, SkeletonSwap } from '@/components/ui/skeleton-swap'

type Props = { ready?: boolean }

function CardSkeleton() {
  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-center gap-3">
        <SkeletonLine width="2.5rem" height="2.5rem" className="rounded-full!" />
        <div className="flex flex-col gap-1.5 flex-1">
          <SkeletonLine width="40%" height="0.875rem" />
          <SkeletonLine width="25%" height="0.75rem" />
        </div>
      </div>
      <SkeletonLine height="0.875rem" />
      <SkeletonLine height="0.875rem" width="85%" />
      <SkeletonLine height="0.875rem" width="70%" />
      <div className="flex gap-2 mt-1">
        <SkeletonLine width="4rem" height="1.5rem" className="rounded-full!" />
        <SkeletonLine width="4rem" height="1.5rem" className="rounded-full!" />
      </div>
    </div>
  )
}

function CardContent() {
  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200 text-sm font-semibold">
          YT
        </div>
        <div>
          <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">Yuki Tanaka</p>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">Plot 14 · 2h ago</p>
        </div>
      </div>
      <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
        The plum tree finally gave us something this year. Four jars of jam, one crumble, and a very pleased blackbird.
      </p>
      <div className="flex gap-2">
        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">Garden</span>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">Recipes</span>
      </div>
    </div>
  )
}

export default function SkeletonSwapDemo({ ready: readyProp }: Props) {
  const [autoReady, setAutoReady] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setAutoReady(true), 2000)
    return () => clearTimeout(t)
  }, [])

  const isReady = readyProp !== undefined ? readyProp : autoReady

  return (
    <div className="w-full max-w-sm p-6">
      <p className="mb-3 text-xs font-medium uppercase tracking-widest text-neutral-600 dark:text-neutral-400">
        {isReady ? 'Content loaded' : 'Loading…'}
      </p>
      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
        <SkeletonSwap ready={isReady} skeleton={<CardSkeleton />}>
          <CardContent />
        </SkeletonSwap>
      </div>
      {readyProp === undefined && (
        <button
          onClick={() => setAutoReady((v) => !v)}
          className="mt-4 w-full rounded-lg border border-neutral-200 py-1.5 text-sm text-neutral-600 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800/50"
        >
          {autoReady ? 'Reset to skeleton' : 'Show content now'}
        </button>
      )}
    </div>
  )
}
