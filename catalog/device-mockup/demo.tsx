'use client'

import { DeviceMockup, type DeviceMockupProps } from '@/components/ui/device-mockup'

export default function DeviceMockupDemo(props: DeviceMockupProps) {
  const phone = props.device === 'phone'
  return (
    <DeviceMockup key={JSON.stringify(props)} {...props} className={phone ? 'max-w-[min(13rem,34cqi)]' : 'max-w-xl'}>
      <div className="@container relative size-full bg-cover bg-center text-white" style={{ backgroundImage: 'url(/images/mountains/lake-range.webp)' }}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute inset-x-[6cqi] bottom-[6cqi]">
          <p className="text-[max(0.7rem,3cqi)] opacity-90">Tomorrow, 06:10</p>
          <p className="text-[max(1rem,7cqi)] leading-tight font-medium tracking-tight">First boat over the lake</p>
        </div>
      </div>
    </DeviceMockup>
  )
}
