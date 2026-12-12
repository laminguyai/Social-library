type ThumbCategory = 'food' | 'fun'

/** Brand-colored SVG placeholder when no photo / OG image yet */
export function brandPlaceholderThumb(
  category: ThumbCategory,
  label = 'SL',
): string {
  const accent = category === 'food' ? '#FF5C8D' : '#85A3B2'
  const safe = escapeXml(label.slice(0, 2).toUpperCase() || 'SL')
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#E9D8C8"/>
      <stop offset="55%" stop-color="${accent}"/>
      <stop offset="100%" stop-color="#142030"/>
    </linearGradient>
  </defs>
  <rect width="160" height="160" fill="url(#g)"/>
  <circle cx="118" cy="42" r="28" fill="#732553" opacity="0.35"/>
  <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle"
    font-family="Syne, Noto Sans TC, sans-serif" font-size="28" font-weight="700"
    fill="#E9D8C8">${safe}</text>
</svg>`.trim()
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

/** Deterministic mock photo URL for seeded demo records */
export function mockPhotoThumb(id: string): string {
  return `https://picsum.photos/seed/social-library-${id}/240/240`
}

export function resolveThumb(
  thumb: string | undefined,
  category: ThumbCategory,
  title: string,
): string {
  if (thumb) return thumb
  return brandPlaceholderThumb(category, title)
}

function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
