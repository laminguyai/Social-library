import { useEffect, useState } from 'react'
import type { Category } from '../data/saves'
import { brandPlaceholderThumb, resolveThumb } from '../lib/thumb'

type Props = {
  thumb?: string
  category: Category
  title: string
  className?: string
  size?: 'list' | 'detail'
}

export function ThumbImage({
  thumb,
  category,
  title,
  className = '',
  size = 'list',
}: Props) {
  const fallback = brandPlaceholderThumb(category, title)
  const [src, setSrc] = useState(() => resolveThumb(thumb, category, title))

  useEffect(() => {
    setSrc(resolveThumb(thumb, category, title))
  }, [thumb, category, title])

  return (
    <img
      className={`sl-thumb sl-thumb-${size}${className ? ` ${className}` : ''}`}
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => {
        if (src !== fallback) setSrc(fallback)
      }}
    />
  )
}
