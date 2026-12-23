'use client'

import { LikeButton, type LikeButtonProps } from '@/components/ui/like-button'

export default function LikeButtonDemo({ count = 0, ...props }: LikeButtonProps) {
  return <LikeButton key={JSON.stringify({ ...props, count })} {...props} count={count || 248} />
}
