import { useState } from 'react'
import type { Save } from '../data/saves'
import { formatAddedDate } from '../lib/dates'
import { ThumbImage } from './ThumbImage'

type Props = {
  save: Save | null
  onClose: () => void
  onOpenMap?: (id: string) => void
  onDelete?: (id: string) => void
}

const CATEGORY_LABEL = { food: '好吃', fun: '好玩' } as const
const SOURCE_LABEL = { ig: 'Instagram', threads: 'Threads' } as const

export function DetailPanel({ save, onClose, onOpenMap, onDelete }: Props) {
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (!save) return null

  return (
    <div className="sl-sheet" role="dialog" aria-label="收藏詳情" aria-modal="true">
      <button type="button" className="sl-sheet-backdrop" onClick={onClose} aria-label="關閉詳情" />
      <aside className="sl-detail">
        <div className="sl-detail-handle" aria-hidden="true" />
        <button type="button" className="sl-detail-close" onClick={onClose} aria-label="關閉">
          ×
        </button>
        <div className="sl-detail-hero">
          <ThumbImage
            thumb={save.thumb}
            category={save.category}
            title={save.title}
            size="detail"
          />
          <div className="sl-detail-hero-text">
            <div className="sl-detail-meta">
              <span className={`sl-chip sl-chip-${save.category}`}>
                {CATEGORY_LABEL[save.category]}
              </span>
              <span className="sl-chip sl-chip-source">{SOURCE_LABEL[save.source]}</span>
            </div>
            <h2 className="sl-detail-title">{save.title}</h2>
          </div>
        </div>
        <p className="sl-detail-place">{save.place}</p>
        <p className="sl-detail-area">{save.area}</p>
        <p className="sl-detail-added">
          添加日期 {formatAddedDate(save.addedAt)}
        </p>
        <a className="sl-detail-link" href={save.url} target="_blank" rel="noreferrer">
          {save.url}
        </a>
        <p className="sl-detail-note">{save.note}</p>
        {save.tags && save.tags.length > 0 && (
          <ul className="sl-detail-tags">
            {save.tags.map((tag) => (
              <li key={tag}>#{tag}</li>
            ))}
          </ul>
        )}
        <div className="sl-detail-actions">
          {onOpenMap && (
            <button
              type="button"
              className="sl-cta-primary sl-detail-map-cta"
              onClick={() => onOpenMap(save.id)}
            >
              在地圖上看
            </button>
          )}
          {onDelete &&
            (confirmDelete ? (
              <div className="sl-detail-delete-row">
                <button
                  type="button"
                  className="sl-delete-confirm"
                  onClick={() => onDelete(save.id)}
                >
                  確認刪除
                </button>
                <button
                  type="button"
                  className="sl-delete-cancel"
                  onClick={() => setConfirmDelete(false)}
                >
                  取消
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="sl-delete-btn sl-detail-delete"
                onClick={() => setConfirmDelete(true)}
              >
                刪除這筆
              </button>
            ))}
        </div>
      </aside>
    </div>
  )
}
