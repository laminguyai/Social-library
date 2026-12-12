export type LinkPreview = {
  title?: string
  description?: string
  image?: string
  place?: string
  area?: string
}

const KNOWN_AREAS = [
  '聖水洞', '弘大', '明洞', '江南', '漢南洞', '益善洞', '延南洞', '汝矣島', '首爾', '釜山', '濟州',
  '信義區', '大安區', '中山區', '大同區', '萬華區', '士林', '北投', '西門町', '台北', '臺北', '新北', '桃園', '新竹', '台中', '臺中', '台南', '臺南', '高雄', '花蓮', '宜蘭', '屏東',
  '澀谷', '新宿', '表參道', '原宿', '銀座', '浅草', '淺草', '秋葉原', '六本木', '下北澤', '東京', '大阪', '京都', '神戶', '奈良', '名古屋', '福岡', '沖繩', '札幌', '北海道',
  '中環', '上環', '尖沙咀', '銅鑼灣', '旺角', '油麻地', '佐敦', '灣仔', '深水埗', '香港', '澳門',
  '曼谷', '清邁', '新加坡', '吉隆坡', '首爾特別市', '東京都',
]

function extractArea(text: string): string | undefined {
  const hits: string[] = []
  for (const area of KNOWN_AREAS) {
    if (text.includes(area) && !hits.includes(area)) {
      hits.push(area)
    }
    if (hits.length >= 2) break
  }
  return hits.length > 0 ? hits.join(' · ') : undefined
}

function extractPlace(text: string): string | undefined {
  const pinMatch = text.match(/(?:📍|🏠|🗺️?|地址[：:]|地點[：:]|店名[：:])\s*([^\n\r|｜•#]{2,36})/)
  if (!pinMatch) return undefined
  const value = pinMatch[1].replace(/\s+/g, ' ').trim()
  return value || undefined
}

/**
 * Geocode a place/area string via OpenStreetMap Nominatim (free, no API key).
 */
export async function geocodePlace(
  place: string,
  area: string,
): Promise<{ lat: number; lng: number } | null> {
  const cleanPlace = place === '待補地點' ? '' : place.trim()
  const cleanArea = area === '待補地區' ? '' : area.replace(/·/g, ' ').trim()
  const query = [cleanPlace, cleanArea].filter(Boolean).join(' ')
  if (!query) return null

  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 5000)

  try {
    const endpoint = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`
    const res = await fetch(endpoint, { signal: controller.signal })
    if (!res.ok) return null
    const data = (await res.json()) as Array<{ lat?: string; lon?: string }>
    const first = data[0]
    if (!first?.lat || !first?.lon) return null
    const lat = Number(first.lat)
    const lng = Number(first.lon)
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
    return { lat, lng }
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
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

    const combined = `${rawTitle}\n${rawDesc}`
    const area = extractArea(combined)
    const place = extractPlace(combined)

    return {
      title: title && !/^(Instagram|Threads)$/i.test(title) ? title : undefined,
      description: description || undefined,
      image: imageUrl || undefined,
      place,
      area,
    }
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}
