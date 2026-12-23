/** The file name a JavaScript reader would use: .tsx becomes .jsx and .ts becomes .js. Kept away from to-js, which brings the TypeScript compiler with it. */
export function jsFileName(name: string) {
  return name.replace(/\.tsx$/, '.jsx').replace(/\.ts$/, '.js')
}
