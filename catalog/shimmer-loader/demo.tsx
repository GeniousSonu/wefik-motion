'use client'

import { ShimmerLoader, type ShimmerLoaderProps } from '@/components/ui/shimmer-loader'

export default function ShimmerLoaderDemo(props: ShimmerLoaderProps) {
  return <ShimmerLoader key={JSON.stringify(props)} {...props} />
}
