import { mockPhotoThumb } from '../lib/thumb'

export type Category = 'food' | 'fun'
export type Source = 'ig' | 'threads'

export type Save = {
  id: string
  title: string
  place: string
  category: Category
  source: Source
  /** Mock saved post / profile link */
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

type SaveSeed = Omit<Save, 'thumb'> & { thumb?: string }

/**
 * Demo saves: two real IG share links (OG fetched 2026-12-12) + HK/TW mocks.
 * Real thumbs cached under /public/thumbs/ so CDN expiry does not blank the list.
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
    thumb: '/thumbs/ig-real-1.jpg',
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
    thumb: '/thumbs/ig-real-2.jpg',
  },
  {
    id: '1',
    title: '深夜牛肉麵',
    place: '六安牛肉麵',
    category: 'food',
    source: 'ig',
    url: 'https://www.instagram.com/p/mock-beef-noodle/',
    note: '湯頭濃、宵夜排隊王。收藏了朋友限動，下次一定要去。',
    tags: ['宵夜', '台式'],
    lat: 25.0421,
    lng: 121.5285,
    area: '台北 · 中正',
    addedAt: '2026-12-10',
  },
  {
    id: '2',
    title: '河岸日落散步',
    place: '大稻埕碼頭',
    category: 'fun',
    source: 'threads',
    url: 'https://www.threads.net/@mock/post/riverside-sunset',
    note: '金色河面＋腳踏車道，適合慢慢走。Threads 上有人說夕陽超美。',
    tags: ['散步', '夕陽'],
    lat: 25.0568,
    lng: 121.5082,
    area: '台北 · 大同',
    addedAt: '2026-12-08',
  },
  {
    id: '3',
    title: '蛋黃酥必吃',
    place: '陳允寶泉',
    category: 'food',
    source: 'ig',
    url: 'https://www.instagram.com/p/mock-pastry/',
    note: '中秋前就開始搶。IG 精選把包裝拍得很誘人。',
    tags: ['甜點', '伴手禮'],
    lat: 24.1477,
    lng: 120.6736,
    area: '台中 · 中區',
    addedAt: '2026-11-28',
  },
  {
    id: '4',
    title: '山城咖啡漫遊',
    place: '九份老街',
    category: 'fun',
    source: 'ig',
    url: 'https://www.instagram.com/p/mock-jiufen/',
    note: '霧氣裡的階梯與小店，想再去一次慢慢拍。',
    tags: ['旅遊', '山城'],
    lat: 25.1096,
    lng: 121.8452,
    area: '新北 · 瑞芳',
    addedAt: '2026-11-20',
  },
  {
    id: '5',
    title: '港式茶餐廳經典',
    place: '蘭芳園',
    category: 'food',
    source: 'threads',
    url: 'https://www.threads.net/@mock/post/lan-fong-yuen',
    note: '絲襪奶茶真的不一樣。Threads 熱議「必點豬扒包」。',
    tags: ['港式', '茶餐廳'],
    lat: 22.2819,
    lng: 114.1556,
    area: '香港 · 中環',
    addedAt: '2026-11-15',
  },
  {
    id: '6',
    title: '維港夜景漫步',
    place: '尖沙咀海濱',
    category: 'fun',
    source: 'ig',
    url: 'https://www.instagram.com/p/mock-harbour/',
    note: '對岸燈光一排排，風很大很舒服。存了夜景影片當靈感。',
    tags: ['夜景', '散步'],
    lat: 22.294,
    lng: 114.1722,
    area: '香港 · 九龍',
    addedAt: '2026-11-09',
  },
  {
    id: '7',
    title: '巷弄小籠包',
    place: '鼎泰豐（信義）',
    category: 'food',
    source: 'ig',
    url: 'https://www.instagram.com/p/mock-xiaolongbao/',
    note: '觀光客多但汁還是很夠。IG 故事提醒要提早取號。',
    tags: ['小籠包', '排隊'],
    lat: 25.0395,
    lng: 121.567,
    area: '台北 · 信義',
    addedAt: '2026-10-30',
  },
  {
    id: '8',
    title: '美術館半日遊',
    place: '台北市立美術館',
    category: 'fun',
    source: 'threads',
    url: 'https://www.threads.net/@mock/post/tfam-day',
    note: '特展值得專程去。Threads 有人整理了觀展路線。',
    tags: ['展覽', '週末'],
    lat: 25.0726,
    lng: 121.5247,
    area: '台北 · 中山',
    addedAt: '2026-10-22',
  },
  {
    id: '9',
    title: '燒肉收工犒賞',
    place: '燒肉中山',
    category: 'food',
    source: 'ig',
    url: 'https://www.instagram.com/p/mock-yakiniku/',
    note: '油脂香很犯規。收藏菜單圖，下次帶朋友去。',
    tags: ['燒肉', '聚餐'],
    lat: 25.0528,
    lng: 121.5228,
    area: '台北 · 中山',
    addedAt: '2026-10-14',
  },
  {
    id: '10',
    title: '離島日光浴',
    place: '長洲東堤',
    category: 'fun',
    source: 'threads',
    url: 'https://www.threads.net/@mock/post/cheung-chau',
    note: '腳踏車＋海邊，節奏很慢。想週末偷溜一天。',
    tags: ['離島', '放空'],
    lat: 22.2085,
    lng: 114.0294,
    area: '香港 · 長洲',
    addedAt: '2026-10-05',
  },
  {
    id: '11',
    title: '夜市蚵仔煎',
    place: '寧夏夜市',
    category: 'food',
    source: 'ig',
    url: 'https://www.instagram.com/p/mock-night-market/',
    note: '外酥內嫩，旁邊再來一杯木瓜牛奶。經典不能少。',
    tags: ['夜市', '小吃'],
    lat: 25.0562,
    lng: 121.5155,
    area: '台北 · 大同',
    addedAt: '2026-09-28',
  },
  {
    id: '12',
    title: '書店角落發呆',
    place: '誠品生活松菸',
    category: 'fun',
    source: 'threads',
    url: 'https://www.threads.net/@mock/post/eslite-songyan',
    note: '建築本身就值得逛。Threads 推「雨天室內行程」。',
    tags: ['書店', '室內'],
    lat: 25.0437,
    lng: 121.5608,
    area: '台北 · 信義',
    addedAt: '2026-09-18',
  },
]

export const SAVES: Save[] = SEEDS.map((s) => ({
  ...s,
  thumb: s.thumb ?? mockPhotoThumb(s.id),
}))
