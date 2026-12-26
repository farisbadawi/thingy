import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as PE, type ReactNode } from 'react'
import { BatteryFull, Bell, Bookmark, Bug, Camera, Check, ChevronLeft, ChevronRight, Download, FileJson, FileText, GripVertical, Heart, House, Leaf, Puzzle, RotateCw, Search, Trash2, User, Wifi } from 'lucide-react'
import { calm } from '../lib'
import { Btn, Bx, Col, L, Lines, Phone, Pic, Pick, Row, Tx, Win, useWhen, type SceneProps } from '../ui/kit'

const wide = (n: number): CSSProperties => ({ width: `min(100%, ${n}px)` })
const soft = 'color-mix(in oklab, var(--c) 16%, var(--s1))'
const PLANTS = ['Desk fern', 'Tall palm', 'Moss ball', 'Fig tree']
const slide = (on: boolean, by = '100%'): CSSProperties => ({ transform: on ? 'none' : `translateY(${by})`, visibility: on ? 'visible' : 'hidden', transition: 'transform 420ms var(--spring), visibility 0s ' + (on ? '0s' : '300ms') })

function PhoneScreen({ sel }: SceneProps) {
  const [home, setHome] = useState(false)
  const [sheet, setSheet] = useState(false)
  const [kb, setKb] = useState(false)
  const [note, setNote] = useState(false)
  const [tab, setTab] = useState(0)
  const [week, setWeek] = useState<'day' | 'week'>('day')
  const only = (f?: () => void) => () => (setHome(false), setSheet(false), setKb(false), setNote(false), f?.())
  useWhen(sel, { sheet: only(() => setSheet(true)), grabber: only(() => setSheet(true)), keyboard: only(() => setKb(true)), notification: only(() => setNote(true)), widget: only(() => setHome(true)), ...Object.fromEntries(['navbarp', 'tabbar', 'listcell', 'segmented', 'safearea', 'homebar'].map((k) => [k, only()])) })
  const TABS = [House, Search, Bookmark, User]
  return (
    <Row wrap g={34} j="center" style={wide(600)}>
      <Phone>
        <Row data-w="statusbarp" data-at="l" j="space-between" p="7px 20px 0" style={{ height: 36, fontSize: 13, fontWeight: 650, flex: 'none', position: 'relative', zIndex: 3 }}>
          9:41
          <i data-w="notch" data-at="b" style={{ width: 74, height: 21, borderRadius: 20, background: '#17191d' }} />
          <Row g={3}>
            <Wifi size={14} /> <BatteryFull size={17} />
          </Row>
        </Row>
        {home ? (
          <Col p="16px 18px" g={18} f={1} className="fadein" style={{ background: soft }}>
            <Bx data-w="widget" data-at="tr" p={14} g={4}>
              <Tx m s={13}>Water today</Tx>
              <b style={{ font: '700 22px/1.1 var(--display)' }}>Desk fern</b>
              <Tx s={13}>and 2 more</Tx>
            </Bx>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
              {Array.from({ length: 8 }, (_, i) => (
                <button key={i} type="button" aria-label={i ? 'An app' : 'Open Fern'} onClick={() => setHome(false)} style={{ aspectRatio: 1, borderRadius: 12, display: 'grid', placeItems: 'center', background: i ? 'var(--s3)' : 'var(--c)', color: 'var(--ci)' }}>
                  {!i && <Leaf size={20} />}
                </button>
              ))}
            </div>
          </Col>
        ) : (
          <>
            <Row data-w="navbarp" data-at="r" p="4px 14px" j="space-between" style={{ height: 38, flex: 'none', borderBottom: '1px solid var(--line)' }}>
              <ChevronLeft size={20} color="var(--ct)" />
              <b>{['My plants', 'Search', 'Saved', 'Me'][tab]}</b>
              <span style={{ width: 20 }} />
            </Row>
            <Col p="10px 14px" g={3} f={1} style={{ overflow: 'hidden' }}>
              <Pick v={week} set={setWeek} of={{ day: 'Today', week: 'Week' }} data-w="segmented" data-at="r" style={{ alignSelf: 'center', marginBottom: 5 }} />
              {(week === 'day' ? PLANTS.slice(tab, tab + 3) : [...PLANTS].reverse()).slice(0, 4).map((p, i) => (
                <Row key={p} data-w={i === 1 ? 'listcell' : undefined} data-at="r" className="fadein" onClick={() => setSheet(true)} style={{ minHeight: 44, cursor: 'pointer', borderBottom: '1px solid var(--line)' }}>
                  <Pic k={i + tab} style={{ width: 30, height: 30, borderRadius: 8 }} /> {p}
                  <ChevronRight size={16} style={{ marginLeft: 'auto' }} color="var(--ink3)" />
                </Row>
              ))}
            </Col>
            <Row data-w="tabbar" data-at="tl" j="space-around" p="4px 8px 0" style={{ height: 46, flex: 'none', borderTop: '1px solid var(--line)' }}>
              {TABS.map((I, i) => (
                <button key={i} type="button" aria-label={['Home', 'Search', 'Saved', 'Me'][i]} aria-pressed={tab === i} onClick={() => setTab(i)} style={{ width: 44, height: 38, display: 'grid', placeItems: 'center', color: tab === i ? 'var(--ct)' : 'var(--ink3)' }}>
                  <I size={21} strokeWidth={tab === i ? 2.6 : 2} />
                </button>
              ))}
            </Row>
          </>
        )}
        <button type="button" data-w="homebar" data-at="b" aria-label="Go to the home screen" onClick={only(() => setHome(!home))} style={{ height: 24, display: 'grid', placeItems: 'center', flex: 'none', position: 'relative', zIndex: 4 }}>
          <i style={{ width: 88, height: 5, borderRadius: 9, background: 'var(--ink)' }} />
        </button>
        <div data-w="safearea" data-at="l" style={{ position: 'absolute', inset: '36px 5px 24px', borderRadius: 8, border: sel === 'safearea' ? '2px dashed var(--c)' : 0, pointerEvents: 'none', zIndex: 5 }} />
        <div onClick={() => setSheet(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.34)', opacity: +sheet, pointerEvents: sheet ? 'auto' : 'none', transition: 'opacity 240ms', zIndex: 5 }} />
        <Col data-w={sheet ? 'sheet' : undefined} data-at="tr" p="8px 18px 30px" g={11} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, background: 'var(--s1)', borderRadius: '22px 22px 0 0', zIndex: 6, ...slide(sheet) }}>
          <button type="button" data-w={sheet ? 'grabber' : undefined} data-at="t" aria-label="Close" onClick={() => setSheet(false)} style={{ alignSelf: 'center', padding: '4px 20px' }}>
            <i style={{ display: 'block', width: 40, height: 5, borderRadius: 9, background: 'var(--line2)' }} />
          </button>
          <b style={{ font: '700 20px/1 var(--display)' }}>Desk fern</b>
          <Lines n={2} />
          <Btn v="main" onClick={() => setSheet(false)}>
            Watered
          </Btn>
        </Col>
        <div data-w={kb ? 'keyboard' : undefined} data-at="tr" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '9px 6px 30px', background: 'var(--s3)', display: 'grid', gap: 6, zIndex: 3, ...slide(kb) }}>
          {['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map((r) => (
            <Row key={r} g={3} j="center">
              {[...r].map((k) => (
                <i key={k} style={{ flex: '0 1 19px', height: 29, display: 'grid', placeItems: 'center', borderRadius: 5, background: 'var(--s1)', fontStyle: 'normal', fontSize: 14 }}>
                  {k}
                </i>
              ))}
            </Row>
          ))}
        </div>
        <Row data-w={note ? 'notification' : undefined} data-at="br" p="10px 12px" g={9} onClick={() => setNote(false)} style={{ position: 'absolute', left: 9, right: 9, top: 40, borderRadius: 17, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line), 0 14px 30px -10px rgba(0,0,0,.4)', zIndex: 7, cursor: 'pointer', ...slide(note, '-160%') }}>
          <i style={{ width: 32, height: 32, borderRadius: 9, display: 'grid', placeItems: 'center', background: 'var(--c)', color: 'var(--ci)' }}>
            <Leaf size={17} />
          </i>
          <div style={{ fontSize: 13, lineHeight: 1.3 }}>
            <b>Fern</b>
            <div>Your fern is thirsty</div>
          </div>
        </Row>
      </Phone>
      <Col g={9} style={{ width: 210 }}>
        <Btn v="main" onClick={only(() => setSheet(!sheet))}>
          {sheet ? 'Close the sheet' : 'Open the sheet'}
        </Btn>
        <Btn onClick={only(() => setKb(!kb))}>{kb ? 'Stop typing' : 'Start typing'}</Btn>
        <Btn onClick={only(() => setNote(!note))}>
          <Bell size={16} /> Send a notification
        </Btn>
        <Btn onClick={only(() => setHome(!home))}>{home ? 'Open the app' : 'Go to the home screen'}</Btn>
      </Col>
    </Row>
  )
}

/** Follows a pointer from press to release. */
function useHold(move: (dx: number, dy: number, e: PE) => void, end: (dx: number, dy: number, ms: number) => void, start?: () => void) {
  const at = useRef<{ x: number; y: number; t: number } | null>(null)
  const done = (e: PE) => {
    const a = at.current
    at.current = null
    if (a) end(e.clientX - a.x, e.clientY - a.y, e.timeStamp - a.t)
  }
  return {
    onPointerDown: (e: PE) => {
      at.current = { x: e.clientX, y: e.clientY, t: e.timeStamp }
      try {
        ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
      } catch {}
      start?.()
    },
    onPointerMove: (e: PE) => at.current && move(e.clientX - at.current.x, e.clientY - at.current.y, e),
    onPointerUp: done,
    onPointerCancel: done,
  }
}
const stretch = (d: number, max = 90) => max * (1 - Math.exp(-Math.abs(d) / (max * 1.6))) * Math.sign(d)
function Gestures() {
  const [last, setLast] = useState('')
  const [n, setN] = useState(0)
  const did = (t: string) => (setLast(t), setN((x) => x + 1))
  const [pull, setPull] = useState(0)
  const [busy, setBusy] = useState(false)
  const [sw, setSw] = useState(0)
  const [gone, setGone] = useState(false)
  const [like, setLike] = useState(0)
  const [menu, setMenu] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [edge, setEdge] = useState(0)
  const [order, setOrder] = useState([1, 2])
  const [dy, setDy] = useState(0)
  const tapped = useRef(0)
  const hold = useRef(0)
  const touch = useRef(new Map<number, number>())
  const strip = useRef<HTMLDivElement>(null)
  const pos = useRef({ x: 0, v: 0, at: 0, raf: 0 })
  const pic = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = pic.current!
    // A pinch on a laptop trackpad arrives as a wheel event with ctrlKey set.
    const w = (e: WheelEvent) => {
      if (!e.ctrlKey) return
      e.preventDefault()
      setZoom((z) => Math.min(3, Math.max(1, z * (1 - e.deltaY / 90))))
      setLast('Pinch to zoom')
    }
    el.addEventListener('wheel', w, { passive: false })
    return () => (el.removeEventListener('wheel', w), cancelAnimationFrame(pos.current.raf), clearTimeout(hold.current))
  }, [])
  const head = useHold((_, y) => setPull(Math.max(0, stretch(y))), () => {
    if (pull > 38) {
      setPull(40)
      setBusy(true)
      did('Pull to refresh')
      setTimeout(() => (setBusy(false), setPull(0), setGone(false)), 900)
    } else (setPull(0), pull > 4 && did('Rubber band: pull further'))
  })
  const row = useHold((x) => setSw(Math.min(0, Math.max(-84, x))), (x) => (x < -40 ? (setSw(-74), did('Swipe')) : setSw(0)))
  const side = useHold((x) => setEdge(Math.max(0, Math.min(180, x))), (x) => (x > 70 ? did('Edge swipe: go back') : 0, setEdge(0)))
  const grab = useHold((_, y) => setDy(y), (_, y) => (Math.abs(y) > 20 && (setOrder(order.toReversed()), did('Drag and drop')), setDy(0)))
  const paint = () => strip.current && (strip.current.style.transform = `translateX(${pos.current.x}px)`)
  const base = useRef(0)
  const fling = useHold(
    (x, _y, e) => {
      const p = pos.current
      const nx = base.current + x
      p.v = (nx - p.x) / Math.max(1, e.timeStamp - p.at)
      p.x = nx > 0 ? stretch(nx, 60) : nx < -250 ? -250 + stretch(nx + 250, 60) : nx
      p.at = e.timeStamp
      paint()
    },
    () => {
      const p = pos.current
      const fast = Math.abs(p.v) > 0.25
      let was = performance.now()
      const go = (t: number) => {
        const dt = Math.min(32, t - was)
        was = t
        p.v *= Math.pow(0.996, dt)
        p.x += p.v * dt
        const to = Math.min(0, Math.max(-250, p.x))
        if (to !== p.x) ((p.x += (to - p.x) * 0.16), (p.v *= 0.7))
        paint()
        if (Math.abs(p.v) > 0.01 || Math.abs(to - p.x) > 0.5) p.raf = requestAnimationFrame(go)
      }
      if (calm()) p.v = 0
      p.raf = requestAnimationFrame(go)
      if (fast) did('Swipe with momentum')
    },
    () => (cancelAnimationFrame(pos.current.raf), (base.current = pos.current.x), (pos.current.at = performance.now())),
  )
  const photo = {
    onPointerDown: (e: PE) => {
      touch.current.set(e.pointerId, e.clientX)
      clearTimeout(hold.current)
      hold.current = window.setTimeout(() => (setMenu(true), did('Long press')), 500)
    },
    onPointerMove: (e: PE) => {
      const t = touch.current
      if (t.size !== 2 || !t.has(e.pointerId)) return
      clearTimeout(hold.current)
      const gap = () => Math.abs([...t.values()][0] - [...t.values()][1]) || 1
      const was = gap()
      t.set(e.pointerId, e.clientX)
      setZoom((z) => Math.min(3, Math.max(1, (z * gap()) / was)))
      setLast('Pinch to zoom')
    },
    onPointerUp: (e: PE) => {
      const two = touch.current.size === 2
      touch.current.delete(e.pointerId)
      clearTimeout(hold.current)
      if (menu || two) return
      if (e.timeStamp - tapped.current < 320) (setLike(like + 1), did('Double tap'))
      else did('Tap')
      tapped.current = e.timeStamp
    },
    onPointerCancel: () => (touch.current.clear(), clearTimeout(hold.current)),
  }
  const free: CSSProperties = { touchAction: 'none', cursor: 'grab', userSelect: 'none' }
  return (
    <Row wrap g={30} j="center" style={wide(600)}>
      <Phone>
        <div style={{ position: 'absolute', inset: 0, background: soft, display: 'grid', placeItems: 'center start', padding: 16, fontWeight: 650 }}>Back</div>
        <Col g={0} f={1} style={{ position: 'relative', background: 'var(--s1)', transform: `translateX(${edge}px)`, transition: edge ? undefined : 'transform 360ms var(--spring)' }}>
          <Row {...head} data-w="pull" data-at="t" j="center" style={{ ...free, height: 48, paddingTop: 12, flex: 'none', fontWeight: 650, zIndex: 2, background: 'var(--s1)' }}>
            Pull here
          </Row>
          <div data-w="rubberband" data-at="l" style={{ height: pull, flex: 'none', display: 'grid', placeItems: 'center', overflow: 'hidden', background: soft, transition: pull && !busy ? undefined : 'height 420ms var(--spring)', color: 'var(--ct)' }}>
            <RotateCw size={18} className={busy ? 'spin' : ''} style={{ rotate: pull * 5 + 'deg' }} />
          </div>
          <div ref={pic} {...photo} data-w="tap" data-at="l" style={{ position: 'relative', height: 126, margin: '0 12px', borderRadius: 14, overflow: 'hidden', flex: 'none', touchAction: 'none', userSelect: 'none', cursor: 'pointer' }}>
            <Pic k={0} style={{ height: '100%', transform: `scale(${zoom})`, borderRadius: 0 }} />
            <i data-w="pinch" data-at="c" style={{ position: 'absolute', right: 30, top: 26, width: 10, height: 10 }} />
            <i data-w="longpress" data-at="b" style={{ position: 'absolute', left: 44, bottom: 14, width: 10, height: 10 }} />
            {like > 0 && <Heart key={like} size={58} fill="var(--c)" color="var(--c)" style={{ position: 'absolute', inset: 0, margin: 'auto', animation: 'heart 420ms var(--spring)' }} />}
            {menu && (
              <Col className="fadein" g={0} style={{ position: 'absolute', left: 10, bottom: 10, borderRadius: 10, background: 'var(--s1)', boxShadow: 'var(--lift)', overflow: 'hidden' }}>
                {['Save', 'Share', 'Hide'].map((x) => (
                  <button key={x} type="button" onPointerUp={(e) => (e.stopPropagation(), setMenu(false))} onClick={() => setMenu(false)} style={{ padding: '6px 18px', textAlign: 'left' }}>
                    {x}
                  </button>
                ))}
              </Col>
            )}
          </div>
          <Row p="8px 14px" j="space-between" style={{ flex: 'none' }}>
            <button type="button" data-w="doubletap" data-at="r" onClick={() => (setLike(like + 1), did('Tap'))} style={{ display: 'flex', gap: 6, alignItems: 'center', minHeight: 32 }}>
              <Heart size={19} fill={like ? 'var(--c)' : 'none'} color={like ? 'var(--c)' : 'currentColor'} /> {like}
            </button>
            <i data-w="touchtarget" data-at="tr" style={{ width: 40, height: 40, borderRadius: 9, border: '2px dashed var(--c)', display: 'grid', placeItems: 'center' }}>
              <Bookmark size={16} />
            </i>
          </Row>
          <div style={{ position: 'relative', height: 44, flex: 'none', background: 'var(--bad)', overflow: 'hidden' }}>
            <button type="button" aria-label="Delete" onClick={() => (setGone(true), setSw(0))} style={{ position: 'absolute', right: 0, width: 74, height: 44, display: 'grid', placeItems: 'center', color: '#fff' }}>
              <Trash2 size={18} />
            </button>
            <Row {...row} data-w="swipe" data-at="r" p="0 14px" style={{ ...free, height: 44, background: 'var(--s1)', borderTop: '1px solid var(--line)', transform: `translateX(${sw}px)`, transition: 'transform 200ms var(--out)' }}>
              {gone ? <Tx m>Deleted. Pull down to undo.</Tx> : 'Swipe me left'}
            </Row>
          </div>
          <div style={{ position: 'relative', height: 80, flex: 'none' }}>
            {[1, 2].map((k) => {
              const i = order.indexOf(k)
              return (
                <Row key={k} {...(k === 2 ? grab : {})} data-w={k === 2 ? 'drag' : undefined} data-at="r" p="0 14px" j="space-between" style={{ ...(k === 2 ? free : {}), position: 'absolute', left: 0, right: 0, height: 40, top: i * 40, borderTop: '1px solid var(--line)', background: 'var(--s1)', transform: k === 2 ? `translateY(${dy}px)` : undefined, zIndex: k === 2 && dy ? 2 : 0, boxShadow: k === 2 && dy ? 'var(--lift)' : undefined, transition: dy ? 'top 200ms' : 'top 240ms var(--spring), transform 240ms var(--spring)' }}>
                  {k === 2 ? 'Drag me up' : PLANTS[1]} <GripVertical size={16} color="var(--ink3)" />
                </Row>
              )
            })}
          </div>
          <div {...fling} data-w="momentum" data-at="r" style={{ ...free, overflow: 'hidden', padding: '8px 0', borderTop: '1px solid var(--line)', flex: 1 }}>
            <div ref={strip} style={{ display: 'flex', gap: 7, paddingLeft: 14, width: 'max-content' }}>
              {['Throw me', 'Palm', 'Moss', 'Fig', 'Ivy', 'Aloe', 'Cactus'].map((x) => (
                <span key={x} className="chip">
                  {x}
                </span>
              ))}
            </div>
          </div>
          <div {...side} data-w="edge" data-at="l" style={{ ...free, position: 'absolute', left: 0, top: 48, bottom: 0, width: 13, zIndex: 4 }} />
        </Col>
      </Phone>
      <Col g={8} style={{ width: 230, minHeight: 130 }} j="center">
        <Tx m>You just did</Tx>
        <b key={n} className="fadein" role="status" style={{ font: '700 32px/1.08 var(--display)', letterSpacing: '-.03em', color: last ? 'var(--ct)' : 'var(--ink3)' }}>
          {last || 'nothing yet'}
        </b>
        {zoom > 1.02 && <Btn onClick={() => setZoom(1)}>Zoom back out</Btn>}
      </Col>
    </Row>
  )
}

const STEPS: [string, string, string][] = [
  ['simulator', 'Try it on a pretend phone', 'Runs on your computer. No phone needed.'],
  ['signing', 'Seal it', 'Proves it came from you.'],
  ['beta', 'Give it to 20 testers', 'They find what you missed.'],
  ['review', 'The store checks it', 'Often a day, sometimes longer.'],
  ['rollout', 'Release to 5%, then everyone', 'Stop early if it crashes.'],
]
const KIND = { native: ['Native', 'one app per phone maker'], crossplatform: ['Cross-platform', 'one code, both phones'], pwa: ['Web app', 'no store needed'] } as const
function Release({ sel }: SceneProps) {
  const [at, setAt] = useState(1)
  const [kind, setKind] = useState<keyof typeof KIND>('crossplatform')
  const [ask, setAsk] = useState<'?' | 'yes' | 'no'>('?')
  const web = kind === 'pwa'
  useWhen(sel, { native: () => setKind('native'), crossplatform: () => setKind('crossplatform'), pwa: () => setKind('pwa'), signing: () => web && setKind('native'), permissionp: () => setAsk('?') })
  const live = at >= STEPS.length
  return (
    <Col g={14} style={wide(610)}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        {(Object.keys(KIND) as (keyof typeof KIND)[]).map((k) => (
          <button key={k} type="button" data-w={k} data-at="tr" aria-pressed={k === kind} onClick={() => (setKind(k), setAt(0))} style={{ padding: '9px 13px', borderRadius: 11, textAlign: 'left', background: k === kind ? soft : 'var(--s1)', boxShadow: `inset 0 0 0 ${k === kind ? '2px var(--c)' : '1px var(--line2)'}`, transition: 'background 200ms' }}>
            <b style={{ fontSize: 14.5 }}>{KIND[k][0]}</b>
            <div className="hide-s" style={{ fontSize: 13, color: 'var(--ink2)' }}>
              {KIND[k][1]}
            </div>
          </button>
        ))}
      </div>
      <Row wrap g={18} a="stretch">
        <Col f="1 1 280px" g={2}>
          {STEPS.map(([w, t, s], i) => {
            const skip = web && i !== 0 && i !== 4
            return (
              <Row key={w} data-w={w} data-at="r" g={11} style={{ minHeight: 47, opacity: skip ? 0.3 : i > at ? 0.6 : 1, transition: 'opacity 240ms' }}>
                <i style={{ flex: 'none', width: 27, height: 27, borderRadius: '50%', display: 'grid', placeItems: 'center', fontStyle: 'normal', fontWeight: 700, fontSize: 14, background: i < at && !skip ? 'var(--c)' : 'var(--s2)', color: i < at && !skip ? 'var(--ci)' : 'var(--ink2)', boxShadow: i === at && !skip ? '0 0 0 2.5px var(--c)' : undefined, transition: 'background 240ms, box-shadow 240ms' }}>{i < at && !skip ? <Check size={16} strokeWidth={3} /> : i + 1}</i>
                <div style={{ lineHeight: 1.3, textDecoration: skip ? 'line-through' : undefined }}>
                  <b style={{ fontSize: 15 }}>{t}</b>
                  <div style={{ fontSize: 13, color: 'var(--ink2)' }}>{skip ? 'Not needed for a web app.' : s}</div>
                </div>
              </Row>
            )
          })}
          <Btn v="main" style={{ marginTop: 8 }} onClick={() => setAt(live ? 0 : web ? (at < 4 ? 4 : 5) : at + 1)}>
            {live ? 'Start again' : at === 4 ? 'Release it' : 'Next step'}
          </Btn>
        </Col>
        <Bx data-w="listing" data-at="tr" f="1 1 250px" p={16} g={11}>
          <Row g={12}>
            <i style={{ width: 52, height: 52, borderRadius: 13, display: 'grid', placeItems: 'center', background: 'var(--c)', color: 'var(--ci)', flex: 'none' }}>
              <Leaf size={27} />
            </i>
            <Col g={0} f={1}>
              <b style={{ fontSize: 17 }}>Fern</b>
              <Tx m s={13}>Never forget to water</Tx>
            </Col>
            <Btn v={live ? 'main' : 'quiet'} disabled={!live} style={{ minHeight: 34 }}>
              {live ? 'Get' : 'Soon'}
            </Btn>
          </Row>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 7 }}>
            {[1, 2, 3].map((k) => (
              <Pic key={k} k={k} style={{ height: 64 }} />
            ))}
          </div>
          <Row j="space-between" style={{ fontSize: 14 }}>
            <span data-w="iap" data-at="b">Unlimited plants</span> <b>$4.99</b>
          </Row>
          <Row j="space-between" style={{ fontSize: 14, borderTop: '1px solid var(--line)', paddingTop: 9 }}>
            <span data-w="version" data-at="b">Version 1.3.0</span>
            <span data-w="buildnumber" data-at="b">(42)</span>
          </Row>
          <Row data-w="crashreport" data-at="b" g={6} style={{ fontSize: 13, color: 'var(--ink2)' }}>
            <Bug size={15} /> 3 crashes, all in PlantView line 88
          </Row>
        </Bx>
      </Row>
      <Row data-w="permissionp" data-at="tl" wrap g="8px 12px" p="9px 14px" j="space-between" style={{ borderRadius: 14, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line), var(--lift)' }}>
        <Row g={8}>
          <Camera size={18} /> <b style={{ fontSize: 14.5 }}>{ask === '?' ? '"Fern" would like to use the camera' : ask === 'yes' ? 'The camera is on. You can change this in Settings.' : 'No camera. You can still type the plant name.'}</b>
        </Row>
        {ask === '?' ? (
          <Row g={6}>
            <Btn onClick={() => setAsk('no')} style={{ minHeight: 34 }}>
              Don't allow
            </Btn>
            <Btn v="main" onClick={() => setAsk('yes')} style={{ minHeight: 34 }}>
              Allow
            </Btn>
          </Row>
        ) : (
          <Btn onClick={() => setAsk('?')} style={{ minHeight: 34 }}>
            Ask again
          </Btn>
        )}
      </Row>
    </Col>
  )
}

function Desktop({ sel }: SceneProps) {
  const [menu, setMenu] = useState(false)
  const [pop, setPop] = useState(true)
  const [hide, setHide] = useState(true)
  const [upd, setUpd] = useState(true)
  const [said, setSaid] = useState('')
  useWhen(sel, { shortcut: () => setMenu(true), popup: () => (setPop(true), setMenu(false)), autoupdate: () => setUpd(true), window: () => setMenu(false), contentscript: () => setMenu(false) })
  const icon = (w: string, at: string, I: typeof FileJson, t: ReactNode, go?: () => void) => (
    <button type="button" onClick={go} style={{ display: 'grid', justifyItems: 'center', gap: 3, fontSize: 13, width: 88 }}>
      <I size={29} strokeWidth={1.6} data-w={w} data-at={at} /> {t}
    </button>
  )
  return (
    <Col g={0} style={{ ...wide(610), borderRadius: 14, overflow: 'clip', boxShadow: '0 0 0 1px var(--line2), var(--lift)', background: `linear-gradient(160deg, ${soft}, color-mix(in oklab, var(--c) 34%, var(--s1)))` }}>
      <Row p="0 14px" g={16} style={{ height: 32, background: 'color-mix(in oklab, var(--s1) 86%, transparent)', fontSize: 14, position: 'relative', zIndex: 5 }}>
        <Leaf size={16} />
        <Row g={14} data-w="menubar" data-at="b">
          <b>Notes</b>
          <button type="button" aria-expanded={menu} onClick={() => setMenu(!menu)} style={{ background: menu ? 'var(--c)' : undefined, color: menu ? 'var(--ci)' : undefined, borderRadius: 5, padding: '2px 8px' }}>
            File
          </button>
          <span className="hide-s">Edit</span>
          <span className="hide-s">View</span>
        </Row>
        <Row g={12} style={{ marginLeft: 'auto' }}>
          <Bell size={15} data-w="tray" data-at="b" /> 9:41
        </Row>
        {menu && (
          <Col className="fadein" g={0} p={5} style={{ position: 'absolute', left: 84, top: 32, width: 200, borderRadius: 9, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line), var(--lift)' }}>
            {[['New note', 'N'], ['Save', 'S'], ['Export', 'E']].map(([t, k], i) => (
              <button key={t} type="button" onClick={() => (setMenu(false), setSaid(t))} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', borderRadius: 6 }}>
                {t}
                <span data-w={i === 1 ? 'shortcut' : undefined} data-at="r" style={{ color: 'var(--ink3)' }}>
                  ⌘ {k}
                </span>
              </button>
            ))}
          </Col>
        )}
      </Row>
      <Row wrap g={16} p="18px 16px 14px" a="flex-start">
        <Win url="forum.test/ferns" data-w="window" data-at="tl" style={{ flex: '1 1 270px', overflow: 'visible' }}>
          <button type="button" data-w="extensionb" data-at="t" aria-label="Open the extension" onClick={() => setPop(!pop)} style={{ position: 'absolute', right: 9, top: -30, width: 26, height: 26, display: 'grid', placeItems: 'center', color: 'var(--ct)', background: 'var(--s2)', borderRadius: 6 }}>
            <Puzzle size={17} />
          </button>
          <Col p={14} g={10} style={{ height: 176 }}>
            <b style={{ fontSize: 16 }}>Brown fern?</b>
            <L w="58%" />
            <L w="50%" />
            <Row data-w="contentscript" data-at="b" p="8px 10px" g={8} style={{ borderRadius: 8, background: hide ? 'var(--s2)' : 'color-mix(in oklab, var(--bad) 13%, var(--s1))', fontSize: 13.5, marginTop: 'auto', transition: 'background 240ms' }}>
              {hide ? <Tx m s={13}>2 rude comments hidden</Tx> : 'You are all wrong!!!'}
            </Row>
          </Col>
          {pop && (
            <Col data-w="popup" data-at="r" className="fadein" p={12} g={7} style={{ position: 'absolute', right: 6, top: 5, width: 142, borderRadius: 10, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line2), var(--lift)', fontSize: 13.5 }}>
              <b>Calm Forum</b>
              <Btn v={hide ? 'main' : 'quiet'} onClick={() => setHide(!hide)} style={{ minHeight: 32, padding: '0 8px', fontSize: 13.5 }}>
                {hide ? 'Hiding' : 'Hide rude'}
              </Btn>
            </Col>
          )}
        </Win>
        <Col f="1 1 220px" g={12}>
          <Win bar={false}>
            <Row data-w="titlebar" data-at="r" p="0 12px" g={6} style={{ height: 32, background: 'var(--s2)', fontSize: 13, fontWeight: 600 }}>
              {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
                <i key={c} style={{ width: 11, height: 11, borderRadius: 9, background: c }} />
              ))}
              <span style={{ flex: 1, textAlign: 'center', marginRight: 42 }}>Notes</span>
            </Row>
            <Col p={13} g={9} data-w="electron" data-at="l">
              <span style={{ fontSize: 14 }} role="status">
                {said ? `${said}: done.` : 'A web page, dressed as an app.'}
              </span>
              {upd ? (
                <Row data-w="autoupdate" data-at="br" j="space-between" p="6px 8px 6px 11px" style={{ borderRadius: 9, background: soft, fontSize: 13.5 }}>
                  New version ready
                  <Btn v="main" style={{ minHeight: 30, padding: '0 10px', fontSize: 13 }} onClick={() => (setUpd(false), setSaid('Restart'))}>
                    Restart
                  </Btn>
                </Row>
              ) : (
                <Lines n={2} />
              )}
            </Col>
          </Win>
          <Row j="space-around">
            {icon('installer', 'tr', Download, 'Notes.dmg')}
            {icon('manifestb', 'tr', FileJson, 'manifest.json')}
          </Row>
        </Col>
      </Row>
      <Row data-w="dock" data-at="r" g={8} p={7} style={{ alignSelf: 'center', borderRadius: 15, background: 'color-mix(in oklab, var(--s1) 78%, transparent)', marginBottom: 12, paddingRight: 16 }}>
        {[Leaf, FileText, Search, Camera].map((I, i) => (
          <i key={i} className="lifts" style={{ position: 'relative', width: 38, height: 38, borderRadius: 10, display: 'grid', placeItems: 'center', background: i ? 'var(--s1)' : 'var(--c)', color: i ? 'var(--ink)' : 'var(--ci)' }}>
            <I size={20} />
            {!i && <span className="bdg">3</span>}
          </i>
        ))}
      </Row>
    </Col>
  )
}
export default { phone: PhoneScreen, gestures: Gestures, release: Release, desktop: Desktop }
