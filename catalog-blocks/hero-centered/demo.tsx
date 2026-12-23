import { HeroCentered } from '@/components/hero-centered'

export default function Demo() {
  return (
    <HeroCentered
      eyebrow="Seed swap open every spring"
      heading="Saving rare seeds, one harvest at a time."
      body="Common Ground Seed Library collects, dries and catalogues heritage varieties that supermarkets have forgotten."
      onSubmit={async (_email) => {
        await new Promise<void>((resolve) => setTimeout(resolve, 800))
        return "You're on the list. See you at the next swap."
      }}
      note="Members pay what they can. No junk mail."
    />
  )
}
