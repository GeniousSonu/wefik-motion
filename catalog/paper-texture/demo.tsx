import { PaperTexture, type PaperTextureProps } from '@/components/ui/paper-texture'

export default function PaperTextureDemo(props: PaperTextureProps) {
  return (
    <PaperTexture {...props} className="grid h-full min-h-80 w-full place-items-center p-6 text-stone-900">
      <div className="pointer-events-none text-center select-none">
        <h2 className="text-4xl leading-tight font-bold text-balance sm:text-5xl">Letters, set by hand</h2>
        <p className="mt-3 opacity-75">Printed in Ghent since 1931.</p>
      </div>
    </PaperTexture>
  )
}
