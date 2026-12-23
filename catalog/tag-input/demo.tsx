'use client'

import { useState } from 'react'
import { TagInput } from '@/components/ui/tag-input'

export default function TagInputDemo() {
  const [skills, setSkills] = useState(['TypeScript', 'React'])

  return (
    <div className="w-full max-w-sm p-6 space-y-2">
      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-200">
        Skills
      </label>
      <TagInput
        value={skills}
        onChange={setSkills}
        placeholder="Add a skill…"
        max={8}
      />
      <p className="text-xs text-neutral-600 dark:text-neutral-400">
        Type a skill and press Enter or comma to add · Backspace to remove
      </p>
      {skills.length > 0 && (
        <p className="text-xs text-neutral-600 dark:text-neutral-400">{skills.length} skill{skills.length !== 1 ? 's' : ''} selected</p>
      )}
    </div>
  )
}
