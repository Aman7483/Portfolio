import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Lenis from 'lenis'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Inertia scrolling, skipped for reduced-motion and touch (native is better there).
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(pointer: fine)').matches) {
  const lenis = new Lenis({ lerp: 0.12 })
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]')
    const id = a?.getAttribute('href')?.slice(1)
    if (!id || !/^[a-z-]+$/.test(id)) return
    const el = document.getElementById(id)
    if (!el) return
    e.preventDefault()
    lenis.scrollTo(id === 'top' ? 0 : el, { offset: -72 })
    history.pushState(null, '', '#' + id)
  })
  const raf = (t: number) => {
    lenis.raf(t)
    requestAnimationFrame(raf)
  }
  requestAnimationFrame(raf)
  // let open dialogs scroll themselves
  new MutationObserver(() => (document.body.style.overflow === 'hidden' ? lenis.stop() : lenis.start())).observe(document.body, {
    attributes: true,
    attributeFilter: ['style'],
  })
}
