export interface GithubRepo {
  url: string
  /** Ready to print; null until there are more than 10, or when GitHub does not answer. */
  stars: string | null
}

const format = (stars: number) => (stars < 1000 ? String(stars) : `${(stars / 1000).toFixed(1).replace(/\.0$/, '')}k`)

/**
 * The repository named by GITHUB_REPO ("owner/name"). The public API is free and needs no key;
 * it is asked on the server at most once an hour, never from a visitor's browser.
 */
export async function githubRepo(name = process.env.GITHUB_REPO): Promise<GithubRepo | null> {
  if (!name || !/^[\w.-]+\/[\w.-]+$/.test(name)) return null
  const url = `https://github.com/${name}`
  try {
    const response = await fetch(`https://api.github.com/repos/${name}`, {
      headers: { accept: 'application/vnd.github+json' },
      next: { revalidate: 3600 },
    })
    const count: unknown = response.ok ? (await response.json()).stargazers_count : null
    return { url, stars: typeof count === 'number' && count > 10 ? format(count) : null }
  } catch {
    return { url, stars: null }
  }
}
