'use client'

import { UploadZone, type UploadZoneProps } from '@/components/ui/upload-zone'

type Props = { disabled?: boolean; hint?: string }

export default function UploadZoneDemo({ disabled = false, hint = 'Images, PDFs or Word docs up to 5 MB' }: Props) {
  // Nothing is sent anywhere: the bars are filled by a timer.
  const pretend: UploadZoneProps['onFiles'] = (files, setProgress) => {
    for (const { id } of files) {
      let done = 0
      const timer = setInterval(() => {
        done = Math.min(done + 4 + Math.random() * 12, 100)
        setProgress(id, Math.round(done))
        if (done === 100) clearInterval(timer)
      }, 150)
    }
  }

  return (
    <div className="w-full max-w-sm p-6">
      <UploadZone
        accept="image/*,.pdf,.doc,.docx"
        hint={hint}
        disabled={disabled}
        maxSize={5 * 1024 * 1024}
        onFiles={pretend}
      />
    </div>
  )
}
