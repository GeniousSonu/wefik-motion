'use client'

import { TicketCard, type TicketCardProps } from '@/components/ui/ticket-card'

export default function TicketCardDemo(props: Partial<TicketCardProps>) {
  return (
    <div className="w-full max-w-lg mx-auto p-6 flex flex-col items-center gap-6">
      <TicketCard
        eventName={props.eventName ?? 'Esterhazy Quartet'}
        venue={props.venue ?? 'Wigmore Hall, London'}
        date={props.date ?? '14 March 2026'}
        time={props.time ?? '19:30'}
        seat={props.seat ?? 'F22'}
        gate={props.gate ?? 'Main'}
        code={props.code ?? 'F22'}
        accentColor={props.accentColor ?? '#1a1a1a'}
      />
      <TicketCard
        eventName="Still Life: Dutch Masters"
        venue="National Gallery, Room 24"
        date="8 May 2026"
        time="11:00"
        seat="Open"
        gate="East"
        code="OPN"
        accentColor="#2c3e2d"
      />
    </div>
  )
}
