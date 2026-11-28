import { useEffect, useRef } from 'react'
import { Drawer } from 'vaul'
import { work, type CaseStudy } from './content'
import { CaseBody, closeCase, useCaseNav } from './case'

/** Mobile: a native-feeling bottom sheet you can swipe down to close. */
export default function CaseSheet({ study, open }: { study: CaseStudy; open: boolean }) {
  const { idx, next } = useCaseNav(study)
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 })
  }, [study])
  return (
    <Drawer.Root open={open} onOpenChange={(o) => !o && closeCase()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 flex h-[92dvh] flex-col rounded-t-2xl border-t border-line bg-bg outline-none">
          <div className="flex shrink-0 items-center justify-between px-5 pb-2 pt-3">
            <span className="font-mono text-[11px] text-faint">
              {String(idx + 1).padStart(2, '0')}/{String(work.length).padStart(2, '0')}
            </span>
            <span className="h-1.5 w-10 rounded-full bg-line" aria-hidden />
            <button onClick={closeCase} className="font-mono text-[11px] text-muted" aria-label="Close case study">
              close ✕
            </button>
          </div>
          <Drawer.Description className="sr-only">{study.summary}</Drawer.Description>
          <div ref={scroller} className="flex-1 overflow-y-auto overscroll-contain">
            <CaseBody study={study} next={next} title={<Drawer.Title className="mt-3 text-[1.7rem] font-semibold leading-tight tracking-tight text-balance">{study.title}</Drawer.Title>} />
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}

