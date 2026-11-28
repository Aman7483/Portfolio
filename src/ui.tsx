import { useEffect, useRef, useState, type ReactNode } from 'react'

export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.style.animationDelay = `${delay}ms`
          el.classList.add('in')
          io.disconnect()
        }
      },
      { threshold: 0.12 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [delay])
  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  )
}

export function Section({ id, label, title, children }: { id: string; label: string; title?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{label}</p>
        {title && <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-5xl">{title}</h2>}
      </Reveal>
      <div className="mt-12">{children}</div>
    </section>
  )
}

export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-[11px] text-muted">{children}</span>
  )
}

export function Monogram({ size = 32 }: { size?: number }) {
  return (
    <span
      className="relative inline-grid place-items-center rounded-lg border border-line bg-surface font-mono font-semibold tracking-tighter"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      aria-hidden
    >
      ak
      <span className="pulse absolute -right-0.5 -top-0.5 size-2 rounded-full bg-accent" />
    </span>
  )
}

export function useLocalTime(tz: string) {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz, hour12: false }).format(new Date())
  const [t, setT] = useState(fmt)
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 30_000)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return t
}

export function useCopy() {
  const [copied, setCopied] = useState(false)
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      window.location.href = `mailto:${text}`
    }
  }
  return { copied, copy }
}

export const Arrow = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 16 16" className={`size-3.5 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
    <path d="M4 12 12 4M6 4h6v6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
