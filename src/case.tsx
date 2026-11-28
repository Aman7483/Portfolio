import { lazy, Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { m } from 'motion/react'
import { work, type CaseStudy } from './content'
import { arch } from './arch'
import { Arrow, Chip } from './ui'

const ArchFlow = lazy(() => import('./ArchFlow'))
export const preloadArch = () => void import('./ArchFlow')
export const spring = { type: 'spring', stiffness: 380, damping: 32, mass: 0.9 } as const

export const closeCase = () => {
  history.pushState('', document.title, window.location.pathname + window.location.search + '#work')
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

export function useCaseNav(study: CaseStudy) {
  const idx = useMemo(() => work.findIndex((w) => w.slug === study.slug), [study])
  return { idx, next: work[(idx + 1) % work.length] }
}

/** Desktop: a side panel whose surface morphs out of the card it was opened from. */
export function CaseDialog({ study, origin }: { study: CaseStudy; origin: string }) {
  const { idx, next } = useCaseNav(study)
  const scroller = useRef<HTMLElement>(null)

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'
    const on = (e: KeyboardEvent) => e.key === 'Escape' && closeCase()
    window.addEventListener('keydown', on)
    scroller.current?.focus({ preventScroll: true })
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', on)
      prev?.focus?.({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 })
  }, [study])

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <m.div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={closeCase}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        aria-hidden
      />
      <m.div className="relative h-full w-full max-w-2xl" exit={{ opacity: 1 }} transition={{ duration: 0.45 }}>
        <m.div layoutId={`case-${origin}`} className="absolute inset-0 border-l border-line bg-bg shadow-2xl" style={{ borderRadius: 0 }} aria-hidden />
        <m.article
          ref={scroller}
          id="case-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-title"
          tabIndex={-1}
          data-lenis-prevent
          className="relative h-full overflow-y-auto outline-none"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0, transition: { ...spring, delay: 0.12 } }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
        >
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-bg/85 px-6 py-3 backdrop-blur-md">
            <p className="font-mono text-xs text-faint">
              case study · {String(idx + 1).padStart(2, '0')}/{String(work.length).padStart(2, '0')}
            </p>
            <button onClick={closeCase} className="rounded-md px-2 py-1 font-mono text-xs text-muted transition hover:text-fg" aria-label="Close case study">
              esc ✕
            </button>
          </div>
          <CaseBody study={study} next={next} title={<h2 id="case-title" className="mt-3 text-3xl font-semibold tracking-tight text-balance">{study.title}</h2>} />
        </m.article>
      </m.div>
    </div>
  )
}

export function CaseBody({ study, next, title }: { study: CaseStudy; next: CaseStudy; title: ReactNode }) {
  const diagram = arch[study.slug]
  return (
    <div className="px-5 py-8 sm:px-10 sm:py-10">
      <p className="font-mono text-[11px] uppercase tracking-wider text-accent">{study.kicker}</p>
      {title}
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

      {diagram ? (
        <>
          <h3 className="mt-10 text-sm font-semibold uppercase tracking-wider text-faint">How it fits together</h3>
          <div className="mt-3">
            <Suspense fallback={<div className="h-[392px] animate-pulse rounded-xl border border-line bg-surface" />}>
              <ArchFlow key={study.slug} arch={diagram} />
            </Suspense>
          </div>
        </>
      ) : (
        study.flow && (
          <ol className="mt-8 flex flex-wrap items-center gap-2 font-mono text-[11px]">
            {study.flow.map((f, i) => (
              <li key={f} className="flex items-center gap-2">
                <span className="rounded-md border border-line bg-surface px-2.5 py-1.5">{f}</span>
                {i < study.flow!.length - 1 && <span className="text-accent">→</span>}
              </li>
            ))}
          </ol>
        )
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

      <a href={`#work/${next.slug}`} className="group mt-14 flex items-center justify-between rounded-xl border border-line bg-surface p-5 transition hover:border-faint">
        <div>
          <p className="font-mono text-[11px] text-faint">Next</p>
          <p className="mt-1 font-medium">{next.title}</p>
        </div>
        <Arrow className="text-muted transition group-hover:text-fg" />
      </a>
    </div>
  )
}
