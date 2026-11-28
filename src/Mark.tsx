import { useEffect, useRef, type ReactNode } from 'react'
import { annotate } from 'rough-notation'
import type { RoughAnnotationType } from 'rough-notation/lib/model'

/** Hand-drawn annotation that sketches itself when scrolled into view and follows the theme accent. */
export function Mark({
  children,
  type = 'underline',
  delay = 0,
  padding = 4,
  strokeWidth = 2,
}: {
  children: ReactNode
  type?: RoughAnnotationType
  delay?: number
  padding?: number
  strokeWidth?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const color = () => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()
    let a: ReturnType<typeof annotate> | null = null
    let timer = 0

    const draw = (animate: boolean) => {
      a?.remove()
      a = annotate(el, { type, color: color(), padding, strokeWidth, animate, animationDuration: 900, iterations: 1, multiline: true })
      a.show()
    }

    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        timer = window.setTimeout(() => draw(!reduce), delay)
      },
      { threshold: 0.8 },
    )
    io.observe(el)

    // redraw (without animation) when the theme flips, so the stroke matches the new accent
    const mo = new MutationObserver(() => a && draw(false))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    // fonts can shift layout after first paint
    document.fonts?.ready.then(() => a && draw(false))

    return () => {
      io.disconnect()
      mo.disconnect()
      clearTimeout(timer)
      a?.remove()
    }
  }, [type, delay, padding, strokeWidth])

  return (
    <span ref={ref} className="relative">
      {children}
    </span>
  )
}
