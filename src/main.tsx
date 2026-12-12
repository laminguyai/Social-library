import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// iOS Safari ignores user-scalable=no; block pinch-zoom outside the Leaflet map.
const isInsideMap = (target: EventTarget | null) =>
  target instanceof Element && target.closest('.sl-map-wrap') !== null

document.addEventListener(
  'gesturestart',
  (e) => {
    if (!isInsideMap(e.target)) e.preventDefault()
  },
  { passive: false },
)
document.addEventListener(
  'gesturechange',
  (e) => {
    if (!isInsideMap(e.target)) e.preventDefault()
  },
  { passive: false },
)
document.addEventListener(
  'touchmove',
  (e) => {
    if (e.touches.length > 1 && !isInsideMap(e.target)) {
      e.preventDefault()
    }
  },
  { passive: false },
)

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .catch(() => {
        // Ignore SW registration failure
      })
  })
}
