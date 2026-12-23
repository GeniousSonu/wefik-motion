'use client'

import { useState } from 'react'
import { DayNightSwitch } from '@/components/ui/day-night-switch'

type Props = { disabled?: boolean; defaultChecked?: boolean }

export default function DayNightSwitchDemo({ disabled = false, defaultChecked = false }: Props) {
  const [night, setNight] = useState(defaultChecked)

  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-10 p-8">
      {/* Large primary toggle */}
      <div className="flex flex-col items-center gap-3">
        <DayNightSwitch
          disabled={disabled}
          checked={night}
          onChange={(e) => setNight(e.target.checked)}
        />
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {night ? 'Night mode on' : 'Day mode on'}
        </p>
      </div>

      {/* Small size for comparison */}
      <div className="flex flex-col items-center gap-2">
        <DayNightSwitch
          checked={night}
          onChange={(e) => setNight(e.target.checked)}
          trackClassName="scale-75 origin-center"
        />
        <span className="text-xs text-neutral-600 dark:text-neutral-400">Small</span>
      </div>
    </div>
  )
}
