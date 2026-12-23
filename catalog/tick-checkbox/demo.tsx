'use client'

import { useState } from 'react'
import { TickCheckbox, type TickCheckboxProps } from '@/components/ui/tick-checkbox'

type Props = Omit<TickCheckboxProps, 'onChange'>

export default function TickCheckboxDemo({ indeterminate = false, disabled = false, label = 'Accept terms and conditions', defaultChecked = false, ...props }: Props) {
  const [checked, setChecked] = useState(defaultChecked)
  const [items, setItems] = useState([false, false, false])

  const checkedCount = items.filter(Boolean).length
  const parentIndeterminate = checkedCount > 0 && checkedCount < items.length
  const allChecked = checkedCount === items.length

  const toggleAll = () => {
    const next = !allChecked
    setItems(items.map(() => next))
  }

  const toggle = (i: number) => {
    const next = items.map((v, j) => (j === i ? !v : v))
    setItems(next)
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-6 p-6">
      {/* Controlled example with the playground's controls */}
      <div className="flex flex-col gap-3">
        <p className="text-xs font-medium uppercase tracking-widest text-neutral-600 dark:text-neutral-400">Playground</p>
        <TickCheckbox
          {...props}
          label={label}
          indeterminate={indeterminate}
          disabled={disabled}
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
        />
      </div>

      <div className="border-t border-neutral-100 dark:border-neutral-800" />

      {/* Parent / children selection tree */}
      <div className="flex flex-col gap-3">
        <p className="text-xs font-medium uppercase tracking-widest text-neutral-600 dark:text-neutral-400">Select all</p>
        <TickCheckbox
          label="Select all features"
          checked={allChecked}
          indeterminate={parentIndeterminate}
          onChange={toggleAll}
        />
        <div className="ml-6 flex flex-col gap-2.5">
          {['Dark mode', 'Keyboard navigation', 'Live regions'].map((name, i) => (
            <TickCheckbox
              key={name}
              label={name}
              checked={items[i]}
              onChange={() => toggle(i)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
