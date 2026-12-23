'use client'

import { LogoMarquee, type LogoMarqueeProps } from '@/components/ui/logo-marquee'

const Logo = ({ name, weight = '800' }: { name: string; weight?: string }) => (
  <span className="font-black tracking-tight text-lg select-none" style={{ fontWeight: weight }}>
    {name}
  </span>
)

const logos = [
  { name: <Logo name="Vanta" /> },
  { name: <Logo name="Prism" /> },
  { name: <Logo name="Meridian" weight="400" /> },
  { name: <Logo name="Luma" /> },
  { name: <Logo name="Stackr" /> },
  { name: <Logo name="Verve" weight="300" /> },
  { name: <Logo name="Nodus" /> },
  { name: <Logo name="Phlox" weight="600" /> },
  { name: <Logo name="Cobalt" weight="300" /> },
  { name: <Logo name="Helio" /> },
  { name: <Logo name="Dusk" weight="800" /> },
  { name: <Logo name="Wavr" weight="400" /> },
]

export default function LogoMarqueeDemo(props: Partial<LogoMarqueeProps>) {
  return (
    <div className="w-full py-8">
      <LogoMarquee
        {...props}
        items={logos}
      />
    </div>
  )
}
