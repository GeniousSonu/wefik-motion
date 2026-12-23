/** What to try in a preview, said for the device in your hand. */
export const Hint = ({ mouse, touch }: { mouse: string; touch: string }) => (
  <>
    <span className="pointer-coarse:hidden">{mouse}</span>
    <span className="hidden pointer-coarse:inline">{touch}</span>
  </>
)
