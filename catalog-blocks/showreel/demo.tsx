import { Showreel } from '@/components/showreel'

const art = (name: string) => `/images/3d-renders/${name}.webp`

export default function Demo() {
  return (
    <Showreel
      media={['copper-ribbons', 'neon-cubes', 'pyramids', 'black-waves', 'ember-shards', 'lattice-panels'].map(art)}
      services={[
        { title: 'Films', text: 'Brand films and short spots, written, shot and cut by one small team.', note: 'Six weeks from first call to final cut', image: art('navy-blades') },
        { title: 'Campaigns', text: 'One idea carried across screens, streets and feeds, with every size made properly.', note: 'Planned with your launch date', image: art('grey-folds') },
        { title: 'Identity', text: 'Names, marks and a voice your team can use without asking us first.', note: 'Handed over with a short, plain guide', image: art('sand-dunes') },
      ]}
    />
  )
}
