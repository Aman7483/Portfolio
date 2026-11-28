import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  agents,
  alsoShipped,
  earlyWork,
  experience,
  impact,
  principles,
  profile,
  stack,
  systems,
  timeline,
  work,
  type CaseStudy,
  type Status,
} from './content'
import { Arrow, Chip, Monogram, Reveal, Section, useCopy, useLocalTime } from './ui'
import { CommandMenu } from './CommandMenu'
import { SystemGraph } from './SystemGraph'
import { AgentReplay } from './AgentReplay'

const nav = [
  { id: 'work', label: 'Work' },
  { id: 'agents', label: 'Agents' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
]

function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const toggle = useCallback(() => {
    const apply = () =>
      setDark((d) => {
        const next = !d
        document.documentElement.classList.toggle('dark', next)
        try {
          localStorage.setItem('theme', next ? 'dark' : 'light')
        } catch {
          /* storage unavailable */
        }
        return next
      })
    const doc = document as Document & { startViewTransition?: (cb: () => void) => void }
    if (doc.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) doc.startViewTransition(apply)
    else apply()
  }, [])
  return { dark, toggle }
}

function useHashCase() {
  const read = () => {
    const m = window.location.hash.match(/^#work\/(.+)$/)
    return m ? work.find((w) => w.slug === m[1]) ?? null : null
  }
  const [open, setOpen] = useState<CaseStudy | null>(read)
  useEffect(() => {
    const on = () => setOpen(read())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return open
}

export default function App() {
  const theme = useTheme()
  const open = useHashCase()
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setMenu((m) => !m)
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <ScrollProgress />
      <div className="aurora pointer-events-none absolute inset-x-0 top-0 h-[900px]" aria-hidden />
      <div className="grid-bg pointer-events-none absolute inset-x-0 top-0 h-[720px]" aria-hidden />
      <Header onMenu={() => setMenu(true)} theme={theme} />
      <main className="relative">
        <Hero />
        <Marquee />
        <Impact />
        <Timeline />
        <Work />
        <AlsoShipped />
        <Agents />
        <Approach />
        <Experience />
        <Stack />
        <Early />
        <Contact />
      </main>
      <Footer onMenu={() => setMenu(true)} />
      {open && <CaseDialog study={open} />}
      {menu && <CommandMenu onClose={() => setMenu(false)} toggleTheme={theme.toggle} />}
    </div>
  )
}

function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - innerHeight
        if (ref.current) ref.current.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`
      })
    }
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  return <div ref={ref} className="fixed inset-x-0 top-0 z-[70] h-px origin-left bg-accent" style={{ transform: 'scaleX(0)' }} aria-hidden />
}

/** Cursor-following glow for any element with the `spot` class. */
function useSpotlight() {
  useEffect(() => {
    const on = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('.spot')
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${e.clientX - r.left}px`)
      el.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    addEventListener('pointermove', on, { passive: true })
    return () => removeEventListener('pointermove', on)
  }, [])
}

function Header({ onMenu, theme }: { onMenu: () => void; theme: { dark: boolean; toggle: () => void } }) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <header
      className={`sticky top-0 z-40 transition-colors ${scrolled ? 'border-b border-line bg-bg/80 backdrop-blur-md' : 'border-b border-transparent'}`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <a href="#top" className="flex items-center gap-2.5">
          <Monogram />
          <span className="font-mono text-sm">
            aman<span className="text-accent">/</span>singh
          </span>
        </a>
        <nav className="flex items-center gap-1">
          <div className="hidden items-center gap-1 sm:flex">
            {nav.map((n) => (
              <a key={n.id} href={`#${n.id}`} className="rounded-md px-3 py-1.5 text-sm text-muted transition hover:text-fg">
                {n.label}
              </a>
            ))}
          </div>
          <button
            onClick={onMenu}
            className="ml-2 hidden items-center gap-2 rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-xs text-muted transition hover:text-fg md:flex"
          >
            Search <kbd className="rounded bg-bg px-1">⌘K</kbd>
          </button>
          <button
            onClick={theme.toggle}
            aria-label={theme.dark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="ml-1 grid size-8 place-items-center rounded-md text-muted transition hover:text-fg"
          >
            {theme.dark ? (
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" strokeLinecap="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" strokeLinejoin="round" />
              </svg>
            )}
          </button>
          <button
            onClick={onMenu}
            aria-label="Open menu"
            className="grid size-8 place-items-center rounded-md text-muted transition hover:text-fg sm:hidden"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            </svg>
          </button>
        </nav>
      </div>
    </header>
  )
}


function Hero() {
  const time = useLocalTime(profile.tz)
  useSpotlight()
  return (
    <section id="top" className="mx-auto max-w-6xl px-5 pb-16 pt-14 sm:px-8 sm:pt-20">
      <Reveal>
        <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1 font-mono text-xs text-muted backdrop-blur">
          <span className="pulse size-1.5 rounded-full bg-accent" />
          {profile.role}
          <span className="hidden sm:inline"> · {profile.focus}</span>
        </p>
      </Reveal>
      <Reveal delay={80}>
        <h1 className="mt-7 max-w-4xl text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.035em] text-balance sm:text-7xl">
          I build the <span className="font-serif text-[1.08em] font-normal italic tracking-normal text-accent">systems</span> an{' '}
          <span className="whitespace-nowrap">e-commerce</span> business runs on.
        </h1>
      </Reveal>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-end">
        <div>
          <Reveal delay={160}>
            <p className="max-w-xl text-lg leading-relaxed text-muted text-pretty">{profile.intro}</p>
          </Reveal>
          <Reveal delay={240}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#work" className="group inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg transition hover:gap-3">
                See the work <span aria-hidden>→</span>
              </a>
              <a href="#agents" className="rounded-full border border-line bg-surface/70 px-5 py-2.5 text-sm font-medium backdrop-blur transition hover:border-faint">
                Agentic builds
              </a>
              <a href={profile.links.resume} className="px-2 py-2.5 text-sm text-muted transition hover:text-fg">
                Résumé ↗
              </a>
            </div>
          </Reveal>
          <Reveal delay={320}>
            <p className="mt-10 font-mono text-xs text-faint">
              {profile.location} · {time} IST · currently at{' '}
              <a href={profile.current.url} className="text-muted underline underline-offset-4 hover:text-fg" target="_blank" rel="noreferrer">
                {profile.current.company}
              </a>
            </p>
          </Reveal>
        </div>
        <Reveal delay={200}>
          <SystemsCard />
        </Reveal>
      </div>
    </section>
  )
}

const statusStyle: Record<Status, string> = { live: 'bg-accent', watching: 'bg-sky-400', shipped: 'bg-faint' }

function SystemsCard() {
  const [tab, setTab] = useState<'graph' | 'status'>('graph')
  return (
    <div className="spot relative overflow-hidden rounded-2xl border border-line bg-surface/80 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.55)] backdrop-blur">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="pulse size-2 rounded-full bg-accent" />
          systems I own
        </div>
        <div className="flex rounded-md border border-line p-0.5 font-mono text-[11px]" role="tablist">
          {(['graph', 'status'] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`rounded px-2 py-0.5 transition ${tab === t ? 'bg-bg text-fg' : 'text-faint hover:text-muted'}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className="relative h-[300px]">
        {tab === 'graph' ? (
          <SystemGraph />
        ) : (
          <ul className="h-full divide-y divide-line overflow-auto">
            {systems.map((s) => (
              <li key={s.name} className="flex items-center gap-3 px-4 py-2.5">
                <span className={`size-1.5 shrink-0 rounded-full ${statusStyle[s.status]}`} aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-[13px]">{s.name}</p>
                  <p className="truncate text-xs text-muted">{s.desc}</p>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-muted">{s.metric}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex items-center justify-between border-t border-line bg-bg/40 px-4 py-2 font-mono text-[11px] text-faint">
        <span>
          $ whoami<span className="caret">_</span>
        </span>
        <span>live diagram · updated Nov 2026</span>
      </div>
    </div>
  )
}

function Marquee() {
  const items = ['Rust', 'Shopify Functions', 'Python', 'Flask', 'FastAPI', 'React', 'TypeScript', 'GraphQL', 'Cloud Run', 'Pub/Sub', 'MongoDB', 'Firestore', 'Plytix', 'Klaviyo', 'Claude API', 'Puppeteer']
  const row = [...items, ...items]
  return (
    <div className="marquee relative overflow-hidden border-y border-line py-4" aria-hidden>
      <div className="marquee-track flex w-max gap-10 font-mono text-sm text-faint">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10">
            {t}
            <span className="text-accent">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}

function CountUp({ value, prefix = '', suffix = '' }: { value: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [v, setV] = useState(value)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      if (e.boundingClientRect.top < innerHeight * 0.5) return
      const t0 = performance.now(), d = 1100
      const tick = (now: number) => {
        const p = Math.min((now - t0) / d, 1)
        setV(Math.round(value * (1 - Math.pow(1 - p, 3))))
        if (p < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    io.observe(el)
    return () => io.disconnect()
  }, [value])
  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {v.toLocaleString()}
      {suffix}
    </span>
  )
}

function Impact() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
        {impact.map((m, i) => (
          <Reveal key={m.label} delay={i * 70} className="bg-bg p-6 sm:p-8">
            <p className="text-4xl font-semibold tracking-tight sm:text-5xl">
              <CountUp value={m.value} prefix={m.prefix} suffix={m.suffix} />
            </p>
            <p className="mt-2 text-sm">{m.label}</p>
            <p className="mt-1 font-mono text-[11px] text-faint">{m.note}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Timeline() {
  return (
    <Section id="timeline" label="Two years at Dookan" title={<>From first extension to <span className="font-serif font-normal italic">platform owner.</span></>}>
      <div className="relative grid gap-4 md:grid-cols-3">
        <div className="pointer-events-none absolute left-0 right-0 top-[22px] hidden h-px bg-gradient-to-r from-transparent via-line to-transparent md:block" aria-hidden />
        {timeline.map((t, i) => (
          <Reveal key={t.year} delay={i * 90}>
            <div className="spot relative h-full overflow-hidden rounded-2xl border border-line bg-surface p-6">
              <div className="flex items-center gap-3">
                <span className={`size-2.5 rounded-full ${i === timeline.length - 1 ? 'pulse bg-accent' : 'bg-faint'}`} />
                <p className="font-mono text-sm text-accent">{t.year}</p>
              </div>
              <h3 className="mt-3 text-xl font-semibold tracking-tight">{t.title}</h3>
              <ul className="mt-4 space-y-2">
                {t.items.map((x) => (
                  <li key={x} className="flex gap-2.5 text-[14.5px] leading-snug text-muted">
                    <span className="mt-[7px] size-1 shrink-0 rounded-full bg-faint" />
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

function Work() {
  return (
    <Section id="work" label="Selected work" title={<>Systems in production, <span className="font-serif font-normal italic">not side projects.</span></>}>
      <div className="grid gap-4 md:grid-cols-6">
        {work.map((w, i) => {
          const span = i < 2 || (i >= 5 && i < 7) || i >= 10 ? 'md:col-span-3' : 'md:col-span-2'
          const big = i < 2
          return (
            <Reveal key={w.slug} delay={(i % 3) * 70} className={span}>
              <a
                href={`#work/${w.slug}`}
                className="spot group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface p-6 transition duration-300 hover:-translate-y-1 hover:border-faint"
              >
                <div className="flex items-start justify-between gap-4">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-faint">{w.kicker}</p>
                  <span className="font-mono text-[11px] text-faint">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <h3 className={`mt-3 font-semibold tracking-tight ${big ? 'text-2xl' : 'text-xl'}`}>{w.title}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">{w.summary}</p>
                {big && w.flow && (
                  <div className="mt-5 flex flex-wrap items-center gap-1.5 font-mono text-[10.5px] text-muted">
                    {w.flow.map((f, j) => (
                      <span key={f} className="flex items-center gap-1.5">
                        <span className="rounded border border-line bg-bg px-1.5 py-0.5">{f}</span>
                        {j < w.flow!.length - 1 && <span className="text-accent">→</span>}
                      </span>
                    ))}
                  </div>
                )}
                <p className="mt-5 flex items-center gap-2 text-sm font-medium">
                  <span className="size-1.5 rounded-full bg-accent" />
                  {w.outcome}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-1.5">
                  {w.stack.slice(0, big ? 5 : 3).map((s) => (
                    <Chip key={s}>{s}</Chip>
                  ))}
                  <span className="ml-auto flex items-center gap-1 text-xs text-muted transition group-hover:text-fg">
                    Read <Arrow className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </a>
            </Reveal>
          )
        })}
      </div>
    </Section>
  )
}

function AlsoShipped() {
  return (
    <section className="mx-auto max-w-6xl px-5 sm:px-8">
      <Reveal>
        <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-lg font-semibold tracking-tight">Also shipped</h3>
            <p className="font-mono text-xs text-faint">a sample, not the full list</p>
          </div>
          <ul className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {alsoShipped.map((a) => (
              <li key={a.title} className="flex items-baseline gap-3 text-sm">
                <span className="w-24 shrink-0 font-mono text-[11px] text-faint">{a.tag}</span>
                <span className="text-muted">{a.title}</span>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  )
}

function Agents() {
  return (
    <Section id="agents" label="Agentic builds" title={<>Agents that do the <span className="font-serif font-normal italic">boring, careful</span> work.</>}>
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-start">
        <div className="lg:sticky lg:top-24">
          <Reveal>
            <AgentReplay />
          </Reveal>
        </div>
        <div className="grid gap-3">
          {agents.map((a, i) => (
            <Reveal key={a.name} delay={i * 70}>
              <div className="spot relative overflow-hidden rounded-2xl border border-line bg-surface p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-xs text-muted">{a.name}</p>
                  <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">{a.status}</span>
                </div>
                <h3 className="mt-2 text-lg font-semibold tracking-tight">{a.title}</h3>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted">{a.desc}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {a.stack.map((s) => (
                    <Chip key={s}>{s}</Chip>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  )
}

function Approach() {
  return (
    <Section id="approach" label="How I work" title={<>Shipping is half the job. <span className="font-serif font-normal italic">Owning it</span> is the other half.</>}>
      <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {principles.map((p, i) => (
          <Reveal key={p.title} delay={(i % 3) * 60} className="spot relative bg-surface p-6 sm:p-7">
            <p className="font-mono text-xs text-accent">0{i + 1}</p>
            <h3 className="mt-3 text-lg font-semibold tracking-tight">{p.title}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{p.body}</p>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

function Experience() {
  return (
    <Section id="experience" label="Experience" title="Five years, from enterprise dashboards to commerce platforms.">
      <ol className="relative space-y-10 border-l border-line pl-6 sm:pl-8">
        {experience.map((e, i) => (
          <li key={e.company} className="relative">
            <Reveal delay={i * 80}>
              <span className={`absolute -left-[29px] top-1.5 size-2.5 rounded-full border-2 border-bg sm:-left-[37px] ${i === 0 ? 'bg-accent' : 'bg-faint'}`} />
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h3 className="text-lg font-semibold tracking-tight">
                  {e.role} <span className="font-normal text-muted">· {e.company}</span>
                </h3>
                <p className="font-mono text-xs text-faint">{e.period}</p>
              </div>
              <p className="mt-0.5 text-sm text-faint">{e.where}</p>
              {e.points.length > 0 && (
                <ul className="mt-3 max-w-3xl space-y-2">
                  {e.points.map((p) => (
                    <li key={p} className="flex gap-3 text-[15px] leading-relaxed text-muted">
                      <span className="mt-2.5 h-px w-3 shrink-0 bg-faint" />
                      {p}
                    </li>
                  ))}
                </ul>
              )}
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  )
}

function Stack() {
  return (
    <section className="mx-auto max-w-6xl px-5 sm:px-8">
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">Toolbox</p>
      </Reveal>
      <div className="mt-8 divide-y divide-line border-y border-line">
        {stack.map((g, i) => (
          <Reveal key={g.group} delay={i * 50} className="grid gap-3 py-5 sm:grid-cols-[180px_1fr]">
            <p className="text-sm font-medium">{g.group}</p>
            <div className="flex flex-wrap gap-1.5">
              {g.items.map((s) => (
                <Chip key={s}>{s}</Chip>
              ))}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Early() {
  return (
    <Section id="early" label="Early work" title="Where it started.">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {earlyWork.map((p, i) => (
          <Reveal key={p.title} delay={i * 50}>
            <a href={p.url} target="_blank" rel="noreferrer" className="group block h-full rounded-xl border border-line p-4 transition hover:border-faint">
              <p className="flex items-center justify-between text-sm font-medium">
                {p.title} <Arrow className="text-faint transition group-hover:text-fg" />
              </p>
              <p className="mt-1 text-sm text-muted">{p.desc}</p>
              <p className="mt-3 font-mono text-[11px] text-faint">{p.stack}</p>
            </a>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

function Contact() {
  const { copied, copy } = useCopy()
  return (
    <section id="contact" className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
      <Reveal>
        <div className="spot relative overflow-hidden rounded-3xl border border-line bg-surface px-6 py-14 sm:px-12 sm:py-20">
          <div className="aurora pointer-events-none absolute inset-0 opacity-70" aria-hidden />
          <div className="relative">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">Contact</p>
            <h2 className="mt-4 max-w-3xl text-4xl font-semibold tracking-[-0.03em] text-balance sm:text-6xl">
              Have a platform that needs an <span className="font-serif font-normal italic text-accent">owner?</span>
            </h2>
            <p className="mt-4 max-w-xl text-lg text-muted">
              I’m open to senior full-stack and platform roles, especially in commerce. Email is the fastest way to reach me.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button onClick={() => copy(profile.email)} className="group flex items-center gap-3 rounded-full bg-fg px-5 py-3 font-mono text-sm text-bg transition hover:opacity-90">
                {profile.email}
                <span className="rounded-full bg-bg/15 px-2 py-0.5 text-[11px]">{copied ? 'copied ✓' : 'copy'}</span>
              </button>
              {[
                ['LinkedIn', profile.links.linkedin],
                ['GitHub', profile.links.github],
                ['Résumé', profile.links.resume],
              ].map(([l, h]) => (
                <a key={l} href={h} target={l === 'Résumé' ? undefined : '_blank'} rel="noreferrer" className="flex items-center gap-1 rounded-full border border-line px-5 py-3 text-sm transition hover:border-faint">
                  {l} <Arrow />
                </a>
              ))}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

function Footer({ onMenu }: { onMenu: () => void }) {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 font-mono text-xs text-faint sm:px-8">
        <p>© {new Date().getFullYear()} Aman Kumar Singh</p>
        <p>React · TypeScript · Tailwind, deployed by GitHub Actions</p>
        <button onClick={onMenu} className="transition hover:text-fg">
          Press <kbd className="rounded border border-line px-1">⌘K</kbd> to navigate
        </button>
      </div>
    </footer>
  )
}

function CaseDialog({ study }: { study: CaseStudy }) {
  const close = useCallback(() => {
    history.pushState('', document.title, window.location.pathname + window.location.search + '#work')
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  }, [])
  const idx = useMemo(() => work.findIndex((w) => w.slug === study.slug), [study])
  const next = work[(idx + 1) % work.length]

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'
    const on = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', on)
    document.getElementById('case-dialog')?.focus()
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', on)
      prev?.focus?.()
    }
  }, [close, study])

  useEffect(() => {
    document.getElementById('case-dialog')?.scrollTo({ top: 0 })
  }, [study])

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={close} aria-hidden />
      <article
        id="case-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-title"
        tabIndex={-1}
        className="relative h-full w-full max-w-2xl overflow-y-auto border-l border-line bg-bg outline-none"
        style={{ animation: 'rise .35s cubic-bezier(.2,.7,.2,1)' }}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-bg/85 px-6 py-3 backdrop-blur-md">
          <p className="font-mono text-xs text-faint">case study · {String(idx + 1).padStart(2, '0')}/{String(work.length).padStart(2, '0')}</p>
          <button onClick={close} className="rounded-md px-2 py-1 font-mono text-xs text-muted transition hover:text-fg" aria-label="Close case study">
            esc ✕
          </button>
        </div>
        <div className="px-6 py-10 sm:px-10">
          <p className="font-mono text-[11px] uppercase tracking-wider text-accent">{study.kicker}</p>
          <h2 id="case-title" className="mt-3 text-3xl font-semibold tracking-tight text-balance">{study.title}</h2>
          <p className="mt-4 text-lg leading-relaxed text-muted">{study.summary}</p>
          <div className="mt-6 flex flex-wrap gap-1.5">
            {study.stack.map((s) => (
              <Chip key={s}>{s}</Chip>
            ))}
          </div>

          <div className="mt-8 rounded-xl border border-line bg-surface p-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-faint">Outcome</p>
            <p className="mt-1 font-medium">{study.outcome}</p>
          </div>

          <h3 className="mt-10 text-sm font-semibold uppercase tracking-wider text-faint">The problem</h3>
          <p className="mt-3 leading-relaxed text-muted">{study.problem}</p>

          {study.flow && (
            <div className="mt-8">
              <ol className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                {study.flow.map((f, i) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="rounded-md border border-line bg-surface px-2.5 py-1.5">{f}</span>
                    {i < study.flow!.length - 1 && <span className="text-accent">→</span>}
                  </li>
                ))}
              </ol>
            </div>
          )}

          <h3 className="mt-10 text-sm font-semibold uppercase tracking-wider text-faint">{study.slug === 'vendor-debugging' ? 'What I did' : 'What I built'}</h3>
          <ul className="mt-3 space-y-3">
            {study.built.map((b) => (
              <li key={b} className="flex gap-3 leading-relaxed text-muted">
                <span className="mt-2.5 size-1 shrink-0 rounded-full bg-accent" />
                {b}
              </li>
            ))}
          </ul>

          {study.decisions && (
            <>
              <h3 className="mt-10 text-sm font-semibold uppercase tracking-wider text-faint">Decisions worth noting</h3>
              <div className="mt-3 space-y-3">
                {study.decisions.map((d) => (
                  <div key={d.title} className="rounded-xl border border-line p-4">
                    <p className="font-medium">{d.title}</p>
                    <p className="mt-1 text-[15px] leading-relaxed text-muted">{d.body}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          <h3 className="mt-10 text-sm font-semibold uppercase tracking-wider text-faint">Results</h3>
          <ul className="mt-3 space-y-2">
            {study.results.map((r) => (
              <li key={r} className="flex gap-3 leading-relaxed">
                <span className="text-accent">✓</span>
                {r}
              </li>
            ))}
          </ul>

          <a
            href={`#work/${next.slug}`}
            className="group mt-14 flex items-center justify-between rounded-xl border border-line bg-surface p-5 transition hover:border-faint"
          >
            <div>
              <p className="font-mono text-[11px] text-faint">Next</p>
              <p className="mt-1 font-medium">{next.title}</p>
            </div>
            <Arrow className="text-muted transition group-hover:text-fg" />
          </a>
        </div>
      </article>
    </div>
  )
}
