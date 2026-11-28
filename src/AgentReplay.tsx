import { useEffect, useRef, useState } from 'react'
import { agentReplay } from './content'

const tone = {
  in: 'text-fg',
  think: 'text-faint italic',
  tool: 'text-sky-500 dark:text-sky-400',
  out: 'text-muted',
  ok: 'text-accent',
} as const
const tag = { in: 'user', think: 'plan', tool: 'tool', out: 'write', ok: 'done' } as const

export function AgentReplay() {
  const [n, setN] = useState(agentReplay.length)
  const [typed, setTyped] = useState('')
  const [run, setRun] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const started = useRef(false)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) { started.current = true; setRun(1) }
    }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!run) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) { setN(agentReplay.length); setTyped(''); return }
    let cancelled = false
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
    ;(async () => {
      setN(0); setTyped('')
      const first = agentReplay[0].t
      for (let i = 1; i <= first.length; i++) {
        if (cancelled) return
        setTyped(first.slice(0, i)); await sleep(18)
      }
      setN(1)
      for (let i = 1; i < agentReplay.length; i++) {
        await sleep(agentReplay[i].kind === 'tool' ? 750 : 520)
        if (cancelled) return
        setN(i + 1)
      }
    })()
    return () => { cancelled = true }
  }, [run])

  const shown = agentReplay.slice(0, n)
  return (
    <div ref={box} className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_30px_80px_-40px_rgba(0,0,0,0.5)]">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-3 font-mono text-[11px] text-faint">techsupport-intake · replay</span>
        </div>
        <button
          onClick={() => setRun((r) => r + 1)}
          className="rounded-md border border-line px-2 py-0.5 font-mono text-[11px] text-muted transition hover:text-fg"
        >
          ↻ replay
        </button>
      </div>
      <div className="min-h-[340px] space-y-2.5 p-4 font-mono text-[12.5px] leading-relaxed sm:p-5" aria-live="polite">
        {n === 0 && (
          <p className="text-fg">
            <span className="mr-2 text-faint">user</span>
            {typed}
            <span className="caret">▍</span>
          </p>
        )}
        {shown.map((l, i) => (
          <div key={i} className="flex gap-3" style={{ animation: 'rise .35s cubic-bezier(.2,.7,.2,1)' }}>
            <span className="w-10 shrink-0 text-faint">{tag[l.kind]}</span>
            <span className={`whitespace-pre-wrap ${tone[l.kind]}`}>{l.t}</span>
          </div>
        ))}
      </div>
      <div className="border-t border-line bg-bg/50 px-4 py-2 font-mono text-[10.5px] text-faint">
        Simulated replay of the agent’s flow. The ticket text is illustrative.
      </div>
    </div>
  )
}
