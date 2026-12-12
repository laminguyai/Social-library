import { SAVES, type Save } from '../data/saves'

const STORAGE_KEY = 'social-library:saves:v1'

function isValidSave(item: unknown): item is Save {
  if (!item || typeof item !== 'object') return false
  const s = item as Record<string, unknown>
  return (
    typeof s.id === 'string' &&
    typeof s.title === 'string' &&
    typeof s.place === 'string' &&
    (s.category === 'food' || s.category === 'fun') &&
    (s.source === 'ig' || s.source === 'threads') &&
    typeof s.url === 'string' &&
    typeof s.note === 'string' &&
    typeof s.lat === 'number' &&
    typeof s.lng === 'number' &&
    typeof s.area === 'string' &&
    typeof s.addedAt === 'string'
  )
}

export function loadSaves(): Save[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return SAVES
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return SAVES
    const valid = parsed.filter(isValidSave)
    return valid
  } catch {
    return SAVES
  }
}

export function persistSaves(saves: Save[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saves))
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}
