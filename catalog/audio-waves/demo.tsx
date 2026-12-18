'use client'

import { useEffect, useState } from 'react'
import { AudioWaves, type AudioWavesProps } from '@/components/ui/audio-waves'

type Props = AudioWavesProps & { bare?: boolean }

// `bare` is set when the docs lay their own page content over the background.
// Without a track the Play button runs a built-in beat; "Load a track" plays a file from your computer instead.
export default function AudioWavesDemo({ bare, ...props }: Props) {
  const [track, setTrack] = useState<string | undefined>(undefined)

  useEffect(() => {
    return () => {
      if (track) URL.revokeObjectURL(track)
    }
  }, [track])

  return (
    <AudioWaves {...props} src={track ?? props.src} className="h-full w-full">
      {!bare && (
        <p className="font-display pointer-events-none absolute inset-x-0 top-[14%] text-center text-4xl font-bold text-white uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]">Audio waves</p>
      )}
      {!bare && (
        <label className="absolute right-4 bottom-4 z-10 cursor-pointer rounded-full border border-white/40 bg-white/15 px-4 py-2 text-xs font-medium tracking-widest text-white uppercase backdrop-blur transition-colors hover:bg-white/25 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-white">
          Load a track
          <input
            type="file"
            accept="audio/*"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) setTrack(URL.createObjectURL(file))
            }}
          />
        </label>
      )}
    </AudioWaves>
  )
}
