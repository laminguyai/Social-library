export type FilterId = 'all' | 'food' | 'fun' | 'ig' | 'threads'

export const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'food', label: '好吃' },
  { id: 'fun', label: '好玩' },
  { id: 'ig', label: 'IG' },
  { id: 'threads', label: 'Threads' },
]
