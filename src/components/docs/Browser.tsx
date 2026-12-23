'use client'

import Link from 'next/link'
import { useDeferredValue, useSyncExternalStore } from 'react'
import { categoryLabels } from '@/catalog/categories'
import { categoryHref } from '@/catalog/href'
import type { Category } from '@/catalog/types'
import { searchCatalog } from '@/lib/search'
import { techNames, techText, type Tech } from '@/lib/tech-names'
import { cardGrid, ComponentCard, type CardItem } from './ComponentCard'
import { Icon } from './icons'

const PREVIEWED = 6
const changed = 'wefik:filters'
const subscribe = (listener: () => void) => {
  window.addEventListener('popstate', listener)
  window.addEventListener(changed, listener)
  return () => {
    window.removeEventListener('popstate', listener)
    window.removeEventListener(changed, listener)
  }
}

/** Filters live in the address, so a filtered list can be shared, bookmarked and returned to with the back button. */
function useFilters() {
  const search = useSyncExternalStore(subscribe, () => location.search, () => '')
  const params = new URLSearchParams(search)
  const change = (name: string, value: string) => {
    const next = new URLSearchParams(location.search)
    if (value) next.set(name, value)
    else next.delete(name)
    const query = next.toString()
    history.replaceState(history.state, '', `${location.pathname}${query ? `?${query}` : ''}${location.hash}`)
    window.dispatchEvent(new Event(changed))
  }
  return { query: params.get('q') ?? '', category: params.get('category') ?? '', tech: params.get('tech') ?? '', change }
}

const chip = 'h-8 shrink-0 rounded-full border border-border px-3 text-sm whitespace-nowrap text-muted transition-colors hover:border-muted hover:text-fg aria-pressed:border-fg aria-pressed:bg-fg aria-pressed:text-bg'

/** The whole library, with a search box and filters. Until something is chosen it shows the start of every category. */
export function Browser({ items, categories }: { items: CardItem[]; categories: Category[] }) {
  const { query, category, tech, change } = useFilters()
  // Typing stays quick while the cards catch up.
  const wanted = useDeferredValue(query)
  const filtering = Boolean(wanted || category || tech)
  const found = filtering ? searchCatalog(wanted, items).filter((item) => (!category || item.category === category) && (!tech || item.tech.includes(tech as Tech))) : items

  return (
    <div className="space-y-10">
      <div role="search" aria-label="Find a component" className="top-16 z-20 -mx-4 space-y-3 border-b border-border bg-bg/95 px-4 py-3 backdrop-blur md:sticky md:-mx-8 md:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-0 grow basis-64">
            <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              aria-label="Search the library"
              placeholder="Try “hover card”, “marquee” or “webgl”"
              value={query}
              onChange={(event) => change('q', event.target.value)}
              className="h-10 w-full rounded-lg border border-border bg-surface pr-3 pl-9 text-base placeholder:text-muted focus:border-muted md:text-sm"
            />
          </div>
          <div role="group" aria-label="Made with" className="no-scrollbar flex max-w-full gap-1.5 overflow-x-auto p-0.5">
            {techNames.map((name) => (
              <button key={name} type="button" title={techText[name]} aria-pressed={tech === name} onClick={() => change('tech', tech === name ? '' : name)} className={chip}>
                {name}
              </button>
            ))}
          </div>
        </div>
        <div role="group" aria-label="Category" className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 py-0.5 md:mx-0 md:px-0.5">
          <button type="button" aria-pressed={!category} onClick={() => change('category', '')} className={chip}>
            All
          </button>
          {categories.map((name) => (
            <button key={name} type="button" aria-pressed={category === name} onClick={() => change('category', category === name ? '' : name)} className={chip}>
              {categoryLabels[name]}
            </button>
          ))}
        </div>
      </div>

      <p role="status" className={filtering ? 'text-sm text-muted' : 'sr-only'}>
        {found.length === 1 ? '1 component' : `${found.length} components`}
        {filtering && ` of ${items.length}`}
      </p>

      {filtering ? (
        found.length ? (
          <div className={cardGrid}>
            {found.map((item) => (
              <ComponentCard key={item.name} {...item} heading="h2" />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border px-6 py-16 text-center">
            <p className="font-medium">Nothing matches that.</p>
            <p className="mt-1 text-sm text-muted">Try a plainer word, or clear the filters and browse by category.</p>
            <button
              type="button"
              onClick={() => {
                for (const name of ['q', 'category', 'tech']) change(name, '')
              }}
              className="mt-5 rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg transition-opacity hover:opacity-85"
            >
              Clear filters
            </button>
          </div>
        )
      ) : (
        categories.map((name) => {
          const all = items.filter((item) => item.category === name)
          return (
            <section key={name} aria-labelledby={`in-${name}`} className="space-y-4">
              <div className="flex items-baseline justify-between gap-4">
                <h2 id={`in-${name}`} className="font-display text-2xl font-bold uppercase">
                  <Link href={categoryHref(name)} className="transition-colors hover:text-accent">
                    {categoryLabels[name]}
                  </Link>
                </h2>
                <Link href={categoryHref(name)} aria-label={`See all ${all.length} in ${categoryLabels[name]}`} className="shrink-0 rounded-md py-1 text-sm text-muted transition-colors hover:text-fg">
                  See all {all.length} <span aria-hidden="true">→</span>
                </Link>
              </div>
              <div className={cardGrid}>
                {all.slice(0, PREVIEWED).map((item) => (
                  <ComponentCard key={item.name} {...item} />
                ))}
              </div>
            </section>
          )
        })
      )}
    </div>
  )
}
