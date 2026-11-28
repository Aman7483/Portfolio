import { useEffect, useRef } from 'react'

// A small, live diagram of the platform: nodes, edges, and packets in flight.
// Canvas 2D, ~0 deps, pauses off-screen, static under prefers-reduced-motion.

type N = { id: string; x: number; y: number; label: string; kind?: 'core' | 'store' | 'ai' }
const nodes: N[] = [
  { id: 'plytix', x: 0.06, y: 0.16, label: 'Plytix PIM' },
  { id: 'vpim', x: 0.06, y: 0.5, label: 'VPIM' },
  { id: 'fs', x: 0.06, y: 0.84, label: 'Firestore' },
  { id: 'run', x: 0.32, y: 0.3, label: 'Cloud Run', kind: 'core' },
  { id: 'pubsub', x: 0.32, y: 0.7, label: 'Pub/Sub', kind: 'core' },
  { id: 'mongo', x: 0.52, y: 0.92, label: 'MongoDB' },
  { id: 'shopify', x: 0.62, y: 0.5, label: 'Shopify', kind: 'store' },
  { id: 'rust', x: 0.56, y: 0.1, label: 'checkout.rs' },
  { id: 'klaviyo', x: 0.92, y: 0.12, label: 'Klaviyo' },
  { id: 'sagepilot', x: 0.92, y: 0.38, label: 'Sagepilot AI' },
  { id: 'boost', x: 0.92, y: 0.64, label: 'Boost AI' },
  { id: 'claude', x: 0.86, y: 0.9, label: 'Claude agent', kind: 'ai' },
]
const edges: [string, string][] = [
  ['plytix', 'run'], ['vpim', 'run'], ['vpim', 'pubsub'], ['fs', 'run'], ['run', 'pubsub'],
  ['pubsub', 'mongo'], ['run', 'shopify'], ['pubsub', 'shopify'], ['rust', 'shopify'],
  ['shopify', 'klaviyo'], ['shopify', 'sagepilot'], ['shopify', 'boost'],
  ['claude', 'shopify'], ['claude', 'run'],
]

export function SystemGraph() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current!
    const ctx = cv.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0, h = 0, raf = 0, visible = true, t0 = performance.now()
    const byId = Object.fromEntries(nodes.map((n) => [n.id, n]))
    const packets = edges.map((e, i) => ({ e, p: (i * 0.137) % 1, v: 0.12 + ((i * 37) % 10) / 60 }))

    const css = () => {
      const s = getComputedStyle(document.documentElement)
      return {
        line: s.getPropertyValue('--line').trim(),
        fg: s.getPropertyValue('--fg').trim(),
        muted: s.getPropertyValue('--muted').trim(),
        accent: s.getPropertyValue('--accent').trim(),
        surface: s.getPropertyValue('--surface').trim(),
      }
    }
    let c = css()
    const mo = new MutationObserver(() => (c = css()))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    const resize = () => {
      const r = cv.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = r.width; h = r.height
      cv.width = w * dpr; cv.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const ro = new ResizeObserver(resize)
    ro.observe(cv)
    resize()

    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting
      if (visible && !reduce) { t0 = performance.now(); raf = requestAnimationFrame(frame) }
    })
    io.observe(cv)

    const pos = (n: N) => [n.x * (w - 120) + 60, n.y * (h - 48) + 24] as const

    function draw(dt: number) {
      ctx.clearRect(0, 0, w, h)
      ctx.lineWidth = 1
      for (const [a, b] of edges) {
        const [x1, y1] = pos(byId[a]); const [x2, y2] = pos(byId[b])
        ctx.strokeStyle = c.line
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke()
      }
      for (const pk of packets) {
        pk.p = (pk.p + pk.v * dt) % 1
        const [x1, y1] = pos(byId[pk.e[0]]); const [x2, y2] = pos(byId[pk.e[1]])
        const x = x1 + (x2 - x1) * pk.p, y = y1 + (y2 - y1) * pk.p
        const g = ctx.createRadialGradient(x, y, 0, x, y, 7)
        g.addColorStop(0, c.accent); g.addColorStop(1, 'transparent')
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill()
      }
      ctx.font = '500 11px "Geist Mono Variable", ui-monospace, monospace'
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      for (const n of nodes) {
        const [x, y] = pos(n)
        const tw = ctx.measureText(n.label).width + 16
        ctx.fillStyle = c.surface
        ctx.strokeStyle = n.kind === 'ai' ? c.accent : c.line
        ctx.beginPath(); ctx.roundRect(x - tw / 2, y - 11, tw, 22, 6); ctx.fill(); ctx.stroke()
        ctx.fillStyle = n.kind === 'store' || n.kind === 'ai' ? c.fg : c.muted
        ctx.fillText(n.label, x, y + 0.5)
      }
    }
    function frame(now: number) {
      if (!visible) return
      const dt = Math.min((now - t0) / 1000, 0.05); t0 = now
      draw(dt)
      raf = requestAnimationFrame(frame)
    }
    if (reduce) draw(0)
    else raf = requestAnimationFrame(frame)

    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); mo.disconnect() }
  }, [])

  return <canvas ref={ref} className="h-full w-full" role="img" aria-label="Animated diagram of the platform: Plytix, VPIM and Firestore feed Cloud Run and Pub/Sub, which sync Shopify; Rust checkout logic runs inside Shopify, which connects to Klaviyo, Sagepilot AI and Boost AI; a Claude agent connects in." />
}
