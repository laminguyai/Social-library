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

function clipboardUrl(data: DataTransfer): string {
  const plain = data.getData('text/plain')?.trim() ?? ''
  if (plain) return plain

  // iOS share-sheet pastes often expose only text/uri-list
  const uriList = data.getData('text/uri-list')
  if (!uriList) return ''
  const line = uriList
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l && !l.startsWith('#'))
  return line ?? ''
}

function draftFromParsed(
  parsed: { url: string; source: Source; hintTitle: string },
  prev: Draft | null,
  { keepFields }: { keepFields: boolean },
): Draft {
  if (keepFields && prev) {
    return {
      ...prev,
      url: parsed.url,
      source: parsed.source,
    }
  }
  return {
    url: parsed.url,
    source: parsed.source,
    title: parsed.hintTitle.slice(0, 40) || '新收藏',
    place: '待補地點',
    category: 'food',
  }
}

export function PasteLinkBar({ onCreate, onInteract }: Props) {
  const [urlInput, setUrlInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)

  const openDraftFromRaw = (
    raw: string,
    {
      showEmptyError,
      keepFields,
    }: { showEmptyError: boolean; keepFields: boolean },
  ) => {
    const parsed = parseSocialLink(raw)
    if ('error' in parsed) {
      if (showEmptyError || raw.trim()) {
        setError(parsed.error)
      }
      if (!keepFields) setDraft(null)
      return false
    }
    setError(null)
    onInteract?.()
    setDraft((prev) => draftFromParsed(parsed, prev, { keepFields }))
    return true
  }

  const startDraft = () => {
    openDraftFromRaw(urlInput, { showEmptyError: true, keepFields: false })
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
          onFocus={() => onInteract?.()}
          onChange={(e) => {
            const nextUrl = e.target.value
            const prevUrl = urlInput
            setUrlInput(nextUrl)

            const parsed = parseSocialLink(nextUrl)

            if (draft) {
              setError(null)
              if ('error' in parsed) return
              // Preserve title / place / category while the user tweaks the URL
              setDraft((cur) =>
                cur ? draftFromParsed(parsed, cur, { keepFields: true }) : cur,
              )
              return
            }

            const native = e.nativeEvent as InputEvent
            const inputType = native.inputType ?? ''
            const inserted = native.data ?? ''
            // Desktop paste uses insertFromPaste*; some mobile clipboards arrive
            // as insertText/insertReplacementText with the whole URL as data.
            const fromPaste =
              inputType === 'insertFromPaste' ||
              inputType === 'insertFromPasteAsQuotation' ||
              inputType === 'insertFromDrop' ||
              ((inputType === 'insertText' ||
                inputType === 'insertReplacementText') &&
                inserted.length > 12)

            if (!fromPaste) {
              setError(null)
              return
            }

            // Ignore tiny residual inserts that somehow carry a long data blob
            if (
              inserted.length <= 12 &&
              Math.abs(nextUrl.length - prevUrl.length) <= 2
            ) {
              setError(null)
              return
            }

            openDraftFromRaw(nextUrl, {
              showEmptyError: true,
              keepFields: false,
            })
          }}
          onPaste={(e) => {
            const text = clipboardUrl(e.clipboardData)
            if (!text) return
            e.preventDefault()
            setUrlInput(text)
            openDraftFromRaw(text, { showEmptyError: true, keepFields: false })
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
