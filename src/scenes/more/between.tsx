import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react'
import { ChevronLeft } from 'lucide-react'
import { Col, Phone, Pic, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'
import { calm } from '../../lib'

const KINDS = {
  cut: ['Hard cut', 'For tabs people switch all day.'],
  crossfade: ['Crossfade', 'For small changes in the same place.'],
  fadethrough: ['Fade through', 'For screens with nothing in common.'],
  push: ['Push', 'For going one step deeper, and back.'],
  slideover: ['Slide over', 'For a detail that covers the list.'],
  shared: ['Shared element', 'For a picture that opens up.'],
  zoom: ['Zoom', 'For opening something from its icon.'],
  modalp: ['Modal', 'For a short job, then back to where you were.'],
} as const
type Kind = keyof typeof KINDS
type Pose = { transform?: string; opacity?: number }
type Move = Record<'list' | 'photo' | 'hero' | 'rest' | 'thumb', [Pose, Pose]>
const PLACES = ['Fern gully', 'Salt lake', 'Three peaks', 'Low field', 'Old quarry', 'North bay']
const [W, H] = [224, 178]
const still: [Pose, Pose] = [{}, {}]
/** Where a small photo sits on the list, as a share of the big one it turns into. */
const from = (n: number) => ({ x: 12 + (n % 2) * 102, y: 52 + Math.floor(n / 2) * 108, s: 98 / W })
/** For each kind: how every layer looks with the photo closed, then open. */
const moves = (kind: Kind, n: number): Move => {
  const f = from(n)
  const grow = `translate(${f.x}px, ${f.y}px) scale(${f.s})`
  const m = (list: [Pose, Pose], photo: [Pose, Pose], more?: Partial<Move>): Move => ({ list, photo, hero: still, rest: still, thumb: still, ...more })
  if (kind === 'cut' || calm()) return m([{ opacity: 1 }, { opacity: 0 }], [{ opacity: 0 }, { opacity: 1 }])
  if (kind === 'crossfade') return m([{ opacity: 1 }, { opacity: 1 }], [{ opacity: 0 }, { opacity: 1 }])
  if (kind === 'fadethrough') return m([{ opacity: 1 }, { opacity: 0 }], [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }])
  if (kind === 'push') return m([{ transform: 'none' }, { transform: 'translateX(-100%)' }], [{ transform: 'translateX(100%)' }, { transform: 'none' }])
  if (kind === 'slideover') return m([{ opacity: 1 }, { opacity: 0.45 }], [{ transform: 'translateX(100%)' }, { transform: 'none' }])
  if (kind === 'modalp') return m([{ transform: 'none', opacity: 1 }, { transform: 'scale(.92)', opacity: 0.5 }], [{ transform: 'translateY(100%)' }, { transform: 'translateY(34px)' }])
  if (kind === 'zoom') return m([{ transform: 'none', opacity: 1 }, { transform: 'scale(1.12)', opacity: 0 }], [{ transform: grow, opacity: 0 }, { transform: 'none', opacity: 1 }])
  return m([{ opacity: 1 }, { opacity: 0 }], still, { hero: [{ transform: grow }, { transform: 'none' }], rest: [{ opacity: 0 }, { opacity: 1 }] })
}
const TIME: Partial<Record<Kind, number>> = { cut: 1, crossfade: 280, fadethrough: 340, shared: 440, zoom: 420 }
const EASE = 'cubic-bezier(.2,.9,.25,1)'
const name = (id: string, e: MouseEvent<HTMLElement>) => {
  const b = e.currentTarget
  b.dataset.w = id
  queueMicrotask(() => delete b.dataset.w)
}

export default function Between({ sel }: SceneProps) {
  const [kind, setKind] = useState<Kind>('shared')
  const [open, setOpen] = useState(false)
  const [n, setN] = useState(2)
  const [slow, setSlow] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const live = useRef<{ anims: Animation[]; kind: Kind } | null>(null)
  const pull = useRef<{ x: number; w: number; anims: Animation[]; p: number } | null>(null)
  const pressed = useRef(0)
  const [, settle] = useState(0)
  const end = () => (live.current?.anims.forEach((a) => a.cancel()), (live.current = null))
  useEffect(() => () => void end(), [])
  /** Builds the movement of every layer. The resting look lives in React, so a cancelled movement can never leave a mess. */
  const build = (k: Kind, i: number, to: boolean, ms: number, easing = EASE) =>
    Object.entries(moves(k, i)).flatMap(([part, [a, b]]) => {
      const els = [...(box.current?.querySelectorAll(`[data-part="${part}"]`) ?? [])]
      if (!Object.keys(a).length) return []
      const frames: Keyframe[] = to ? [a as Keyframe, b as Keyframe] : [b as Keyframe, a as Keyframe]
      if (k === 'fadethrough') frames.splice(1, 0, (part === 'list') === to ? { opacity: 0, offset: 0.36, ...(part === 'photo' && { transform: 'none' }) } : { opacity: 0, offset: 0.36, ...(part === 'photo' && { transform: 'scale(.92)' }) })
      if ((k === 'zoom' && part === 'photo') || (k === 'shared' && part === 'list')) frames.splice(1, 0, { opacity: to === (part === 'photo') ? 1 : 0, offset: to === (part === 'photo') ? 0.3 : 0.7 })
      return els.map((el) => el.animate(frames, { duration: ms * (slow ? 4 : 1), easing: k === 'fadethrough' ? 'ease-out' : easing, fill: 'both' }))
    })
  const go = (to: boolean, k = kind, i = n) => {
    if (live.current?.kind === k && i === n && to !== open) live.current.anims.forEach((a) => a.reverse())
    else {
      end()
      const anims = build(k, i, to, (TIME[k] ?? 400) * (to ? 1 : 0.82))
      const mine = (live.current = { anims, kind: k })
      Promise.all(anims.map((a) => a.finished)).then(() => live.current === mine && requestAnimationFrame(() => live.current === mine && (end(), settle((x) => x + 1))), () => {})
    }
    setKind(k)
    setN(i)
    setOpen(to)
  }
  // A word picked from the list opens the photo to show its part. A press in the scene does its own job.
  const peek = () => !open && performance.now() - pressed.current > 700 && go(true)
  const show = (k: Kind) => k !== kind && go(true, k)
  useWhen(sel, { ...Object.fromEntries(Object.keys(KINDS).map((k) => [k, () => show(k as Kind)])), swipeback: peek, reverse: peek })
  const swipe = (e: PointerEvent<HTMLElement>) => {
    const p = pull.current
    if (e.type === 'pointerdown') {
      e.currentTarget.setPointerCapture(e.pointerId)
      end()
      setKind('push')
      const anims = build('push', n, false, 320, 'linear')
      anims.forEach((a) => a.pause())
      pull.current = { x: e.clientX, w: box.current!.getBoundingClientRect().width, anims, p: 0 }
    } else if (p && e.type === 'pointermove') {
      p.p = Math.min(1, Math.max(0, (e.clientX - p.x) / p.w))
      p.anims.forEach((a) => (a.currentTime = p.p * 320 * (slow ? 4 : 1)))
    } else if (p) {
      pull.current = null
      const back = p.p > 0.33
      const mine = (live.current = { anims: p.anims, kind: 'push' })
      setOpen(!back)
      p.anims.forEach((a) => (back || p.p > 0 ? (a.updatePlaybackRate(back ? 1.3 : -1.3), a.play()) : a.cancel()))
      Promise.all(p.anims.map((a) => a.finished)).then(() => live.current === mine && requestAnimationFrame(() => live.current === mine && (end(), settle((x) => x + 1))), () => {})
    }
  }
  const m = moves(kind, n)
  const pose = (part: keyof Move): CSSProperties => m[part][open ? 1 : 0]
  const layer: CSSProperties = { position: 'absolute', inset: 0, transformOrigin: '0 0', background: 'var(--s1)' }
  return (
    <Row wrap g={22} j="center" onPointerDownCapture={() => (pressed.current = performance.now())} onClickCapture={() => (pressed.current = performance.now())} style={{ width: 'min(100%, 600px)' }}>
      <Phone data-w="page" data-at="t" style={{ height: 418 }}>
        <div ref={box} data-w={kind} data-at="r" style={{ position: 'relative', flex: 1, overflow: 'hidden', background: kind === 'slideover' || kind === 'modalp' ? '#0d0e11' : 'var(--s1)' }}>
          <div data-part="list" inert={open} style={{ ...layer, transformOrigin: '50% 40%', borderRadius: kind === 'modalp' ? 16 : 0, overflow: 'hidden', ...pose('list') }}>
            <Tx b s={19} style={{ position: 'absolute', left: 12, top: 16 }}>Walks</Tx>
            {PLACES.map((t, i) => {
              const f = from(i)
              return (
                <button key={t} type="button" onClick={() => go(true, kind, i)} style={{ position: 'absolute', left: f.x, top: f.y, width: 98, textAlign: 'left', fontSize: 13 }}>
                  <Pic k={i} style={{ height: 78, opacity: kind === 'shared' && i === n && (open || live.current || pull.current) ? 0 : 1 }} />
                  <span style={{ display: 'block', marginTop: 5 }}>{t}</span>
                </button>
              )
            })}
          </div>
          <div data-part="photo" inert={!open} style={{ ...layer, background: kind === 'shared' ? 'none' : 'var(--s1)', borderRadius: kind === 'modalp' ? '16px 16px 0 0' : 0, overflow: 'hidden', visibility: open || live.current || pull.current ? 'visible' : 'hidden', ...pose('photo') }}>
            <div data-part="rest" style={{ position: 'absolute', inset: 0, background: 'var(--s1)', ...pose('rest') }}>
              <Col g={7} p={`${H + 16}px 16px 0`}>
                <Tx b s={20}>{PLACES[n]}</Tx>
                <Tx s={14} style={{ color: 'var(--ink2)' }}>{['Two hours, mostly in the shade.', 'Flat and windy. Bring a hat.', 'A full day with a steep end.'][n % 3]}</Tx>
                <Tx s={14} m>{4 + n * 2} km</Tx>
              </Col>
            </div>
            <div data-part="hero" style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', ...pose('hero') }}>
              <Pic k={n} style={{ height: '100%', borderRadius: 0 }} />
            </div>
            <button data-part="rest" data-w="reverse" data-at="r" type="button" aria-label="Back" onClick={() => go(false)} style={{ position: 'absolute', left: 12, top: 12, width: 38, height: 38, display: 'grid', placeItems: 'center', borderRadius: '50%', background: 'var(--s1)', boxShadow: '0 1px 5px rgba(0,0,0,.28)', ...pose('rest') }}>
              <ChevronLeft size={21} />
            </button>
            <div data-part="rest" data-w="swipeback" data-at="b" onPointerDown={swipe} onPointerMove={swipe} onPointerUp={swipe} onPointerCancel={swipe} style={{ position: 'absolute', left: 0, bottom: 20, width: 34, height: 128, display: 'grid', alignItems: 'center', cursor: 'grab', touchAction: 'none', ...pose('rest') }}>
              <i style={{ width: 6, height: 64, marginLeft: 6, borderRadius: 6, background: 'var(--c)' }} />
            </div>
          </div>
        </div>
      </Phone>
      <Col g={11} style={{ flex: '1 1 250px', maxWidth: 318 }}>
        <Tx s={14} style={{ color: 'var(--ink2)' }}>Pick a kind. Press it again to go back.</Tx>
        <div role="group" aria-label="Kinds of change" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5 }}>
          {(Object.keys(KINDS) as Kind[]).map((k) => (
            <button key={k} type="button" className="b" aria-pressed={k === kind} onClick={(e) => (name(k, e), go(k === kind ? !open : true, k))} style={{ padding: '0 8px', fontSize: 14.5, justifyContent: 'flex-start', paddingLeft: 13, ...(k === kind && { background: 'var(--c)', color: 'var(--ci)' }) }}>
              {KINDS[k][0]}
            </button>
          ))}
        </div>
        <Tx s={15} style={{ minHeight: 42 }}>{KINDS[kind][1]}</Tx>
        <Tick on={slow} set={setSlow}>Slow motion</Tick>
        <div className="tm" data-w="viewt" data-at="b" style={{ padding: '10px 13px', fontSize: 13, lineHeight: 1.6, overflow: 'hidden' }}>
          <span className="d">{'// the browser can do it for you'}</span>{'\n'}<span className="bl">document</span>.startViewTransition({'\n'}{'  '}() =&gt; openPhoto())
        </div>
      </Col>
    </Row>
  )
}
