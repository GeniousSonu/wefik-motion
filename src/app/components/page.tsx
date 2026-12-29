import { catalog } from '@/catalog/index'
import { Browser } from '@/components/docs/Browser'
import { ListData } from '@/components/docs/ListData'
import { listing, PageIntro } from '@/components/docs/PageIntro'
import { cardOf } from '@/lib/cards'
import { categories } from '@/lib/pages'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Animated React components',
  description: `Search ${catalog.length} animated React components: buttons, text effects, backgrounds, scroll animations, 3D and more. Preview each one live and copy the code.`,
  path: '/components',
})

export default function ComponentsPage() {
  const cards = catalog.map(cardOf)
  return (
    <main className={listing}>
      <ListData name="Animated React components" trail={[['Components', '/components']]} items={cards} />
      <PageIntro title="Animated React components">Everything here is live. Find something, change it until it fits, then copy the code or install it with one command.</PageIntro>
      <Browser items={cards} categories={categories} />
    </main>
  )
}
