import { useEffect, useMemo, useRef, useState } from 'react'
import Fuse from 'fuse.js'
import { m } from 'motion/react'
import { profile, work } from './content'

type Item = { label: string; hint: string; run: () => void; keys?: string }

export function CommandMenu({ onClose, toggleTheme }: { onClose: () => void; toggleTheme: () => void }) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)

  const go = (hash: string) => () => {
    window.location.hash = hash
    onClose()
  }
  const items: Item[] = useMemo(
    () => [
      { label: 'Selected work', hint: 'section', run: go('work') },
      ...work.map((w) => ({ label: w.title, hint: 'case study', keys: w.kicker + ' ' + w.stack.join(' '), run: go(`work/${w.slug}`) })),
      { label: 'How I work', hint: 'section', run: go('approach') },
      { label: 'Experience', hint: 'section', run: go('experience') },
      { label: 'Contact', hint: 'section', run: go('contact') },
      {
        label: 'Copy email address',
        hint: profile.email,
        run: () => {
          navigator.clipboard?.writeText(profile.email).catch(() => {})
          onClose()
        },
      },
      { label: 'Download résumé', hint: 'pdf', run: () => { window.open(profile.links.resume, '_blank'); onClose() } },
      { label: 'Open GitHub', hint: 'github.com/aman7483', run: () => { window.open(profile.links.github, '_blank'); onClose() } },
      { label: 'Open LinkedIn', hint: 'linkedin', run: () => { window.open(profile.links.linkedin, '_blank'); onClose() } },
      { label: 'Toggle theme', hint: 'light / dark', run: () => { toggleTheme(); onClose() } },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const fuse = useMemo(
    () =>
      new Fuse(items, {
        keys: [
          { name: 'label', weight: 3 },
          { name: 'keys', weight: 1.5 },
          { name: 'hint', weight: 1 },
        ],
        threshold: 0.38,
        ignoreLocation: true,
        includeMatches: true,
      }),
    [items],
  )
  // typo-tolerant: "plytx", "rust chekout" and "monitr" still land on the right case study
  const results = q.trim() ? fuse.search(q.trim()) : items.map((item) => ({ item, matches: undefined }))
  const list = results.map((r) => r.item)
  const labelHits = (n: number) => results[n].matches?.find((mm) => mm.key === 'label')?.indices ?? []

  useEffect(() => {
    input.current?.focus()
  }, [])
  useEffect(() => setActive(0), [q])

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose()
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, list.length - 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
    if (e.key === 'Enter') list[active]?.run()
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[15vh]" onKeyDown={onKey}>
      <m.div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} aria-hidden />
      <m.div
        role="dialog"
        aria-modal="true"
        aria-label="Command menu"
        className="relative w-full max-w-lg overflow-hidden rounded-xl border border-line bg-surface shadow-2xl"
        initial={{ opacity: 0, y: -10, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.12 } }}
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <span className="font-mono text-sm text-accent">›</span>
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Jump to a section, case study or action…"
            className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-faint"
            aria-label="Search"
          />
          <kbd className="font-mono text-[10px] text-faint">esc</kbd>
        </div>
        <ul className="max-h-80 overflow-y-auto p-1.5" role="listbox">
          {list.length === 0 && <li className="px-3 py-6 text-center text-sm text-faint">No matches</li>}
          {list.map((i, n) => (
            <li
              key={i.label}
              role="option"
              aria-selected={n === active}
              onMouseEnter={() => setActive(n)}
              onClick={i.run}
              className={`flex cursor-pointer items-center justify-between rounded-md px-3 py-2 text-sm ${n === active ? 'bg-bg text-fg' : 'text-muted'}`}
            >
              <Highlight text={i.label} ranges={labelHits(n)} />
              <span className="font-mono text-[11px] text-faint">{i.hint}</span>
            </li>
          ))}
        </ul>
      </m.div>
    </div>
  )
}

function Highlight({ text, ranges }: { text: string; ranges: readonly (readonly [number, number])[] }) {
  if (!ranges.length) return <span>{text}</span>
  const out: React.ReactNode[] = []
  let last = 0
  ranges
    .filter(([a, b]) => b - a >= 1)
    .forEach(([a, b], k) => {
      if (a > last) out.push(text.slice(last, a))
      out.push(
        <mark key={k} className="bg-transparent text-accent">
          {text.slice(a, b + 1)}
        </mark>,
      )
      last = b + 1
    })
  out.push(text.slice(last))
  return <span>{out}</span>
}
