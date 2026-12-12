import { useState } from 'react'
import type { Category, Save, Source } from '../data/saves'
import { todayDateString } from '../lib/dates'
import { parseSocialLink } from '../lib/parseLink'
import { brandPlaceholderThumb } from '../lib/thumb'

type Draft = {
  url: string
  source: Source
  title: string
  place: string
  category: Category
}

type Props = {
  onCreate: (save: Omit<Save, 'id'>) => void
  /** Close overlays (e.g. detail sheet) when the user starts adding */
  onInteract?: () => void
}

const DEFAULT_COORDS = { lat: 25.033, lng: 121.5654, area: '待補地區' }

function draftFromParsed(
  parsed: { url: string; source: Source; hintTitle: string },
  prev: Draft | null,
): Draft {
  const sameUrl = prev?.url === parsed.url
  return {
    url: parsed.url,
    source: parsed.source,
    title: sameUrl && prev?.title ? prev.title : parsed.hintTitle.slice(0, 40) || '新收藏',
    place: sameUrl && prev?.place ? prev.place : '待補地點',
    category: sameUrl && prev?.category ? prev.category : 'food',
  }
}

export function PasteLinkBar({ onCreate, onInteract }: Props) {
  const [urlInput, setUrlInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)

  const openDraftFromRaw = (raw: string, { showEmptyError }: { showEmptyError: boolean }) => {
    const parsed = parseSocialLink(raw)
    if ('error' in parsed) {
      if (showEmptyError || raw.trim()) {
        setError(parsed.error)
      }
      setDraft(null)
      return false
    }
    setError(null)
    onInteract?.()
    setDraft((prev) => draftFromParsed(parsed, prev))
    return true
  }

  const startDraft = () => {
    openDraftFromRaw(urlInput, { showEmptyError: true })
  }

  const submit = () => {
    if (!draft) {
      startDraft()
      return
    }

    // Re-parse the live URL field so edits after draft start are not ignored
    const parsed = parseSocialLink(urlInput)
    if ('error' in parsed) {
      setError(parsed.error)
      return
    }

    if (!draft.title.trim() || !draft.place.trim()) {
      setError('請填寫標題與地點')
      return
    }

    onCreate({
      title: draft.title.trim(),
      place: draft.place.trim(),
      category: draft.category,
      source: parsed.source,
      url: parsed.url,
      note: '從貼上連結新增（尚未抓取原文，可之後再編輯）',
      tags: ['新收藏'],
      addedAt: todayDateString(),
      thumb: brandPlaceholderThumb(draft.category, draft.title.trim()),
      ...DEFAULT_COORDS,
    })
    setUrlInput('')
    setDraft(null)
    setError(null)
  }

  return (
    <section className="sl-paste" aria-label="貼連結新增">
      <label className="sl-paste-label" htmlFor="sl-paste-url">
        貼連結新增
      </label>
      <div className="sl-paste-row">
        <input
          id="sl-paste-url"
          className="sl-paste-input"
          type="text"
          inputMode="url"
          autoComplete="url"
          placeholder="貼上 Instagram 或 Threads 連結…"
          value={urlInput}
          onChange={(e) => {
            const nextUrl = e.target.value
            setUrlInput(nextUrl)
            setError(null)
            if (!draft) return
            const parsed = parseSocialLink(nextUrl)
            if ('error' in parsed) return
            setDraft((cur) => (cur ? draftFromParsed(parsed, cur) : cur))
          }}
          onPaste={(e) => {
            const text = e.clipboardData.getData('text/plain')
            if (!text?.trim()) return
            e.preventDefault()
            const nextUrl = text.trim()
            setUrlInput(nextUrl)
            openDraftFromRaw(nextUrl, { showEmptyError: true })
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              if (draft) submit()
              else startDraft()
            }
          }}
        />
        <button type="button" className="sl-paste-btn" onClick={submit}>
          {draft ? '建立' : '新增'}
        </button>
      </div>

      {error && <p className="sl-paste-error">{error}</p>}

      {draft && (
        <div className="sl-paste-draft">
          <p className="sl-paste-source">
            來源：{draft.source === 'ig' ? 'Instagram' : 'Threads'}
          </p>
          <input
            className="sl-paste-field"
            aria-label="標題"
            placeholder="標題"
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
          <input
            className="sl-paste-field"
            aria-label="地點"
            placeholder="地點名稱"
            value={draft.place}
            onChange={(e) => setDraft({ ...draft, place: e.target.value })}
          />
          <div className="sl-paste-cats" role="group" aria-label="分類">
            <button
              type="button"
              className={`sl-filter${draft.category === 'food' ? ' is-active' : ''}`}
              onClick={() => setDraft({ ...draft, category: 'food' })}
            >
              好吃
            </button>
            <button
              type="button"
              className={`sl-filter${draft.category === 'fun' ? ' is-active' : ''}`}
              onClick={() => setDraft({ ...draft, category: 'fun' })}
            >
              好玩
            </button>
            <button
              type="button"
              className="sl-paste-cancel"
              onClick={() => {
                setDraft(null)
                setError(null)
              }}
            >
              取消
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
