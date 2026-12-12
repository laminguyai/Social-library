import { useState } from 'react'
import type { Save } from '../data/saves'
import { formatAddedDate } from '../lib/dates'
import { ThumbImage } from './ThumbImage'

const CATEGORY_LABEL = { food: '好吃', fun: '好玩' } as const
const SOURCE_LABEL = { ig: 'IG', threads: 'Threads' } as const

type Props = {
  saves: Save[]
  selectedId: string | null
  onSelect: (id: string) => void
  onDelete: (id: string) => void
}

export function SavesList({ saves, selectedId, onSelect, onDelete }: Props) {
  const [confirmId, setConfirmId] = useState<string | null>(null)

  if (saves.length === 0) {
    return (
      <div className="sl-empty">
        <p>這個篩選下還沒有收藏</p>
      </div>
    )
  }

  return (
    <ul className="sl-list" aria-label="收藏連結清單">
      {saves.map((save) => (
        <li key={save.id}>
          <div
            className={`sl-list-item${selectedId === save.id ? ' is-selected' : ''}`}
          >
            <button
              type="button"
              className="sl-list-body"
              onClick={() => {
                setConfirmId(null)
                onSelect(save.id)
              }}
            >
              <div className="sl-list-item-top">
                <span className={`sl-chip sl-chip-${save.category}`}>
                  {CATEGORY_LABEL[save.category]}
                </span>
                <span className="sl-chip sl-chip-source">
                  {SOURCE_LABEL[save.source]}
                </span>
              </div>

              <div className="sl-list-main">
                <div className="sl-list-meta">
                  <h2 className="sl-list-title">{save.title}</h2>
                  <p className="sl-list-place">{save.place}</p>
                  <p className="sl-list-area">{save.area}</p>
                  <p className="sl-list-added">
                    添加日期 {formatAddedDate(save.addedAt)}
                  </p>
                </div>
                <ThumbImage
                  thumb={save.thumb}
                  category={save.category}
                  title={save.title}
                  size="list"
                />
              </div>

              <p className="sl-list-url">{displayUrl(save.url)}</p>
              <p className="sl-list-note">{save.note}</p>
            </button>

            <div className="sl-list-actions">
              {confirmId === save.id ? (
                <>
                  <button
                    type="button"
                    className="sl-delete-confirm"
                    onClick={() => {
                      onDelete(save.id)
                      setConfirmId(null)
                    }}
                  >
                    確認刪除
                  </button>
                  <button
                    type="button"
                    className="sl-delete-cancel"
                    onClick={() => setConfirmId(null)}
                  >
                    取消
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="sl-delete-btn"
                  aria-label={`刪除 ${save.title}`}
                  onClick={() => setConfirmId(save.id)}
                >
                  刪除
                </button>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}

function displayUrl(url: string) {
  try {
    const u = new URL(url)
    return `${u.hostname}${u.pathname.replace(/\/$/, '')}`
  } catch {
    return url
  }
}
