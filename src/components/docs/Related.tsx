import { catalog } from '@/catalog/index'
import { CardGrid } from './CardGrid'

/** Live cards for the neighbours a component names, in the order it names them. */
export function Related({ names }: { names: string[] }) {
  return <CardGrid items={names.flatMap((name) => catalog.find((item) => item.name === name) ?? []).slice(0, 3)} />
}
