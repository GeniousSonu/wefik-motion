import { categoryHref } from '@/catalog/href'
import { categoryLabels } from '@/catalog/categories'
import { catalog } from '@/catalog/index'
import { categories as kinds } from '@/lib/pages'

export const categories = kinds.map((id) => ({
  label: categoryLabels[id],
  href: categoryHref(id),
  count: catalog.filter((item) => item.category === id).length,
}))
