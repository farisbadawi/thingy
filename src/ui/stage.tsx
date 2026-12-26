// The stage. It is either a picture to learn from or a thing to use, never both at once.
// As a picture, a clear sheet lies on top: pointing names a part, clicking picks it, and nothing in the scene reacts.
// Live, the sheet is gone and the scene works like the real thing, with no names in the way.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { calm } from '../lib'

/** The innermost named part around an element. */
export function partAt(t: EventTarget | null, names: Record<string, string>): HTMLElement | null {
  let el = (t as Element | null)?.closest?.<HTMLElement>('[data-w]') ?? null
  while (el && !names[el.dataset.w!]) el = el.parentElement?.closest<HTMLElement>('[data-w]') ?? null
  return el
}
const seen = (e: Element) => e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true } as CheckVisibilityOptions) ?? true
const clipsOf = (el: Element) => {
  const list: Element[] = []
  for (let q = el.parentElement; q && !q.classList.contains('scene'); q = q.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(q).overflow)) list.push(q)
  return list
}

/** What is left of a part after the scrolling boxes around it have cut it off. */
const cut = (el: Element, clips: Element[]) => {
  const r = el.getBoundingClientRect()
  let [x0, y0, x1, y1] = [r.left, r.top, r.right, r.bottom]
  for (const c of clips) {
    const q = c.getBoundingClientRect()
    ;[x0, y0, x1, y1] = [Math.max(x0, q.left), Math.max(y0, q.top), Math.min(x1, q.right), Math.min(y1, q.bottom)]
  }
  return { x0, y0, x1, y1, ok: x1 - x0 >= Math.min(4, r.width) && y1 - y0 >= Math.min(4, r.height) && r.width + r.height > 1 }
}
/** The parts a person can see and click right now. A part that is still fading in counts: it is about to be there. */
export function shownParts(root: Element | null): Set<string> {
  const out = new Set<string>()
  root?.querySelectorAll<HTMLElement>('.scene [data-w]').forEach((e) => {
    if (out.has(e.dataset.w!) || !e.checkVisibility({ visibilityProperty: true } as CheckVisibilityOptions)) return
    for (let q: Element | null = e; q && !q.classList.contains('scene'); q = q.parentElement) if (getComputedStyle(q).opacity === '0' && !q.getAnimations().length) return
    if (cut(e, clipsOf(e)).ok) out.add(e.dataset.w!)
  })
  return out
}

/** Parts that are hard to hit: thin lines, and outlines that let the pointer through. */
function slim(e: HTMLElement | SVGElement, x: number, y: number): number {
  const r = e.getBoundingClientRect()
  const by = 9
  if (x < r.left - by || x > r.right + by || y < r.top - by || y > r.bottom + by) return 0
  const line = e instanceof SVGGeometryElement && ((e as unknown as HTMLElement).dataset.at === 'c' || getComputedStyle(e).fill === 'none' || Math.min(r.width, r.height) < 3)
  if (!line && Math.min(r.width, r.height) > 12 && getComputedStyle(e).pointerEvents !== 'none') return 0
  if (line) {
    const [m, n] = [e.getScreenCTM(), e.getTotalLength()]
    if (!m || !Array.from({ length: 41 }, (_, i) => e.getPointAtLength((n * i) / 40)).some((p) => Math.hypot(p.x * m.a + p.y * m.c + m.e - x, p.x * m.b + p.y * m.d + m.f - y) < Math.max(by, (n * Math.abs(m.a)) / 80))) return 0
  }
  return r.width * r.height + 1
}
const AROUND = [[-8, 0], [8, 0], [0, -8], [0, 8], [-6, -6], [6, -6], [-6, 6], [6, 6]]
/**
 * The parts at a spot. The first is the one a person means there.
 * With `wide`, parts that were only just missed come after it, so a test can be kind about a few pixels.
 */
export function partsAt(scene: Element, names: Record<string, string>, x: number, y: number, wide = false): HTMLElement[] {
  const under = (x: number, y: number) => partAt(document.elementsFromPoint(x, y).find((q) => scene.contains(q)) ?? null, names)
  const top = under(x, y)
  const all = [...scene.querySelectorAll<HTMLElement>('[data-w]')].filter((e) => names[e.dataset.w!])
  const by = (size: (e: HTMLElement) => number) =>
    all
      .map((e) => [e, e === top ? 0 : size(e)] as const)
      .filter(([e, n]) => n && seen(e) && cut(e, clipsOf(e)).ok)
      .sort((a, b) => a[1] - b[1])
      .map(([e]) => e)
  const near = by((e) => slim(e, x, y))
  // Nothing named right here, for example in the gap between two dots of one group: the smallest part around it is meant.
  const inside = () => by((e) => (({ x0, y0, x1, y1 }) => (x >= x0 && x <= x1 && y >= y0 && y <= y1 ? (x1 - x0) * (y1 - y0) + 1 : 0))(cut(e, clipsOf(e))))[0]
  const first = near.find((e) => !top || top.contains(e)) ?? top ?? inside()
  return [...new Set([first, ...(wide ? [top, ...near, ...AROUND.map(([a, b]) => under(x + a, y + b))] : [])])].filter((e) => !!e)
}
const chain = (els: HTMLElement[]) => {
  const ids: string[] = []
  for (const one of els) for (let q: HTMLElement | null | undefined = one; q; q = q.parentElement?.closest<HTMLElement>('[data-w]')) ids.push(q.dataset.w!)
  return ids
}
/** The parts you can answer with by clicking what you see. They are on screen, big enough, and nothing lies over them. */
export function clickable(root: Element | null, names: Record<string, string>): Set<string> {
  const out = new Set<string>()
  const scene = root?.querySelector('.scene')
  if (!scene) return out
  for (const id of shownParts(root)) {
    if (!names[id]) continue
    for (const e of scene.querySelectorAll<HTMLElement>(`[data-w="${id}"]`)) {
      const [r, { x0, y0, x1, y1, ok }] = [e.getBoundingClientRect(), cut(e, clipsOf(e))]
      if (!ok || x1 - x0 < Math.min(24, r.width) || y1 - y0 < Math.min(24, r.height)) continue
      const spots = [0.5, 0.2, 0.8].flatMap((a) => [0.5, 0.2, 0.8].map((b) => [x0 + (x1 - x0) * a, y0 + (y1 - y0) * b]))
      // Below the fold of a phone nothing can be measured, and nothing speaks against it either.
      const near = spots.filter(([x, y]) => x > 0 && y > 0 && x < innerWidth && y < innerHeight)
      if (near.length < 2 || near.filter(([x, y]) => chain(partsAt(scene, names, x, y, true)).includes(id)).length > 1) out.add(id)
    }
  }
  return out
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
  /** The word a button without a part of its own stands for, such as a tab. Clicking it opens that word. */
  meant?: (control: Element) => string | null
  onMeant?: (id: string) => void
  /** A click that hit nothing with a name, and whether it was on something you can press. */
  onNone?: (control: boolean) => void
  /** The tallest this scene gets when you use it, at desktop and phone width. The space is kept free from the start. */
  room?: number[]
  /** The scene works like the real thing. Nothing is named, and `onUse` tells which part was just used. */
  live?: boolean
  onUse?: (id: string) => void
  /** Pointing and clicking name nothing. For pictures that are only looked at. */
  locked?: boolean
  children: ReactNode
  className?: string
}

export function Stage({ names, sel, onSel, peek, onPeek, quiz, meant, onMeant, onNone, room, live, onUse, locked, children, className = '' }: StageProps) {
  const wrap = useRef<HTMLDivElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const [over, setOver] = useState<string | null>(null)
  const hot = over ?? peek ?? null
  const mine = useRef<string | null>(null)
  const lit = useRef<HTMLElement | null>(null)
  const [tab, setTab] = useState(false)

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
    // Picked in the picture: it is in view already, and the picture must hold still.
    const own = mine.current === sel
    mine.current = null
    if (!sel || quiz || live || own) return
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
  }, [sel, quiz, live])

  const point = (id: string | null) => {
    setOver(id)
    onPeek?.(id)
  }
  const at = (e: { clientX: number; clientY: number }, wide = false) => (locked ? [] : partsAt(scene.current!, names, e.clientX, e.clientY, wide))
  /** A button at this spot that no named part contains. */
  const control = (e: { clientX: number; clientY: number }) => {
    const q = document.elementsFromPoint(e.clientX, e.clientY).find((q) => scene.current?.contains(q)) ?? null
    return partAt(q, names) ? null : (q?.closest<HTMLElement>('button, a, label, summary, input, [role=button]') ?? null)
  }
  const choose = (els: HTMLElement[], button: HTMLElement | null) => {
    if (locked) return
    const id = button && !quiz ? meant?.(button) : null
    if (id) return onMeant?.(id)
    if (!els.length || (button && !quiz)) return onNone?.(!!button)
    if (quiz) return quiz.pick(chain(els))
    mine.current = els[0].dataset.w!
    onSel?.(mine.current)
  }
  useEffect(() => void (live && setOver(null)), [live])
  // The sheet is in the way of inner scrolling boxes, so it passes the wheel on.
  const sheet = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const s = sheet.current
    if (!s) return
    const wheel = (e: WheelEvent) => {
      const by = e.deltaY
      if (!by || e.ctrlKey) return
      for (let q = document.elementsFromPoint(e.clientX, e.clientY).find((x) => scene.current?.contains(x)); q && q !== scene.current; q = q.parentElement ?? undefined) {
        if (q.scrollHeight <= q.clientHeight + 1 || !/auto|scroll/.test(getComputedStyle(q).overflowY)) continue
        if (by > 0 ? q.scrollTop + q.clientHeight >= q.scrollHeight - 1 : q.scrollTop <= 0) continue
        e.preventDefault()
        return void q.scrollBy({ top: by, behavior: 'instant' })
      }
    }
    s.addEventListener('wheel', wheel, { passive: false })
    return () => s.removeEventListener('wheel', wheel)
  }, [live])

  const marks: [string, string, string?][] = live
    ? []
    : quiz
      ? [...(over && over !== quiz.right && over !== quiz.wrong ? [[over, 'hover'] as [string, string]] : []), ...(quiz.wrong ? [[quiz.wrong, 'wrong', names[quiz.wrong]] as [string, string, string]] : []), ...(quiz.right ? [[quiz.right, 'right', names[quiz.right]] as [string, string, string]] : [])]
      : [...(sel ? [[sel, 'on', names[sel]] as [string, string, string]] : []), ...(hot && hot !== sel ? [[hot, 'hover', names[hot]] as [string, string, string]] : [])]

  return (
    <div ref={wrap} className={`stage ${quiz ? 'quiz ' : ''}${live ? 'live-on ' : ''}${className}`}>
      <div
        className="scene"
        ref={scene}
        onClickCapture={(e) => {
          if (live) {
            const id = partAt(e.target, names)?.dataset.w
            return id && onUse?.(id)
          }
          // Only the keyboard gets here, because the sheet catches the pointer.
          e.preventDefault()
          e.stopPropagation()
          const el = partAt(e.target, names)
          choose(el ? [el] : [], el ? null : (e.target as Element).closest<HTMLElement>('button, a, label, summary, input, [role=button]'))
        }}
        onInputCapture={(e) => {
          const id = live && partAt(e.target, names)?.dataset.w
          if (id) onUse?.(id)
        }}
        onKeyDownCapture={(e) => {
          if (live || e.key === 'Tab' || ((e.key === 'Enter' || e.key === ' ') && (e.target as Element).matches('button, a, summary'))) return
          e.preventDefault()
          e.stopPropagation()
        }}
      >
        {children}
      </div>
      {!live && (
        <div
          className={'glasspane' + (locked ? '' : over ? ' hit' : tab ? ' tab' : '')}
          ref={sheet}
          onPointerMove={(e) => {
            if (locked || e.pointerType !== 'mouse') return
            const b = quiz ? null : control(e)
            const to = b && meant?.(b) ? b : null
            if (to !== lit.current) (lit.current?.removeAttribute('data-lit'), to?.setAttribute('data-lit', ''), (lit.current = to), setTab(!!to))
            const id = b ? null : (at(e)[0]?.dataset.w ?? null)
            if (id !== over) point(id)
          }}
          onPointerLeave={() => (lit.current?.removeAttribute('data-lit'), (lit.current = null), setTab(false), point(null))}
          onClick={(e) => choose(at(e, !!quiz), control(e))}
        />
      )}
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
        let { x0, y0, x1, y1, ok } = cut(e, clips)
        if (ok) {
          const line = e instanceof SVGPathElement && (e as unknown as HTMLElement).dataset.at === 'c'
          mark.classList.toggle('line', line)
          if (line) {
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
