import { useEffect, useMemo } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
} from 'react-leaflet'
import L from 'leaflet'
import type { Save, Category } from '../data/saves'
import 'leaflet/dist/leaflet.css'

const FOOD_COLOR = '#FF5C8D'
const FUN_COLOR = '#85A3B2'

function pinIcon(category: Category, selected: boolean) {
  const fill = category === 'food' ? FOOD_COLOR : FUN_COLOR
  const scale = selected ? 1.15 : 1
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${28 * scale}" height="${36 * scale}" viewBox="0 0 28 36">
      <path fill="${fill}" stroke="#142030" stroke-width="1.5"
        d="M14 1C7.4 1 2 6.4 2 13c0 9.2 12 21.5 12 21.5S26 22.2 26 13C26 6.4 20.6 1 14 1z"/>
      <circle cx="14" cy="13" r="4.5" fill="#E9D8C8"/>
    </svg>`
  return L.divIcon({
    className: 'sl-pin',
    html: svg,
    iconSize: [28 * scale, 36 * scale],
    iconAnchor: [14 * scale, 36 * scale],
    popupAnchor: [0, -32 * scale],
  })
}

function InvalidateSize() {
  const map = useMap()
  useEffect(() => {
    const id = window.setTimeout(() => map.invalidateSize(), 80)
    return () => window.clearTimeout(id)
  }, [map])
  return null
}

function FitBounds({ saves }: { saves: Save[] }) {
  const map = useMap()
  useEffect(() => {
    if (saves.length === 0) return
    const bounds = L.latLngBounds(saves.map((s) => [s.lat, s.lng]))
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 })
  }, [map, saves])
  return null
}

function FlyToSelected({ save }: { save: Save | null }) {
  const map = useMap()
  useEffect(() => {
    if (!save) return
    map.flyTo([save.lat, save.lng], Math.max(map.getZoom(), 13), {
      duration: 0.7,
    })
  }, [map, save])
  return null
}

type Props = {
  saves: Save[]
  selectedId: string | null
  onSelect: (id: string) => void
}

export function MapView({ saves, selectedId, onSelect }: Props) {
  const selected = useMemo(
    () => saves.find((s) => s.id === selectedId) ?? null,
    [saves, selectedId],
  )

  return (
    <MapContainer
      center={[23.8, 120.9]}
      zoom={7}
      className="sl-map"
      zoomControl={false}
      attributionControl
    >
      <TileLayer
        attribution='Tiles &copy; Esri &mdash; Source: Esri, DeLorme, NAVTEQ, USGS, Intermap, iPC, NRCAN, Esri Japan, METI, Esri China (Hong Kong), Esri (Thailand), TomTom'
        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
        maxNativeZoom={18}
        maxZoom={20}
      />
      <InvalidateSize />
      <FitBounds saves={saves} />
      <FlyToSelected save={selected} />
      {saves.map((save) => (
        <Marker
          key={save.id}
          position={[save.lat, save.lng]}
          icon={pinIcon(save.category, save.id === selectedId)}
          eventHandlers={{
            click: () => onSelect(save.id),
          }}
        />
      ))}
    </MapContainer>
  )
}
