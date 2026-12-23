'use client'

import { ResizableSplit, type ResizableSplitProps } from '@/components/ui/resizable-split'

const lines = [
  'export async function getUser(id: string) {',
  '  const cached = await cache.get(`user:${id}`)',
  '  if (cached) return cached',
  '',
  '  const user = await db.users.findUnique({',
  '    where: { id },',
  '    select: {',
  '      id: true,',
  '      name: true,',
  '      email: true,',
  '      role: true,',
  '    },',
  '  })',
  '',
  '  if (!user) throw new NotFoundError(`User ${id}`)',
  '  await cache.set(`user:${id}`, user, 300)',
  '  return user',
  '}',
]

export default function ResizableSplitDemo(props: Partial<ResizableSplitProps>) {
  const first = (
    <div tabIndex={0} role="region" aria-label="Code" className="h-full overflow-auto bg-neutral-950 text-green-400 font-mono text-sm p-4 leading-6">
      {lines.map((line, i) => (
        <div key={i}>
          <span className="select-none text-green-400/70 mr-4">{String(i + 1).padStart(2, ' ')}</span>
          {line}
        </div>
      ))}
    </div>
  )

  const second = (
    <div tabIndex={0} role="region" aria-label="Output" className="h-full overflow-auto bg-neutral-900 text-neutral-200 p-5 text-sm leading-7 font-mono">
      <div className="text-xs font-sans font-semibold tracking-widest uppercase opacity-75 mb-4">Output</div>
      <div className="text-blue-400">{'{'}</div>
      <div className="ml-4">{'"id": '}<span className="text-green-400">{'"usr_01hx..."'}</span>,</div>
      <div className="ml-4">{'"name": '}<span className="text-green-400">{'"Mara Okafor"'}</span>,</div>
      <div className="ml-4">{'"email": '}<span className="text-green-400">{'"mara@example.com"'}</span>,</div>
      <div className="ml-4">{'"role": '}<span className="text-green-400">{'"designer"'}</span></div>
      <div className="text-blue-400">{'}'}</div>
    </div>
  )

  return (
    <div className="mx-auto w-full max-w-3xl min-w-0 p-4 sm:p-6">
      <ResizableSplit
        {...props}
        style={{ height: 320, borderRadius: 16, overflow: 'hidden' }}
        first={first}
        second={second}
      />
    </div>
  )
}
