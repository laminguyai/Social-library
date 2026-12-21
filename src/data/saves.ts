import { mockPhotoThumb } from '../lib/thumb'

export type Category = 'food' | 'fun'
export type Source = 'ig' | 'threads'

export type Save = {
  id: string
  title: string
  place: string
  category: Category
  source: Source
  /** Saved post / profile link */
  url: string
  note: string
  tags?: string[]
  lat: number
  lng: number
  area: string
  /** Date the link was added, YYYY-MM-DD */
  addedAt: string
  /** Optional preview image; omit → brand placeholder */
  thumb?: string
}

export type DetailEditPatch = Pick<
  Save,
  'title' | 'place' | 'area' | 'category' | 'note'
> & {
  tags: string[]
}

type SaveSeed = Omit<Save, 'thumb'> & { thumb?: string }

/**
 * Seeded bookmarks: only L_ai's real Instagram share links
 * (OG thumbs cached under /public/thumbs/, fetched 2026-12-12).
 */
const SEEDS: SaveSeed[] = [
  {
    id: 'ig-real-1',
    title: '首爾烤豬肉第一名',
    place: '首爾烤肉店（阿德 @st66_kr 推薦）',
    category: 'food',
    source: 'ig',
    url: 'https://www.instagram.com/share/BAZTgLVrJc',
    note: '目前首爾烤豬肉第一名。肉汁厚實；大醬湯濃、辣拌麵海苔夠味。最後烤豬皮也清空。來源：@st66_kr Reel。',
    tags: ['烤肉', '首爾'],
    lat: 37.5665,
    lng: 126.978,
    area: '首爾',
    addedAt: '2026-12-12',
    thumb: `${import.meta.env.BASE_URL}thumbs/ig-real-1.jpg`,
  },
  {
    id: 'ig-real-2',
    title: '聖水洞麻糬可頌',
    place: 'WHAT A BREAD 聖水店',
    category: 'food',
    source: 'ig',
    url: 'https://www.instagram.com/share/BAcXBLG4Wo',
    note: '聖水洞超人氣可頌麻糬：酥脆外皮＋牽絲麻糬，巧克力口味推。鹹口味有辣味起司炸雞貝果。來源：@stella4134_ Reel。',
    tags: ['甜點', '聖水洞', '可頌'],
    lat: 37.5446,
    lng: 127.0557,
    area: '首爾 · 聖水洞',
    addedAt: '2026-12-12',
    thumb: `${import.meta.env.BASE_URL}thumbs/ig-real-2.jpg`,
  },
]

export const SAVES: Save[] = SEEDS.map((s) => ({
  ...s,
  thumb: s.thumb ?? mockPhotoThumb(s.id),
}))
