'use client'

import { ImageDissolve, type ImageDissolveProps } from '@/components/ui/image-dissolve'

export default function ImageDissolveDemo(props: Pick<ImageDissolveProps, 'progress' | 'grain'>) {
  return <ImageDissolve {...props} from="/demo/1.svg" to="/demo/2.svg" alt="A cyan mountain on violet" className="w-full max-w-md rounded-2xl" />
}
