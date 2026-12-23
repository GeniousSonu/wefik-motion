'use client'

import { Hint } from '../hint'
import { useState } from 'react'
import { SwipeRow } from '@/components/ui/swipe-row'

const EMAILS = [
  { id: 1, from: 'Yuki Tanaka', subject: 'Q4 planning session', time: '09:14', read: false },
  { id: 2, from: 'Lena Brandt', subject: 'Design system review', time: 'Yesterday', read: true },
  { id: 3, from: 'Omar Farouk', subject: 'Server costs: action needed', time: 'Mon', read: true },
  { id: 4, from: 'Priya Sharma', subject: 'Welcome to the team!', time: 'Last week', read: true },
]

export default function SwipeRowDemo() {
  const [emails, setEmails] = useState(EMAILS)
  const remove = (id: number) => setEmails((prev) => prev.filter((e) => e.id !== id))
  const archive = (id: number) => setEmails((prev) => prev.filter((e) => e.id !== id))

  return (
    <div className="w-full max-w-sm p-4">
      <p className="mb-3 text-xs font-medium uppercase tracking-widest text-neutral-600 dark:text-neutral-400">
        <Hint mouse="Use the buttons, or drag a row" touch="Swipe a row to the left" />
      </p>
      <div className="flex flex-col gap-2">
        {emails.length === 0 && (
          <p className="py-8 text-center text-sm text-neutral-600 dark:text-neutral-400">All caught up</p>
        )}
        {emails.map((email) => (
          <SwipeRow
            key={email.id}
            actions={[
              { label: 'Archive', background: '#374151', color: '#fff', onClick: () => archive(email.id) },
              { label: 'Delete', background: '#ef4444', color: '#fff', onClick: () => remove(email.id) },
            ]}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {!email.read && <span className="inline-block h-2 w-2 flex-none rounded-full bg-blue-500"><span className="sr-only">Unread</span></span>}
                <p className="truncate text-sm font-semibold text-neutral-900 dark:text-neutral-100">{email.from}</p>
              </div>
              <p className="truncate text-sm text-neutral-600 dark:text-neutral-400">{email.subject}</p>
            </div>
            <span className="ml-auto flex-none text-xs text-neutral-600 dark:text-neutral-400">{email.time}</span>
          </SwipeRow>
        ))}
      </div>
    </div>
  )
}
