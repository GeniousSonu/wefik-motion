'use client'

import dynamic from 'next/dynamic'

const Caustics = dynamic(() => import('@/components/ui/caustics').then((file) => file.Caustics), { ssr: false })

export default function Hero() {
  return (
    <section className="relative h-96 overflow-hidden bg-sky-950 text-white">
      <Caustics className="absolute inset-0" />
      <h1 className="relative p-10 text-4xl">Swim before breakfast.</h1>
    </section>
  )
}
