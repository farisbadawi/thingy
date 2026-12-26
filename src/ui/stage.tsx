// The stage: finds every named part of a live scene, puts a ring on it, and prints a label when you point at one.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { calm } from '../lib'

type Box = { x: number; y: number; w: number; h: number }
type Spot = Box & { id: string; rx: number; ry: number; at: string }
const ANCHORS: Record<string, [number, number]> = { t: [0.5, 0], r: [1, 0.5], l: [0, 0.5], b: [0.5, 1], tr: [1, 0], tl: [0, 0], br: [1, 1], bl: [0, 1], c: [0.5, 0.5], t1: [0.25, 0], t3: [0.75, 0], b1: [0.25, 1], b3: [0.75, 1] }
const OTHER: Record<string, string> = { l: 'r', r: 'l', t: 'b', b: 't', tl: 'tr', tr: 'tl', bl: 'br', br: 'bl' }
const ORDER = Object.keys(ANCHORS)
const GAP = 25
/** Scrolling or clipping boxes a part sits in. A part scrolled out of one is not on screen. */
let clips = new WeakMap<Element, Element[]>()
/** The halfway point along a drawn line, so its ring sits on the line and not in the middle of its box. */
const midOf = (el: Element, R: DOMRect, k: number): [number, number] | undefined => {
  if (!(el instanceof SVGPathElement) || (el as unknown as HTMLElement).dataset.at !== 'c') return
  const m = el.getScreenCTM()
  const p = el.getPointAtLength(el.getTotalLength() / 2)
  return m ? [(p.x * m.a + p.y * m.c + m.e - R.left) / k, (p.x * m.b + p.y * m.d + m.f - R.top) / k] : undefined
}
const clipsOf = (el: Element) => {
  let list = clips.get(el)
  if (list) return list
  list = []
  for (let q = el.parentElement; q && !q.classList.contains('scene'); q = q.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(q).overflow)) list.push(q)
  clips.set(el, list)
  return list
}

export type StageProps = {
  names: Record<string, string>
  sel: string | null
  onSel: (id: string) => void
  onPin?: (id: string | null) => void
  pinned?: boolean
  seen?: Set<string>
  /** Quiz mode hides every ring and label and reports what was clicked. */
  quiz?: { pick: (id: string) => void; right?: string | null; wrong?: string | null }
  children: ReactNode
  className?: string
}

export function Stage({ names, sel, onSel, onPin, pinned, seen, quiz, children, className = '' }: StageProps) {
  const wrap = useRef<HTMLDivElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const [spots, setSpots] = useState<Spot[]>([])
  const [size, setSize] = useState({ w: 0, h: 0 })
  const last = useRef<Record<string, string>>({})

  const measure = useCallback(() => {
    const root = wrap.current
    if (!root || !scene.current) return
    const R = root.getBoundingClientRect()
    if (!R.width) return
    const k = R.width / root.offsetWidth
    const found = new Map<string, Box & { at?: string; mid?: [number, number]; bare: boolean }>()
    for (const el of scene.current.querySelectorAll<HTMLElement>('[data-w]')) {
      const id = el.dataset.w!
      if (found.has(id) || !names[id] || !(el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true } as CheckVisibilityOptions) ?? true)) continue
      const r = el.getBoundingClientRect()
      if (r.width + r.height < 2) continue
      let [x0, y0, x1, y1] = [r.left, r.top, r.right, r.bottom]
      for (const q of clipsOf(el)) {
        const c = q.getBoundingClientRect()
        ;[x0, y0, x1, y1] = [Math.max(x0, c.left), Math.max(y0, c.top), Math.min(x1, c.right), Math.min(y1, c.bottom)]
      }
      if (x1 - x0 < Math.min(6, r.width) || y1 - y0 < Math.min(6, r.height)) continue
      found.set(id, { x: (x0 - R.left) / k, y: (y0 - R.top) / k, w: (x1 - x0) / k, h: (y1 - y0) / k, at: el.dataset.at, mid: midOf(el, R, k), bare: bareOf(el) })
    }
    const W = root.offsetWidth
    const H = root.offsetHeight
    const placed: Spot[] = []
    // Small parts choose first, because large ones have more free edge to sit on.
    for (const [id, b] of [...found].sort((p, q) => p[1].w * p[1].h - q[1].w * q[1].h)) {
      const order = [...new Set([last.current[id], b.at, OTHER[b.at ?? ''], ...ORDER].filter(Boolean) as string[])]
      if (b.at && last.current[id] === undefined) order.sort((x, y) => +(y === b.at) - +(x === b.at))
      let best: Spot | null = null
      let far = -Infinity
      for (const at of order) {
        const [ax, ay] = ANCHORS[at] ?? ANCHORS.t
        // On something as small as a word, sit just outside it so the ring never hides a letter.
        const out = (small: boolean, a: number, by: number) => (small ? (a === 1 ? by : a === 0 ? -by : 0) : 0)
        const [rx, ry] = at === 'c' && b.mid ? b.mid : [b.x + b.w * ax + out(b.h < 34 || (b.bare && b.h < 60), ax, 12), b.y + b.h * ay + out(b.w < 34 || (b.h < 26 && ax > 0 && ax < 1), ay, 10)]
        const inside = rx > 9 && ry > 9 && rx < W - 9 && ry < H - 9
        const d = Math.min(...placed.map((p) => Math.hypot(p.rx - rx, p.ry - ry)), 999) - (inside ? 0 : 500)
        if (d > far) ((far = d), (best = { ...b, id, rx, ry, at }))
        if (d >= GAP) break
      }
      last.current[id] = best!.at
      placed.push(best!)
    }
    setSize((s) => (s.w === W && s.h === H ? s : { w: W, h: H }))
    setSpots((old) => (same(old, placed) ? old : placed))
  }, [names])

  useLayoutEffect(() => {
    last.current = {}
    measure()
  }, [measure])
  useEffect(() => {
    let raf = 0
    let until = 0
    // Follow parts that are moving: measure on every frame for a moment after anything changes.
    const run = () => {
      measure()
      raf = performance.now() < until ? requestAnimationFrame(run) : 0
    }
    const stir = (e?: unknown) => {
      if (Array.isArray(e)) clips = new WeakMap()
      until = performance.now() + 420
      raf ||= requestAnimationFrame(run)
    }
    const ro = new ResizeObserver(stir)
    ro.observe(wrap.current!)
    const mo = new MutationObserver(stir)
    mo.observe(scene.current!, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'class', 'hidden', 'data-w', 'data-on', 'cx', 'cy', 'd', 'x', 'y', 'transform'], characterData: true })
    const s = scene.current!
    s.addEventListener('transitionend', stir)
    s.addEventListener('scroll', stir, true)
    s.addEventListener('animationend', stir)
    document.fonts?.ready.then(stir)
    stir()
    // Some scenes move all the time (a game, a turning cube), so check slowly even when nothing seems to change.
    const slow = setInterval(() => raf || document.hidden || measure(), 240)
    return () => (clearInterval(slow), cancelAnimationFrame(raf), ro.disconnect(), mo.disconnect(), s.removeEventListener('transitionend', stir), s.removeEventListener('scroll', stir, true))
  }, [measure])

  // Picked from the list: bring the part into view inside its own scrolling box, without moving the page.
  useEffect(() => {
    const el = sel && scene.current?.querySelector<HTMLElement>(`[data-w="${sel}"]`)
    if (!el || quiz) return
    for (const q of clipsOf(el).filter((q) => /auto|scroll/.test(getComputedStyle(q).overflow))) {
      const [a, b] = [el.getBoundingClientRect(), q.getBoundingClientRect()]
      if (a.bottom > b.bottom - 8 || a.top < b.top + 8) q.scrollBy({ top: a.height > b.height ? a.top - b.top - 40 : a.top + a.height / 2 - b.top - b.height / 2, behavior: calm() ? 'instant' : 'smooth' })
      if (a.right > b.right || a.left < b.left) q.scrollBy({ left: a.left + a.width / 2 - b.left - b.width / 2, behavior: calm() ? 'instant' : 'smooth' })
    }
  }, [sel, quiz])

  // Pointing at a part opens it after a short pause, so crossing the stage on the way to the Copy button changes nothing.
  const wait = useRef(0)
  const part = (t: EventTarget) => (t as Element).closest?.<HTMLElement>('[data-w], [data-ring]')
  const idOf = (t: EventTarget) => {
    const el = part(t)
    const id = el?.dataset.ring ?? el?.dataset.w
    return id && names[id] ? id : null
  }
  const now = spots.find((s) => s.id === sel)
  const answer = quiz?.right ? spots.find((s) => s.id === quiz.right) : null
  const miss = quiz?.wrong ? spots.find((s) => s.id === quiz.wrong) : null

  return (
    <div
      ref={wrap}
      className={`stage ${quiz ? 'quiz ' : ''}${className}`}
      onPointerOver={(e) => {
        if (quiz || pinned || e.pointerType !== 'mouse') return
        const id = idOf(e.target)
        clearTimeout(wait.current)
        if (id && id !== sel) wait.current = window.setTimeout(() => onSel(id), sel ? 70 : 0)
      }}
      onPointerLeave={() => clearTimeout(wait.current)}
      onClick={(e) => {
        const id = idOf(e.target)
        if (quiz) return void (id && quiz.pick(id))
        clearTimeout(wait.current)
        if (!id) return onPin?.(null)
        onSel(id)
        onPin?.(pinned && id === sel && (e.target as Element).closest('[data-ring]') ? null : id)
      }}
    >
      <div className="scene" ref={scene}>
        {children}
      </div>
      <div className="over">
        {!quiz && now && <Halo b={now} />}
        {answer && <Halo b={answer} tone="right" />}
        {miss && <Halo b={miss} tone="wrong" />}
        {!quiz &&
          spots.map((s) => (
            <button
              key={s.id}
              data-ring={s.id}
              className={`ring ${s.id === sel ? 'on' : ''} ${seen?.has(s.id) ? 'seen' : ''}`}
              style={{ transform: `translate(${s.rx}px, ${s.ry}px)` }}
              aria-label={names[s.id]}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && onSel(s.id)}
            />
          ))}
        {!quiz && now && <Tape key={now.id} spot={now} size={size} name={names[now.id]} pinned={pinned} />}
        {answer && <Tape key={answer.id + 'a'} spot={answer} size={size} name={names[answer.id]} />}
      </div>
    </div>
  )
}
const bares = new WeakMap<Element, boolean>()
/** True for plain text and rows with no box of their own, where a ring on the edge would cover a letter. */
const bareOf = (el: Element) => {
  if (!bares.has(el)) {
    const s = getComputedStyle(el)
    bares.set(el, el instanceof HTMLElement && /, 0\)$|transparent/.test(s.backgroundColor) && s.boxShadow === 'none' && s.borderTopWidth === '0px')
  }
  return bares.get(el)!
}
const same = (a: Spot[], b: Spot[]) => a.length === b.length && a.every((s, i) => s.id === b[i].id && Math.abs(s.rx - b[i].rx) < 0.3 && Math.abs(s.ry - b[i].ry) < 0.3 && Math.abs(s.w - b[i].w) < 0.3 && Math.abs(s.h - b[i].h) < 0.3)

function Halo({ b, tone = '' }: { b: Box; tone?: string }) {
  const pad = 5
  return <div className={'halo ' + tone} style={{ transform: `translate(${b.x - pad}px, ${b.y - pad}px)`, width: b.w + pad * 2, height: b.h + pad * 2 }} />
}

function Tape({ spot, size, name, pinned }: { spot: Spot; size: { w: number; h: number }; name: string; pinned?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(name.length * 11 + 28)
  useLayoutEffect(() => setW(ref.current!.offsetWidth), [name])
  const tilt = useMemo(() => (([...name].reduce((s, c) => s + c.charCodeAt(0), 0) % 5) - 2) * 0.55, [name])
  const H = 36
  const [top, bottom] = [spot.y - 5, spot.y + spot.h + 5]
  // Above the part if there is room, else below it, else just inside its top edge.
  const up = top - H - 14 > 4
  const down = bottom + H + 14 < size.h - 4
  const y = up ? top - H - 14 : down ? bottom + 14 : Math.max(8, spot.ry + 18)
  const x = Math.max(8, Math.min(size.w - w - 8, spot.rx - Math.min(26, w / 3)))
  const [a, b] = y > spot.ry ? [spot.ry + 7, y + 4] : [y + H - 4, spot.ry - 7]
  return (
    <>
      {b > a && <i className="stem" style={{ left: spot.rx - 1, top: a, height: b - a } as CSSProperties} />}
      <div className={'tape' + (pinned ? ' pinned' : '')} ref={ref} style={{ left: x, top: y, '--tilt': tilt + 'deg' } as CSSProperties}>
        <span>{name}</span>
      </div>
    </>
  )
}
