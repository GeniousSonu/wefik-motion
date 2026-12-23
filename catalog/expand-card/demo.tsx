'use client'

import { ExpandCard, type ExpandCardProps } from '@/components/ui/expand-card'

const recipes = [
  {
    title: 'Brown butter shortbread',
    summary: '24 biscuits, 45 min total.',
    body: 'Melt 125 g unsalted butter in a small pan over medium heat, stirring until the milk solids turn golden and smell nutty, about 6 min. Cool to room temperature. Beat with 60 g icing sugar until pale, then work in 185 g plain flour and a pinch of salt. Roll to 5 mm, cut, bake at 160 C fan for 14-16 min until just firm at the edges.',
  },
  {
    title: 'Cardamom rice pudding',
    summary: 'Serves 4, stovetop, 30 min.',
    body: 'Rinse 150 g pudding rice and add to a wide pan with 600 ml whole milk, 200 ml double cream, 3 tbsp caster sugar and 4 lightly crushed cardamom pods. Simmer on a low heat, stirring often, for 25-30 min until thick and creamy. Finish with a pinch of ground cardamom and a drizzle of honey.',
  },
  {
    title: 'Walnut and rye loaf',
    summary: 'One 900 g tin, overnight prove.',
    body: 'Mix 350 g strong white flour, 150 g rye flour, 7 g instant yeast, 10 g salt and 320 ml warm water into a rough dough. Add 100 g roughly chopped walnuts and knead for 10 min. First prove 1 hr. Shape, place in a greased tin, cover and refrigerate overnight. Bake from cold at 220 C for 35 min.',
  },
]

const icon = (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 15V5a1 1 0 011-1h10a1 1 0 011 1v10M4 15h12M9 8h2M9 11h4" />
  </svg>
)

type Props = Partial<ExpandCardProps> & { defaultOpen?: boolean }

export default function ExpandCardDemo({ defaultOpen = false, ...props }: Props) {
  return (
    <div className="w-full max-w-xl mx-auto space-y-3 p-6">
      {recipes.map((r, i) => (
        <ExpandCard
          key={r.title}
          {...props}
          icon={icon}
          title={r.title}
          summary={r.summary}
          defaultOpen={i === 0 ? defaultOpen : false}
        >
          <p className="text-sm leading-relaxed opacity-70">{r.body}</p>
        </ExpandCard>
      ))}
    </div>
  )
}
