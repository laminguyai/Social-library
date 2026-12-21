import { useState } from 'react'
import type { Category, DetailEditPatch, Save } from '../data/saves'
import { formatAddedDate } from '../lib/dates'
import { ThumbImage } from './ThumbImage'

type Props = {
  save: Save | null
  onClose: () => void
  onOpenMap?: (id: string) => void
  onUpdate?: (id: string, patch: DetailEditPatch) => void
  onDelete?: (id: string) => void
}

const CATEGORY_LABEL = { food: '好吃', fun: '好玩' } as const
const SOURCE_LABEL = { ig: 'Instagram', threads: 'Threads' } as const

export function DetailPanel({ save, onClose, onOpenMap, onUpdate, onDelete }: Props) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editError, setEditError] = useState<string | null>(null)
  const [title, setTitle] = useState(save?.title ?? '')
  const [place, setPlace] = useState(save?.place ?? '')
  const [area, setArea] = useState(save?.area ?? '')
  const [category, setCategory] = useState<Category>(save?.category ?? 'food')
  const [note, setNote] = useState(save?.note ?? '')
  const [tagsText, setTagsText] = useState((save?.tags ?? []).join(' '))

  if (!save) return null

  const startEdit = () => {
    setTitle(save.title)
    setPlace(save.place)
    setArea(save.area)
    setCategory(save.category)
    setNote(save.note)
    setTagsText((save.tags ?? []).join(' '))
    setEditError(null)
    setConfirmDelete(false)
    setEditing(true)
  }

  const saveEdit = () => {
    if (!title.trim() || !place.trim()) {
      setEditError('請填寫標題與地點')
      return
    }
    const tags = tagsText
      .split(/[\s,#]+/)
      .map((t) => t.trim())
      .filter(Boolean)
    onUpdate?.(save.id, {
      title: title.trim(),
      place: place.trim(),
      area: area.trim() || save.area,
      category,
      note: note.trim(),
      tags,
    })
    setEditing(false)
    setEditError(null)
  }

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
        {editing ? (
          <div className="sl-detail-edit">
            <label className="sl-detail-edit-label">
              <span>標題</span>
              <input
                className="sl-paste-field"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="標題"
              />
            </label>
            <label className="sl-detail-edit-label">
              <span>地點</span>
              <input
                className="sl-paste-field"
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                placeholder="地點名稱"
              />
            </label>
            <label className="sl-detail-edit-label">
              <span>地區</span>
              <input
                className="sl-paste-field"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="例如：首爾 · 聖水洞"
              />
            </label>
            <div className="sl-paste-cats" role="group" aria-label="分類">
              <button
                type="button"
                className={`sl-filter${category === 'food' ? ' is-active' : ''}`}
                onClick={() => setCategory('food')}
              >
                好吃
              </button>
              <button
                type="button"
                className={`sl-filter${category === 'fun' ? ' is-active' : ''}`}
                onClick={() => setCategory('fun')}
              >
                好玩
              </button>
            </div>
            <label className="sl-detail-edit-label">
              <span>原文開頭／備註</span>
              <textarea
                className="sl-paste-field sl-paste-textarea"
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="輸入或編輯貼文內容與備註"
              />
            </label>
            <label className="sl-detail-edit-label">
              <span>標籤（以空白或逗號分隔）</span>
              <input
                className="sl-paste-field"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="例如：烤肉 首爾"
              />
            </label>
            {editError && <p className="sl-paste-error">{editError}</p>}
            <div className="sl-detail-edit-actions">
              <button
                type="button"
                className="sl-cta-primary"
                onClick={saveEdit}
              >
                儲存修改
              </button>
              <button
                type="button"
                className="sl-delete-cancel"
                onClick={() => {
                  setEditing(false)
                  setEditError(null)
                }}
              >
                取消
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="sl-detail-note">{save.note}</p>
            {save.tags && save.tags.length > 0 && (
              <ul className="sl-detail-tags">
                {save.tags.map((tag) => (
                  <li key={tag}>#{tag}</li>
                ))}
              </ul>
            )}
            <div className="sl-detail-actions">
              {onUpdate && (
                <button
                  type="button"
                  className="sl-detail-edit-btn"
                  onClick={startEdit}
                >
                  編輯內容
                </button>
              )}
              {onOpenMap && (
                <button
                  type="button"
                  className="sl-cta-primary sl-detail-map-cta"
                  onClick={() => onOpenMap(save.id)}
                >
                  在地圖上看
                </button>
              )}
              <a
                className="sl-detail-edit-btn sl-detail-gmaps-link"
                href={`https://www.google.com/maps/search/?api=1&query=${save.lat},${save.lng}`}
                target="_blank"
                rel="noreferrer"
              >
                用 Google 地圖開啟
              </a>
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
          </>
        )}
      </aside>
    </div>
  )
}
