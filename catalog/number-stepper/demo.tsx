'use client'

import { useState } from 'react'
import { NumberStepper } from '@/components/ui/number-stepper'

export default function NumberStepperDemo() {
  const [qty, setQty] = useState(1)

  return (
    <div className="flex flex-col items-center gap-6 p-8">
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium text-neutral-700 dark:text-neutral-200">Quantity</span>
        <NumberStepper value={qty} onChange={setQty} min={1} max={99} label="Quantity" />
      </div>
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium text-neutral-700 dark:text-neutral-200">Font size</span>
        <NumberStepper defaultValue={16} min={10} max={72} step={2} label="Font size (px)" />
      </div>
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium text-neutral-600 dark:text-neutral-400">Disabled</span>
        <NumberStepper defaultValue={5} disabled label="Disabled stepper" />
      </div>
    </div>
  )
}
