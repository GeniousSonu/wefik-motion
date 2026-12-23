'use client'

import { HideHeader, type HideHeaderProps } from '@/components/ui/hide-header'

export default function HideHeaderDemo(props: Partial<HideHeaderProps>) {
  return (
    <div className="relative w-full" style={{ height: 500, overflow: 'auto' }}>
      <HideHeader
        {...props}
        className="bg-white/90 dark:bg-neutral-950/90 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800 px-6 py-3 flex items-center justify-between"
        style={{ top: 0 }}
      >
        <span className="font-bold text-sm tracking-tight">Meridian Bakery</span>
        <nav className="flex gap-5 text-sm font-medium opacity-75">
          <a href="#" className="hover:opacity-100">Menu</a>
          <a href="#" className="hover:opacity-100">Classes</a>
          <a href="#" className="hover:opacity-100">Visit</a>
        </nav>
      </HideHeader>
      <div className="p-6 pt-4 space-y-4">
        <p className="text-xs text-neutral-600 dark:text-neutral-400 font-medium uppercase tracking-widest mb-6">Scroll down to see the header hide, then back up to bring it back.</p>
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 p-5">
          <div className="text-sm font-semibold mb-1">This week at the bakery</div>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">Brown butter shortbread, cardamom rye loaves and twice-baked almond croissants. Doors open at 7:30.</p>
        </div>
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className="h-14 rounded-xl bg-neutral-100 dark:bg-neutral-800/50" />
        ))}
      </div>
    </div>
  )
}
