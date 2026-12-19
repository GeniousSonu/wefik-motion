import Link from 'next/link'
import { categories } from './categories'

/** Where a logo strip would go: the kinds of component there are, each a way in. */
export function Kinds() {
  return (
    <section aria-label="Categories" className="pb-28 text-center">
      <p className="text-sm font-medium text-muted">Components for every part of an interface</p>
      <ul className="mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-x-10 gap-y-5">
        {categories.map((category) => (
          <li key={category.href}>
            <Link href={category.href} className="text-xl font-semibold tracking-tight text-muted transition-colors hover:text-fg">
              {category.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
