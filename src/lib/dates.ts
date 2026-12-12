/** Today's date as YYYY-MM-DD in the local calendar */
export function todayDateString(now = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Display e.g. 2026/12/12 from YYYY-MM-DD */
export function formatAddedDate(isoDate: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim())
  if (!m) return isoDate
  return `${m[1]}/${m[2]}/${m[3]}`
}
