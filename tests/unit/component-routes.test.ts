import { catalog } from '@/catalog/index'
import { categoryHref, componentHref } from '@/catalog/href'
import { generateStaticParams } from '@/app/backgrounds/[slug]/page'

const backgrounds = catalog.filter((item) => item.category === 'backgrounds')

test('backgrounds live under /backgrounds, everything else under /components', () => {
  for (const item of catalog) expect(componentHref(item)).toBe(`/${item.category === 'backgrounds' ? 'backgrounds' : 'components'}/${item.name}`)
  expect(categoryHref('backgrounds')).toBe('/backgrounds')
  expect(categoryHref('buttons')).toBe('/components/category/buttons')
})

test('every background has a page at its new address', () => {
  expect(generateStaticParams().map((params) => params.slug)).toEqual(backgrounds.map((item) => item.name))
})
