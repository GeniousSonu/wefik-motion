'use client'

import { useState } from 'react'
import { segmentedItem, segmentedList } from './segmented-styles'

/** A switch between panels. Hidden panels stay mounted, so their state is kept. */
export function Segmented({ label, options }: { label: string; options: { label: string; panel: React.ReactNode }[] }) {
  const [active, setActive] = useState(options[0].label)

  return (
    <div className="space-y-4">
      <div role="group" aria-label={label} className={segmentedList}>
        {options.map((option) => (
          <button key={option.label} type="button" aria-pressed={option.label === active} onClick={() => setActive(option.label)} className={segmentedItem}>
            {option.label}
          </button>
        ))}
      </div>
      {options.map((option) => (
        <div key={option.label} hidden={option.label !== active} className="space-y-4">
          {option.panel}
        </div>
      ))}
    </div>
  )
}
