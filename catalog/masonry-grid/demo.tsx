'use client'

import { MasonryGrid, type MasonryGridProps } from '@/components/ui/masonry-grid'

const cards = [
  { tags: ['Bread'], title: 'Walnut and rye loaf', text: 'Dense, dark and good for a week. Prove it overnight in the fridge and bake it from cold.', accent: true },
  { tags: ['Sweet'], title: 'Brown butter shortbread', text: 'Four ingredients.', accent: false },
  { tags: ['Supper', 'Quick'], title: 'Leeks on toast', text: 'Cook the leeks slowly in butter until they give up, then add mustard and a little cream.', accent: false },
  { tags: ['Quick'], title: 'Cucumber salad', text: 'Salt, rice vinegar, sesame. Ten minutes, most of it waiting.', accent: false },
  { tags: ['Supper'], title: 'White beans with sage', text: 'Soak them the night before. Simmer with a whole head of garlic, and do not salt the water until the last half hour.', accent: false },
  { tags: ['Sweet', 'Quick'], title: 'Baked plums', text: 'Cut side up, brown sugar, one star anise.', accent: true },
  { tags: ['Bread', 'Quick'], title: 'Flatbreads', text: 'Yoghurt and flour in equal weights, rolled thin and cooked in a dry pan.', accent: false },
  { tags: ['Supper'], title: 'Mussels in cider', text: 'Have the bread cut before the pan goes on. They take four minutes.', accent: true },
  { tags: ['Sweet'], title: 'Cardamom rice pudding', text: 'Stir it for longer than seems reasonable. Serve it warm, with cold jam.', accent: false },
]

export default function MasonryGridDemo({ columns = 3, gap = 16, ...props }: Partial<MasonryGridProps>) {
  return (
    <div className="w-full max-w-3xl mx-auto p-6">
      <MasonryGrid
        {...props}
        columns={columns}
        gap={gap}
        items={cards.map(({ tags, title, text, accent }) => ({
          id: title,
          tags,
          children: (
            <article className={`rounded-2xl p-5 ${accent ? 'bg-amber-100 text-amber-950 dark:bg-amber-950/60 dark:text-amber-100' : 'bg-neutral-100 text-neutral-800 dark:bg-neutral-800/60 dark:text-neutral-200'}`}>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed opacity-80">{text}</p>
            </article>
          ),
        }))}
      />
    </div>
  )
}
