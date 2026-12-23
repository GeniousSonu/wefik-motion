'use client'

import { blockDemos } from '../../../catalog-blocks/demos'

/** Picks a block by name on the browser's side, where the loaders live. */
export function BlockDemo({ name }: { name: string }) {
  const Demo = blockDemos[name]
  return <Demo />
}
