import type { Source } from '../data/saves'

export type ParsedLink = {
  url: string
  source: Source
  hintTitle: string
}

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function parseSocialLink(raw: string): ParsedLink | { error: string } {
  const normalized = normalizeUrl(raw)
  if (!normalized) {
    return { error: '請貼上 IG 或 Threads 連結' }
  }

  let url: URL
  try {
    url = new URL(normalized)
  } catch {
    return { error: '連結格式不正確' }
  }

  const host = url.hostname.replace(/^www\./, '').toLowerCase()
  const path = url.pathname.replace(/\/+$/, '')

  if (
    host === 'instagram.com' ||
    host === 'instagr.am' ||
    host.endsWith('.instagram.com')
  ) {
    const slug = path.split('/').filter(Boolean).pop() ?? ''
    return {
      url: url.toString(),
      source: 'ig',
      hintTitle:
        slug && slug !== 'p' && slug !== 'reel' && slug !== 'share'
          ? safeDecode(slug)
          : 'IG 新收藏',
    }
  }

  if (host === 'threads.net' || host === 'threads.com' || host.endsWith('.threads.net')) {
    const parts = path.split('/').filter(Boolean)
    const postIdx = parts.indexOf('post')
    const slug =
      postIdx >= 0 && parts[postIdx + 1]
        ? parts[postIdx + 1]
        : (parts[parts.length - 1] ?? '')
    return {
      url: url.toString(),
      source: 'threads',
      hintTitle: slug ? safeDecode(slug) : 'Threads 新收藏',
    }
  }

  return { error: '目前只支援 Instagram 或 Threads 連結' }
}
