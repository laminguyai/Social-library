export type LinkPreview = {
  title?: string
  description?: string
  image?: string
}

const PREVIEW_TIMEOUT_MS = 6500
const MAX_SNIPPET_LENGTH = 140

function cleanSnippet(raw: string): string {
  const collapsed = raw.replace(/\s+/g, ' ').trim()
  if (!collapsed) return ''
  // Trim common IG/Threads OG boilerplate prefix like "1,234 likes, 56 comments - user on ..."
  const afterQuote = collapsed.match(/:\s*[""「『](.+)/)
  const text = afterQuote ? afterQuote[1].replace(/[""」』]\s*\.?$/, '') : collapsed
  if (text.length <= MAX_SNIPPET_LENGTH) return text
  return `${text.slice(0, MAX_SNIPPET_LENGTH).trim()}…`
}

function cleanTitle(raw: string): string {
  const trimmed = raw.replace(/\s+/g, ' ').trim()
  if (!trimmed) return ''
  if (trimmed.length <= 40) return trimmed
  return `${trimmed.slice(0, 40).trim()}…`
}

/**
 * Fetch public Open Graph metadata for a social link via Microlink (CORS-enabled).
 * Returns null if the platform blocks scraping, times out, or returns nothing useful.
 */
export async function fetchLinkPreview(url: string): Promise<LinkPreview | null> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), PREVIEW_TIMEOUT_MS)

  try {
    const endpoint = `https://api.microlink.io/?url=${encodeURIComponent(url)}`
    const res = await fetch(endpoint, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return null

    const json = (await res.json()) as {
      status?: string
      data?: {
        title?: string | null
        description?: string | null
        image?: { url?: string | null } | null
      }
    }

    if (json.status !== 'success' || !json.data) return null

    const rawTitle = json.data.title ?? ''
    const rawDesc = json.data.description ?? ''
    const imageUrl = json.data.image?.url ?? undefined

    const title = cleanTitle(rawTitle)
    const description = cleanSnippet(rawDesc)

    if (!title && !description && !imageUrl) return null

    // Skip generic login-wall titles
    if (/^(Instagram|Threads|Log in|Sign in)/i.test(title) && !description) {
      return null
    }

    return {
      title: title && !/^(Instagram|Threads)$/i.test(title) ? title : undefined,
      description: description || undefined,
      image: imageUrl || undefined,
    }
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}
