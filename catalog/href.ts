/** Where a component's page lives: backgrounds have their own section, everything else is under /components. */
export const componentHref = ({ name, category }: { name: string; category?: string }) => (category === 'backgrounds' ? `/backgrounds/${name}` : `/components/${name}`)

/** These sections have a page of their own, outside /components/category. */
export const categoryHref = (category: string) => (category === 'backgrounds' || category === 'blocks' || category === 'landing-pages' ? `/${category}` : `/components/category/${category}`)
