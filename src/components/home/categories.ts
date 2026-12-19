import { categoryLabels } from '@/catalog/categories'
import { catalog } from '@/catalog/index'

export const categories = [...new Set(catalog.map((item) => item.category))].map((id) => ({
  label: categoryLabels[id],
  href: `/components/category/${id}`,
  count: catalog.filter((item) => item.category === id).length,
}))
