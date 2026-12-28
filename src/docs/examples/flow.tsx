'use client'

import { useState } from 'react'
import { useFlow } from '@/hooks/wefik/use-flow'

const loaves = [
  { name: 'Rye', price: 4 },
  { name: 'Sourdough', price: 6 },
  { name: 'Focaccia', price: 5 },
  { name: 'Baguette', price: 2 },
]

export default function Loaves() {
  const [list, setList] = useState(loaves)
  const [root, flow] = useFlow()
  const by = (order: (a: (typeof loaves)[0], b: (typeof loaves)[0]) => number) => flow(() => setList([...loaves].sort(order)))
  const button = 'min-h-11 rounded-lg bg-neutral-900 px-4 text-sm font-medium text-white dark:bg-neutral-100 dark:text-neutral-900'

  return (
    <div ref={root} className="w-full max-w-sm space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} onClick={() => by((a, b) => a.price - b.price)}>
          By price
        </button>
        <button type="button" className={button} onClick={() => by((a, b) => a.name.localeCompare(b.name))}>
          By name
        </button>
        <button type="button" className={button} onClick={() => flow(() => setList(list.length > 2 ? list.slice(1) : loaves))}>
          {list.length > 2 ? 'Sell one' : 'Bake more'}
        </button>
      </div>
      <ul className="min-h-60 space-y-2">
        {list.map(({ name, price }) => (
          <li key={name} className="flex justify-between rounded-xl bg-neutral-100 px-4 py-3 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100">
            <span>{name}</span>
            <span>€{price}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
