'use client'

import { useState } from 'react'
import { SegmentedControl } from '@/components/ui/segmented-control'

export default function SegmentedControlDemo() {
  const [view, setView] = useState('grid')
  const [range, setRange] = useState('week')
  const [plan, setPlan] = useState('monthly')

  return (
    <div className="flex flex-col items-center gap-6 p-8">
      <SegmentedControl
        segments={[{ value: 'grid', label: 'Grid' }, { value: 'list', label: 'List' }, { value: 'map', label: 'Map' }]}
        value={view}
        onChange={setView}
      />
      <SegmentedControl
        segments={[
          { value: 'day', label: 'Day' },
          { value: 'week', label: 'Week' },
          { value: 'month', label: 'Month' },
          { value: 'year', label: 'Year' },
        ]}
        value={range}
        onChange={setRange}
      />
      <SegmentedControl
        segments={[{ value: 'monthly', label: 'Monthly' }, { value: 'yearly', label: 'Yearly · Save 20%' }]}
        value={plan}
        onChange={setPlan}
      />
    </div>
  )
}
