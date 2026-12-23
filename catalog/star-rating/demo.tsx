'use client'

import { useState } from 'react'
import { StarRating, type StarRatingProps } from '@/components/ui/star-rating'

type Props = Pick<StarRatingProps, 'count' | 'halves' | 'size' | 'readOnly'>

export default function StarRatingDemo({ count = 5, halves = false, size = 'md', readOnly = false }: Props) {
  const [rating, setRating] = useState(0)

  const labels = ['Terrible', 'Poor', 'Fair', 'Good', 'Excellent']
  const label = rating > 0 ? (halves ? (labels[Math.ceil(rating) - 1] ?? '') : labels[rating - 1] ?? '') : 'Pick a rating'

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-8 p-8">
      <div className="flex flex-col items-center gap-3">
        <StarRating
          count={count}
          halves={halves}
          size={size}
          readOnly={readOnly}
          value={readOnly ? 3.5 : rating}
          onChange={setRating}
          label="Overall rating"
        />
        {!readOnly && (
          <p className="text-sm text-neutral-600 dark:text-neutral-400">{label}</p>
        )}
      </div>

      <div className="border-t border-neutral-100 dark:border-neutral-800 w-full" />

      <div className="flex flex-col gap-3 w-full">
        <p className="text-xs font-medium uppercase tracking-widest text-neutral-600 dark:text-neutral-400">
          Reviews
        </p>
        {[
          { label: 'Ease of use', score: 4.5 },
          { label: 'Performance', score: 3 },
          { label: 'Documentation', score: 4 },
        ].map(({ label: l, score }) => (
          <div key={l} className="flex items-center justify-between gap-4">
            <span className="text-sm text-neutral-600 dark:text-neutral-400 w-28">{l}</span>
            <StarRating size="sm" value={score} readOnly label={l} halves />
          </div>
        ))}
      </div>
    </div>
  )
}
