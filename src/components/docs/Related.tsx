import Link from 'next/link'
import { componentHref } from '@/catalog/href'
import { catalog } from '@/catalog/index'

export function Related({ names }: { names: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {catalog
        .filter((item) => names.includes(item.name))
        .map((item) => (
          <li key={item.name}>
            <Link href={componentHref(item)} className="block rounded-full border border-border px-4 py-2 text-sm text-muted transition-colors hover:bg-raised hover:text-fg">
              {item.title}
            </Link>
          </li>
        ))}
    </ul>
  )
}
