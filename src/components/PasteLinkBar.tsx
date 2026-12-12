import { useEffect, useRef, useState } from 'react'
import type { Category, Save, Source } from '../data/saves'
import { todayDateString } from '../lib/dates'
import { fetchLinkPreview, geocodePlace } from '../lib/fetchPreview'
import { parseSocialLink } from '../lib/parseLink'
import { brandPlaceholderThumb } from '../lib/thumb'

type Draft = {
  url: string
  source: Source
  title: string
  place: string
  area: string
  category: Category
  note: string
  thumb?: string
}

type Props = {
  onCreate: (save: Omit<Save, 'id'>) => void
  /** Close overlays (e.g. detail sheet) when the user starts adding */
  onInteract?: () => void
}

const DEFAULT_COORDS = { lat: 25.033, lng: 121.5654, area: '待補地區' }

function extractSharedLink(params: URLSearchParams): string {
  const candidates = [
    params.get('url') ?? '',
    params.get('text') ?? '',
    params.get('title') ?? '',
  ]
  for (const raw of candidates) {
    const trimmed = raw.trim()
    if (!trimmed) continue
    const match = trimmed.match(/https?:\/\/[^\s"'<>]+/i)
    if (match) return match[0]
    if (/^(www\.)?(instagram\.com|instagr\.am|threads\.net|threads\.com)/i.test(trimmed)) {
      return trimmed
    }
  }
  return ''
}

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
    area: '待補地區',
    category: 'food',
    note: '',
  }
}

export function PasteLinkBar({ onCreate, onInteract }: Props) {
  const [urlInput, setUrlInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [fetching, setFetching] = useState(false)
  const [fetchHint, setFetchHint] = useState<string | null>(null)
  /** Mobile may fire paste with empty clipboardData; open after native insert. */
  const openAfterNativePaste = useRef(false)
  const fetchToken = useRef(0)
  const handledShare = useRef(false)

  const loadPreview = async (targetUrl: string, initialHintTitle: string) => {
    const token = ++fetchToken.current
    setFetching(true)
    setFetchHint('正在抓取原文開頭…')

    const preview = await fetchLinkPreview(targetUrl)
    if (fetchToken.current !== token) return

    setFetching(false)
    if (!preview) {
      setFetchHint('無法自動抓取原文，可手動填寫下方內容')
      return
    }

    setFetchHint(preview.description ? '已抓取原文開頭，可自由修改' : '已取得部分資訊，可補充備註')
    setDraft((cur) => {
      if (!cur || cur.url !== targetUrl) return cur
      const shouldReplaceTitle =
        !cur.title.trim() ||
        cur.title === initialHintTitle.slice(0, 40) ||
        cur.title === 'IG 新收藏' ||
        cur.title === 'Threads 新收藏'
      return {
        ...cur,
        title: shouldReplaceTitle && preview.title ? preview.title : cur.title,
        place:
          (cur.place === '待補地點' || !cur.place.trim()) && preview.place
            ? preview.place
            : cur.place,
        area:
          (cur.area === '待補地區' || !cur.area.trim()) && preview.area
            ? preview.area
            : cur.area,
        note: !cur.note.trim() && preview.description ? preview.description : cur.note,
        thumb: cur.thumb ?? preview.image,
      }
    })
  }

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
    if (!keepFields) {
      void loadPreview(parsed.url, parsed.hintTitle)
    }
    return true
  }

  const startDraft = () => {
    openDraftFromRaw(urlInput, { showEmptyError: true, keepFields: false })
  }

  useEffect(() => {
    if (handledShare.current) return
    const params = new URLSearchParams(window.location.search)
    const shared = extractSharedLink(params)
    if (!shared) return
    handledShare.current = true
    setUrlInput(shared)
    openDraftFromRaw(shared, { showEmptyError: false, keepFields: false })
    window.history.replaceState({}, '', `${window.location.pathname}${window.location.hash}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [saving, setSaving] = useState(false)

  const submit = async () => {
    if (!draft) {
      startDraft()
      return
    }
    if (saving) return

    const parsed = parseSocialLink(urlInput)
    if ('error' in parsed) {
      setError(parsed.error)
      return
    }

    if (!draft.title.trim() || !draft.place.trim()) {
      setError('請填寫標題與地點')
      return
    }

    const nextPlace = draft.place.trim()
    const nextArea = draft.area.trim() || DEFAULT_COORDS.area
    setSaving(true)
    const coords = await geocodePlace(nextPlace, nextArea)
    setSaving(false)

    onCreate({
      title: draft.title.trim(),
      place: nextPlace,
      category: draft.category,
      source: parsed.source,
      url: parsed.url,
      note:
        draft.note.trim() ||
        '從貼上連結新增（尚未抓取原文，可之後再編輯）',
      tags: ['新收藏'],
      addedAt: todayDateString(),
      thumb: draft.thumb ?? brandPlaceholderThumb(draft.category, draft.title.trim()),
      lat: coords?.lat ?? DEFAULT_COORDS.lat,
      lng: coords?.lng ?? DEFAULT_COORDS.lng,
      area: nextArea,
    })
    fetchToken.current++
    setFetching(false)
    setFetchHint(null)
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
            setUrlInput(nextUrl)

            if (openAfterNativePaste.current) {
              openAfterNativePaste.current = false
              openDraftFromRaw(nextUrl, {
                showEmptyError: true,
                keepFields: false,
              })
              return
            }

            setError(null)
            if (!draft) return
            const parsed = parseSocialLink(nextUrl)
            if ('error' in parsed) return
            setDraft((cur) =>
              cur ? draftFromParsed(parsed, cur, { keepFields: true }) : cur,
            )
          }}
          onPaste={(e) => {
            const text = clipboardUrl(e.clipboardData)
            if (text) {
              e.preventDefault()
              openAfterNativePaste.current = false
              setUrlInput(text)
              openDraftFromRaw(text, {
                showEmptyError: true,
                keepFields: false,
              })
              return
            }
            // Let the browser insert; open draft from the following onChange
            openAfterNativePaste.current = true
            window.setTimeout(() => {
              openAfterNativePaste.current = false
            }, 50)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              if (draft) submit()
              else startDraft()
            }
          }}
        />
        <button
          type="button"
          className="sl-paste-btn"
          disabled={saving}
          onClick={() => void submit()}
        >
          {saving ? '定位中' : draft ? '建立' : '新增'}
        </button>
      </div>

      {error && <p className="sl-paste-error">{error}</p>}

      {draft && (
        <div className="sl-paste-draft">
          <p className="sl-paste-source">
            來源：{draft.source === 'ig' ? 'Instagram' : 'Threads'}
            {fetchHint ? ` · ${fetchHint}` : ''}
          </p>
          <input
            className="sl-paste-field"
            aria-label="標題"
            placeholder="標題"
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
          <div className="sl-paste-grid">
            <input
              className="sl-paste-field"
              aria-label="地點"
              placeholder="地點名稱"
              value={draft.place}
              onChange={(e) => setDraft({ ...draft, place: e.target.value })}
            />
            <input
              className="sl-paste-field"
              aria-label="地區"
              placeholder="地區（例如 首爾 · 聖水洞）"
              value={draft.area}
              onChange={(e) => setDraft({ ...draft, area: e.target.value })}
            />
          </div>
          <textarea
            className="sl-paste-field sl-paste-textarea"
            aria-label="原文開頭或備註"
            placeholder={fetching ? '正在抓取原文開頭…' : '原文開頭內容／備註（可留空之後編輯）'}
            rows={3}
            value={draft.note}
            onChange={(e) => setDraft({ ...draft, note: e.target.value })}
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
                fetchToken.current++
                setFetching(false)
                setFetchHint(null)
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
