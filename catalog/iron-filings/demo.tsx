'use client'

import { IronFilings, type IronFilingsProps } from '@/components/ui/iron-filings'

type Props = IronFilingsProps & { bare?: boolean }

// `bare` is set when the docs lay their own page content over the background.
export default function IronFilingsDemo({ bare, ...props }: Props) {
  const pale = props.background === '#f5f5f4'
  return (
    <IronFilings {...props} className="grid h-full w-full place-items-center">
      {!bare && (
        <p className={`font-display pointer-events-none text-4xl font-bold uppercase ${pale ? 'text-neutral-900' : 'text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]'}`}>Iron filings</p>
      )}
    </IronFilings>
  )
}
