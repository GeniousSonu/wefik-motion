'use client'

import { ShareButton, type ShareButtonProps } from '@/components/ui/share-button'

const offers: Record<string, ShareButtonProps['targets']> = { all: undefined, 'email and message': ['email', 'message'], 'copy only': [] }

export default function ShareButtonDemo({ offer = 'all', ...props }: ShareButtonProps & { offer?: string }) {
  return (
    <div className="pt-12">
      <ShareButton {...props} targets={offers[offer]} />
    </div>
  )
}
