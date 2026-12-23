import { HeroSplit } from '@/components/hero-split'

export default function Demo() {
  return (
    <HeroSplit
      eyebrow="Cargo under sail"
      lines={['The Atlantic,', 'by the pallet.']}
      body="Firth and Forth carries coffee, wine and rum between nine ports on wind alone. Slower than a container ship, and a good deal quieter."
      primary={{ label: 'Book space', href: '#' }}
      secondary={{ label: 'See sailings', href: '#' }}
      brand="Firth & Forth"
    />
  )
}
