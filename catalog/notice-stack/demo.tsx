'use client'

import { NoticeStack, type NoticeStackProps } from '@/components/ui/notice-stack'

const notices = [
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        <path d="M14 10.667A2 2 0 0 1 12 12.667H4L1.333 15.333V4A2 2 0 0 1 3.333 2h8.667A2 2 0 0 1 14 4z" />
      </svg>
    ),
    color: '#3b82f6',
    text: 'New comment on task #287. "Let\'s ship this by Friday."',
    time: '2 min ago',
  },
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        <path d="M13.333 8A5.333 5.333 0 1 1 2.667 8a5.333 5.333 0 0 1 10.666 0z" /><path d="M8 5.333v2.667l1.333 1.333" />
      </svg>
    ),
    color: '#10b981',
    text: 'Deployment #51 completed in 38 s. All checks passed.',
    time: '15 min ago',
  },
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        <path d="M8 1.333l1.887 3.823 4.22.615-3.054 2.975.72 4.2L8 10.733l-3.773 1.983.72-4.2L1.893 5.57l4.22-.615z" />
      </svg>
    ),
    color: '#f59e0b',
    text: 'Your API key is approaching its monthly rate limit.',
    time: '1 hr ago',
  },
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        <path d="M14.667 12H1.333L8 2.667z" /><path d="M8 6v3M8 10.333v.334" />
      </svg>
    ),
    color: '#ef4444',
    text: 'Error rate on /api/export above 2% for the last 10 minutes.',
    time: '2 hr ago',
  },
]

type NoticeItemInner = typeof notices[number]
function NoticeRow({ icon, color, text, time }: NoticeItemInner) {
  return (
    <div className="flex items-start gap-3 p-4 h-full" style={{ '--nc': color } as React.CSSProperties}>
      <div className="flex-none w-7 h-7 rounded-full flex items-center justify-center mt-0.5" style={{ background: `color-mix(in srgb, ${color} 15%, transparent)`, color }}>
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-snug">{text}</p>
        <p className="text-xs opacity-75 mt-1">{time}</p>
      </div>
    </div>
  )
}

export default function NoticeStackDemo(props: Partial<NoticeStackProps>) {
  return (
    <div className="w-full max-w-sm mx-auto p-6">
      <NoticeStack
        {...props}
        itemHeight={props.itemHeight ?? 80}
        items={notices.map((n, i) => ({ key: i, children: <NoticeRow {...n} /> }))}
      />
    </div>
  )
}
