import { useEffect, useMemo, useState } from 'react'
import { type DetailEditPatch, type Save } from './data/saves'
import { loadSaves, persistSaves } from './lib/storage'
import type { FilterId } from './types/filters'
import { MapView } from './components/MapView'
import { FilterBar } from './components/FilterBar'
import { DetailPanel } from './components/DetailPanel'
import { SavesList } from './components/SavesList'
import { PasteLinkBar } from './components/PasteLinkBar'
import './App.css'

type TabId = 'list' | 'map'

function matchesFilter(filter: FilterId, category: string, source: string) {
  if (filter === 'all') return true
  if (filter === 'food' || filter === 'fun') return category === filter
  return source === filter
}

export default function App() {
  const [saves, setSaves] = useState<Save[]>(() => loadSaves())
  const [tab, setTab] = useState<TabId>('list')
  const [filter, setFilter] = useState<FilterId>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    persistSaves(saves)
  }, [saves])

  const filtered = useMemo(
    () => saves.filter((s) => matchesFilter(filter, s.category, s.source)),
    [saves, filter],
  )

  const selected = useMemo(
    () => saves.find((s) => s.id === selectedId) ?? null,
    [saves, selectedId],
  )

  const handleFilter = (id: FilterId) => {
    setFilter(id)
    setSelectedId(null)
  }

  const openOnMap = (id: string) => {
    setSelectedId(id)
    setTab('map')
  }

  const handleCreate = (draft: Omit<Save, 'id'>) => {
    const id = `local-${Date.now()}`
    const next: Save = { ...draft, id }
    setSaves((prev) => [next, ...prev])
    setFilter('all')
    setSelectedId(id)
    setTab('list')
  }

  const handleUpdate = (id: string, patch: DetailEditPatch) => {
    setSaves((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  }

  const handleDelete = (id: string) => {
    setSaves((prev) => prev.filter((s) => s.id !== id))
    setSelectedId((cur) => (cur === id ? null : cur))
  }

  return (
    <div className="sl-root">
      <div className="sl-atmosphere" aria-hidden="true">
        <div className="sl-mesh" />
        <div className="sl-grain" />
      </div>

      <div className="sl-phone">
        <header className="sl-top">
          <p className="sl-brand">Social Library</p>
          <p className="sl-tagline">把 IG、Threads 的收藏，變成自己的好吃好玩地圖</p>
          <PasteLinkBar
            onCreate={handleCreate}
            onInteract={() => setSelectedId(null)}
          />
        </header>

        <FilterBar active={filter} onChange={handleFilter} count={filtered.length} />

        <main className="sl-main">
          {tab === 'list' ? (
            <SavesList
              saves={filtered}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onDelete={handleDelete}
            />
          ) : (
            <div className="sl-map-wrap">
              <MapView
                saves={filtered}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            </div>
          )}
        </main>

        <nav className="sl-tabs" aria-label="主要導覽">
          <button
            type="button"
            className={`sl-tab${tab === 'list' ? ' is-active' : ''}`}
            aria-current={tab === 'list' ? 'page' : undefined}
            onClick={() => setTab('list')}
          >
            清單
          </button>
          <button
            type="button"
            className={`sl-tab${tab === 'map' ? ' is-active' : ''}`}
            aria-current={tab === 'map' ? 'page' : undefined}
            onClick={() => setTab('map')}
          >
            地圖
          </button>
        </nav>

        {tab === 'list' && selected && (
          <DetailPanel
            key={selected.id}
            save={selected}
            onClose={() => setSelectedId(null)}
            onOpenMap={openOnMap}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        )}

        {tab === 'map' && selected && (
          <div className="sl-map-caption">
            <div className="sl-map-caption-body">
              <strong>{selected.title}</strong>
              <span>{selected.place}</span>
            </div>
            <a
              className="sl-map-caption-link"
              href={`https://www.google.com/maps/search/?api=1&query=${selected.lat},${selected.lng}`}
              target="_blank"
              rel="noreferrer"
            >
              Google 地圖
            </a>
            <button
              type="button"
              className="sl-map-caption-close"
              onClick={() => setSelectedId(null)}
              aria-label="取消選取"
            >
              ×
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
