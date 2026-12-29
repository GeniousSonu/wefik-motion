'use client'

import { useEffect, useRef, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import { flow, type Flow, type FlowOptions } from '@/lib/wefik/wasp-flow'

/**
 * WASP Flow for React. Set state inside the function it returns, and everything glides to its new place.
 *
 *     const [root, flow] = useFlow<HTMLUListElement>()
 *     <button onClick={() => flow(() => setItems(sorted))}>Sort</button>
 *
 * Put the ref around everything that may move. Without it, that is the whole page.
 */
export function useFlow<Root extends Element = HTMLDivElement>(options?: FlowOptions): [root: RefObject<Root | null>, flow: (change: () => void, options?: FlowOptions) => Flow] {
  const root = useRef<Root>(null)
  const last = useRef<Flow | null>(null)
  useEffect(() => () => last.current?.finish(), [])
  // The new state has to be on the page before it can be measured, so React may not put it off.
  return [root, (change, more) => (last.current = flow(() => flushSync(change), { root: root.current, ...options, ...more }))]
}
