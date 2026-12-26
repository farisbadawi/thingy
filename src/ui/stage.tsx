// The stage. Point at a part of the live scene and it is outlined and named. Click it and it stays, and its card opens.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { calm, tap } from '../lib'

const CONTROL = 'button, input, select, textarea, label, a, [role=button], [role=switch], [role=slider], [draggable=true]'
const area = (e: Element) => {
  const r = e.getBoundingClientRect()
  return r.width * r.height
}
/** The part under the pointer. A control that only sits inside a much bigger part is there to be used, so it names nothing. */
export function partAt(t: EventTarget | null, names: Record<string, string>): HTMLElement | null {
  let el = (t as Element | null)?.closest?.<HTMLElement>('[data-w]') ?? null
  while (el && !names[el.dataset.w!]) el = el.parentElement?.closest<HTMLElement>('[data-w]') ?? null
  const ctl = (t as Element | null)?.closest?.(CONTROL)
  if (el && ctl && el !== ctl && el.contains(ctl) && area(el) > area(ctl) * 5) return null
  return el
}
const seen = (e: Element) => e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true } as CheckVisibilityOptions) ?? true
const clipsOf = (el: Element) => {
  const list: Element[] = []
  for (let q = el.parentElement; q && !q.classList.contains('scene'); q = q.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(q).overflow)) list.push(q)
  return list
}

export type StageProps = {
  names: Record<string, string>
  sel: string | null
  onSel?: (id: string) => void
  /** Outlined from outside, for example while the pointer is on its name in the list. */
  peek?: string | null
  onPeek?: (id: string | null) => void
  /** Quiz mode outlines without naming, and reports what was clicked, innermost part first. */
  quiz?: { pick: (ids: string[]) => void; right?: string | null; wrong?: string | null }
  /** The tallest this scene gets when you use it, at desktop and phone width. The space is kept free from the start. */
  room?: number[]
  /** Pointing and clicking name nothing. For pictures that are only looked at. */
  locked?: boolean
  children: ReactNode
  className?: string
}

export function Stage({ names, sel, onSel, peek, onPeek, quiz, room, locked, children, className = '' }: StageProps) {
  const wrap = useRef<HTMLDivElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const [over, setOver] = useState<string | null>(null)
  const hot = over ?? peek ?? null

  // Centre the scene once. After that it only ever grows downwards, so nothing slides when its content changes.
  useLayoutEffect(() => {
    const [s, root] = [scene.current!, wrap.current!]
    const settle = () => {
      if (!s.isConnected) return
      const inner = s.firstElementChild as HTMLElement | null
      if (!inner) return
      s.style.paddingTop = s.style.paddingBottom = s.style.minHeight = ''
      const { paddingTop, paddingBottom } = getComputedStyle(s)
      const pad = parseFloat(paddingTop)
      const phone = window.innerWidth < 861
      const now = inner.getBoundingClientRect().height
      // On a phone a very tall reserve would look like an empty page, so it has a limit.
      const tall = Math.max(now, Math.min(room?.[phone ? 1 : 0] ?? 0, phone ? now + 260 : Infinity))
      // A scene that almost fits gives up some of its edge, so it does not have to scroll.
      const free = root.clientHeight - tall
      const top = Math.round(Math.max(Math.min(pad, free < 80 ? 34 : 40), free / 2))
      const low = Math.min(parseFloat(paddingBottom), Math.max(10, free - top))
      s.style.paddingTop = top + 'px'
      s.style.paddingBottom = low + 'px'
      s.style.minHeight = top + tall + low + 'px'
    }
    settle()
    let width = window.innerWidth
    let height = window.innerHeight
    const again = () => {
      // Phones change height while scrolling, when the address bar hides. That is not a new layout.
      if (window.innerWidth === width && (width < 861 || window.innerHeight === height)) return
      ;[width, height] = [window.innerWidth, window.innerHeight]
      settle()
    }
    window.addEventListener('resize', again)
    void document.fonts?.ready.then(settle)
    return () => window.removeEventListener('resize', again)
  }, [room])

  // Picked from the list: bring the part into view inside its own scrolling box, without moving the page.
  useEffect(() => {
    if (!sel || quiz) return
    const t = setTimeout(() => {
      const el = scene.current?.querySelector<HTMLElement>(`[data-w="${sel}"]`)
      if (!el) return
      for (const q of clipsOf(el).filter((q) => /auto|scroll/.test(getComputedStyle(q).overflow))) {
        const [a, b] = [el.getBoundingClientRect(), q.getBoundingClientRect()]
        const behavior = calm() ? 'instant' : 'smooth'
        // The scene is shown a little enlarged, and scrolling counts in its own, smaller pixels.
        const z = b.width / (q as HTMLElement).offsetWidth || 1
        if (a.bottom > b.bottom - 8 || a.top < b.top + 8) q.scrollBy({ top: (a.height > b.height ? a.top - b.top - 40 : a.top + a.height / 2 - b.top - b.height / 2) / z, behavior })
        if (a.right > b.right + 1 || a.left < b.left - 1) q.scrollBy({ left: (a.left + a.width / 2 - b.left - b.width / 2) / z, behavior })
      }
    }, 30)
    return () => clearTimeout(t)
  }, [sel, quiz])

  // The scene has read the press by now, because children come first. The next pick may come from the list.
  useEffect(() => void (tap.id = null), [sel])

  const point = (id: string | null) => {
    setOver(id)
    onPeek?.(id)
  }
  const marks: [string, string, string?][] = quiz
    ? [...(over && over !== quiz.right && over !== quiz.wrong ? [[over, 'hover'] as [string, string]] : []), ...(quiz.wrong ? [[quiz.wrong, 'wrong', names[quiz.wrong]] as [string, string, string]] : []), ...(quiz.right ? [[quiz.right, 'right', names[quiz.right]] as [string, string, string]] : [])]
    : [...(sel ? [[sel, 'on', names[sel]] as [string, string, string]] : []), ...(hot && hot !== sel ? [[hot, 'hover', names[hot]] as [string, string, string]] : [])]

  return (
    <div
      ref={wrap}
      className={`stage ${quiz ? 'quiz ' : ''}${className}`}
      onPointerOver={(e) => !locked && e.pointerType === 'mouse' && point(partAt(e.target, names)?.dataset.w ?? null)}
      onPointerLeave={() => point(null)}
      onClick={(e) => {
        const el = locked ? null : partAt(e.target, names)
        if (!el) return
        if (!quiz) {
          const id = el.dataset.w!
          if (id !== sel) (tap.id = id), (tap.ctl = !!(e.target as Element).closest(CONTROL))
          return onSel?.(id)
        }
        const up: string[] = []
        for (let q: HTMLElement | null | undefined = el; q; q = q.parentElement?.closest<HTMLElement>('[data-w]')) up.push(q.dataset.w!)
        quiz.pick(up)
      }}
    >
      <div className="scene" ref={scene}>
        {children}
      </div>
      <div className="over" aria-hidden="true">
        {marks.map(([id, kind, name]) => (
          <Mark key={kind + id} id={id} kind={kind} name={name} />
        ))}
      </div>
    </div>
  )
}

type Box = [left: number, top: number, right: number, bottom: number, weight: number]
/** Everything a name tag should not cover, words above all. */
function busy(scene: Element): Box[] {
  const out: Box[] = []
  const add = (r: DOMRect, k: number) => r.width > 1 && r.height > 1 && out.push([r.left, r.top, r.right, r.bottom, k])
  const walk = document.createTreeWalker(scene, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  while (walk.nextNode()) {
    if (!walk.currentNode.nodeValue!.trim()) continue
    range.selectNodeContents(walk.currentNode)
    for (const r of range.getClientRects()) add(r, 3)
  }
  scene.querySelectorAll('button, input, select, textarea, svg').forEach((e) => add(e.getBoundingClientRect(), 1))
  return out
}
const SIDES = ['up', 'up-r', 'down', 'down-r'] as const

/** An outline with a name on it. It is placed on every frame straight from the part itself, so it never trails behind. */
function Mark({ id, kind, name }: { id: string; kind: string; name?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const tag = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const mark = box.current!
    const root = mark.closest<HTMLElement>('.stage')!
    const inside = root.querySelector('.scene')!
    let el: HTMLElement | null = null
    let clips: Element[] = []
    let raf = 0
    let was = ''
    let wide = 0
    let side = ''
    const find = () => {
      if (el?.isConnected && el.dataset.w === id && seen(el)) return el
      el?.removeAttribute('data-hot')
      el = [...inside.querySelectorAll<HTMLElement>(`[data-w="${id}"]`)].find((e) => seen(e) && e.getBoundingClientRect().width + e.getBoundingClientRect().height > 1) ?? null
      side = ''
      if (el) ((clips = clipsOf(el)), el.setAttribute('data-hot', kind))
      return el
    }
    const place = () => {
      raf = requestAnimationFrame(place)
      const e = find()
      const R = root.getBoundingClientRect()
      let next = 'none'
      if (e) {
        const r = e.getBoundingClientRect()
        let [x0, y0, x1, y1] = [r.left, r.top, r.right, r.bottom]
        for (const c of clips) {
          const q = c.getBoundingClientRect()
          ;[x0, y0, x1, y1] = [Math.max(x0, q.left), Math.max(y0, q.top), Math.min(x1, q.right), Math.min(y1, q.bottom)]
        }
        if (x1 - x0 >= Math.min(4, r.width) && y1 - y0 >= Math.min(4, r.height)) {
          if (e instanceof SVGPathElement && (e as unknown as HTMLElement).dataset.at === 'c') {
            // A line gets a small box halfway along it. The line itself lights up too.
            const m = (e as SVGPathElement).getScreenCTM()!
            const p = (e as SVGPathElement).getPointAtLength((e as SVGPathElement).getTotalLength() / 2)
            const [cx, cy] = [p.x * m.a + p.y * m.c + m.e, p.x * m.b + p.y * m.d + m.f]
            ;[x0, y0, x1, y1] = [cx - 9, cy - 9, cx + 9, cy + 9]
          }
          const pad = Math.min(x1 - x0, y1 - y0) < 60 ? 4 : 1
          const [x, y, w, h] = [x0 - R.left + root.scrollLeft - pad, y0 - R.top + root.scrollTop - pad, x1 - x0 + pad * 2, y1 - y0 + pad * 2]
          next = [x, y, w, h].map((v) => v.toFixed(1)).join()
          if (next !== was) {
            mark.style.transform = `translate(${x}px, ${y}px)`
            mark.style.width = w + 'px'
            mark.style.height = h + 'px'
            if (tag.current) {
              wide ||= tag.current.offsetWidth
              const left = (s: string) => Math.round(Math.max(6 - x, Math.min(s.endsWith('-r') ? w + 2 - wide : -2, root.clientWidth - 8 - wide - x)))
              const fits = (s: string) => (s[0] === 'u' ? y - root.scrollTop > 34 : y + h + 34 < root.scrollTop + root.clientHeight)
              // Chosen once per part, where it covers the least. After that it stays put while there is room.
              if (!side || side === 'in' || !fits(side)) {
                const near = busy(inside)
                const cost = (s: string, i: number) => {
                  const [a, b] = [x + left(s) + R.left - root.scrollLeft, (s[0] === 'u' ? y - 30 : y + h + 1) + R.top - root.scrollTop]
                  return near.reduce((n, [l, t, r, u, k]) => n + k * Math.max(0, Math.min(a + wide, r) - Math.max(a, l)) * Math.max(0, Math.min(b + 29, u) - Math.max(b, t)), i * 60)
                }
                side = SIDES.map((s, i) => [s, fits(s) ? cost(s, i) : Infinity] as const).reduce((a, b) => (b[1] < a[1] ? b : a), ['in', Infinity] as readonly [string, number])[0]
              }
              tag.current.dataset.side = side
              tag.current.style.left = left(side) + 'px'
            }
          }
        }
      }
      if (next !== was) mark.style.visibility = next === 'none' ? 'hidden' : 'visible'
      was = next
    }
    place()
    void document.fonts?.ready.then(() => ((wide = 0), (side = ''), (was = '')))
    return () => {
      cancelAnimationFrame(raf)
      if (el?.getAttribute('data-hot') === kind) el.removeAttribute('data-hot')
    }
  }, [id, kind])
  return (
    <div className={'mark ' + kind} ref={box}>
      {name && <b ref={tag}>{name}</b>}
    </div>
  )
}
