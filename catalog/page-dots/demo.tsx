'use client'

import { useState } from 'react'
import { PageDots, type PageDotsProps } from '@/components/ui/page-dots'

export default function PageDotsDemo({ total = 20, window: win = 7, showPrevNext = true, ...props }: Partial<PageDotsProps>) {
  const [page, setPage] = useState(5)

  return (
    <div className="w-full flex flex-col items-center gap-6 p-4 sm:p-8">
      <PageDots
        {...props}
        total={total}
        current={page}
        window={win}
        showPrevNext={showPrevNext}
        onPageChange={setPage}
      />
      <div className="text-sm text-neutral-600 dark:text-neutral-400">
        Page {page} of {total}
      </div>
    </div>
  )
}
