import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { Pause, Play } from 'lucide-react'
import { Btn, Col, Pic, Pick, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'
import { calm } from '../../lib'

const LONG = 2000
const PARTS = ['Photo', 'Badge', 'Title', 'Price', 'Button']
type Bar = { at: number; len: number }
const SETS: Record<string, Bar[]> = {
  together: PARTS.map(() => ({ at: 0, len: 450 })),
  sequence: PARTS.map((_, i) => ({ at: i * 380, len: 380 })),
  stagger: PARTS.map((_, i) => ({ at: 100 + i * 140, len: i ? 420 : 520 })),
}
const STUCK = [[340, 520], [760, 900]]
const ease = (p: number) => 1 - (1 - p) ** 3
const CSS = `
.ti { display: grid; grid-template-columns: 62px minmax(0, 1fr); align-items: center; column-gap: 10px; }
.ti-l { position: relative; height: 25px; border-radius: 6px; background: var(--s2); }
.ti-b { position: absolute; left: 0; top: 0; height: 100%; border-radius: 6px; background: var(--c); cursor: grab; touch-action: none; transition: transform 320ms var(--out); }
.ti-b:active { cursor: grabbing; }
.ti-g { position: absolute; right: 0; top: 0; width: 18px; height: 100%; cursor: ew-resize; touch-action: none; display: grid; place-items: center; }
.ti-g::before { content: ''; width: 3px; height: 11px; border-radius: 3px; background: var(--ci); opacity: .75; }
.ti-k { position: absolute; left: 6px; top: 8px; width: 9px; height: 9px; rotate: 45deg; background: var(--ci); border-radius: 1.5px; }
.ti-over { position: absolute; left: 72px; right: 0; pointer-events: none; }
.ti-over > * { position: absolute; }`
const pc = (ms: number) => `${(ms / LONG) * 100}%`

export default function Timing({ sel }: SceneProps) {
  const [bars, setBars] = useState(SETS.stagger)
  const [mode, setMode] = useState('stagger')
  const [loop, setLoop] = useState(false)
  const [fps, setFps] = useState(60)
  const [stuck, setStuck] = useState(false)
  const [playing, setPlaying] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const time = useRef(1300)
  const raf = useRef(0)
  const now = useRef({ bars, loop, fps, stuck })
  now.current = { bars, loop, fps, stuck }
  /** Draws one moment straight onto the page: every part, and the playhead. */
  const draw = (t: number) => {
    time.current = t
    const el = root.current
    if (!el) return
    const { fps, stuck, bars } = now.current
    const lag = stuck ? STUCK.find(([a, b]) => t > a && t < b) : undefined
    const seen = Math.floor((lag ? lag[0] : t) / (1000 / fps) + 0.01) * (1000 / fps)
    el.querySelectorAll<HTMLElement>('[data-part]').forEach((q, i) => {
      const p = ease(Math.min(1, Math.max(0, (seen - bars[i].at) / bars[i].len)))
      q.style.opacity = String(Math.max(0.001, p))
      q.style.transform = i ? `translateY(${(1 - p) * 26}px)` : `scale(${0.86 + p * 0.14})`
    })
    el.querySelector<HTMLElement>('[data-head]')!.style.transform = `translateX(${(t / LONG) * 100}%)`
    el.querySelector('[data-clock]')!.textContent = (t / 1000).toFixed(2) + ' s'
  }
  const stop = () => (cancelAnimationFrame(raf.current), setPlaying(false))
  const play = () => {
    cancelAnimationFrame(raf.current)
    if (calm()) return draw(LONG)
    setPlaying(true)
    const t0 = performance.now()
    const step = (at: number) => {
      const last = Math.min(LONG, Math.max(...now.current.bars.map((b) => b.at + b.len)) + 250)
      const t = Math.max(0, at - t0)
      draw(Math.min(t, last))
      if (t < last) raf.current = requestAnimationFrame(step)
      else if (now.current.loop) raf.current = window.setTimeout(play, 450)
      else setPlaying(false)
    }
    step(t0)
  }
  const halt = () => (clearTimeout(raf.current), stop())
  useEffect(() => () => (cancelAnimationFrame(raf.current), clearTimeout(raf.current)), [])
  useEffect(() => draw(time.current), [bars, fps, stuck]) // eslint-disable-line react-hooks/exhaustive-deps
  const use = (k: string) => (halt(), setMode(k), setBars(SETS[k]), (now.current.bars = SETS[k]), play())
  const set = (k: string) => k !== mode && (halt(), setMode(k), setBars(SETS[k]))
  /** Dragging works in shares of the lane, so it is right at any size. */
  const grab = (i: number, end: boolean) => (e: PointerEvent<HTMLElement>) => {
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    halt()
    const el = e.currentTarget
    const lane = el.closest('.ti-l')!.getBoundingClientRect().width
    const [x, was] = [e.clientX, bars[i]]
    const move = (v: globalThis.PointerEvent) => {
      const d = Math.round((((v.clientX - x) / lane) * LONG) / 20) * 20
      change(i, end ? { at: was.at, len: was.len + d } : { at: was.at + d, len: was.len })
    }
    const up = () => (el.removeEventListener('pointermove', move), el.removeEventListener('pointerup', up), el.removeEventListener('pointercancel', up))
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
  }
  const change = (i: number, b: Bar) => {
    const len = Math.min(LONG, Math.max(160, b.len))
    setMode('mine')
    setBars((o) => o.map((q, j) => (j === i ? { len: Math.min(len, LONG - q.at), at: Math.min(LONG - len, Math.max(0, b.at)) } : q)))
  }
  const keys = (i: number) => (e: KeyboardEvent) => {
    const d = { ArrowRight: 20, ArrowLeft: -20 }[e.key]
    if (d) (e.preventDefault(), halt(), change(i, e.shiftKey ? { at: bars[i].at, len: bars[i].len + d } : { at: bars[i].at + d, len: bars[i].len }))
  }
  const scrub = (e: PointerEvent<HTMLElement>) => {
    if (e.type === 'pointerdown') (e.currentTarget.setPointerCapture(e.pointerId), halt())
    else if (!e.buttons) return
    const r = e.currentTarget.getBoundingClientRect()
    draw(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * LONG)
  }
  const [a, b, c, d] = bars
  const both = [Math.max(c.at, d.at), Math.min(c.at + c.len, d.at + d.len)]
  useWhen(sel, { overlap: () => both[1] <= both[0] && set('stagger'), sequence: () => set('sequence'), dropped: () => setStuck(true) })
  const gap = [Math.min(a.at, b.at), Math.max(a.at, b.at)]
  const row = (i: number): CSSProperties => ({ top: 34 + i * 30 })
  return (
    <div ref={root} style={{ width: 'min(100%, 600px)', display: 'grid', gap: 12 }}>
      <style>{CSS}</style>
      <Row wrap g="10px 14px" a="stretch">
        <Row data-w="choreo" data-at="tl" className="bx" g={14} p={12} style={{ flex: '1 1 270px', height: 150, overflow: 'hidden' }}>
          <Pic data-part="" k={2} style={{ flex: '0 0 43%', height: '100%' }} />
          <Col g={5} a="flex-start" style={{ flex: 1 }}>
            <span data-part="" style={{ padding: '1px 8px', borderRadius: 5, background: 'color-mix(in oklab, var(--c) 18%, var(--s1))', color: 'var(--ct)', fontSize: 13, fontWeight: 600 }}>New walk</span>
            <b data-part="" style={{ font: '700 19px/1.15 var(--display)' }}>Three peaks</b>
            <span data-part="" style={{ fontSize: 14, color: 'var(--ink2)' }}>$24 with lunch</span>
            <span data-part="" style={{ marginTop: 3, padding: '6px 13px', borderRadius: 8, background: 'var(--c)', color: 'var(--ci)', fontSize: 14, fontWeight: 600 }}>Save a place</span>
          </Col>
        </Row>
        <Col g={9} j="space-between" style={{ flex: '1 1 262px' }}>
          <Pick v={mode} set={use} of={{ together: 'At once', sequence: 'Sequence', stagger: 'Stagger' } as Record<string, string>} style={{ alignSelf: 'flex-start' }} />
          <Row g={14}>
            <Btn v="main" onClick={() => (playing ? halt() : play())} style={{ minWidth: 98 }}>
              {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />} {playing ? 'Stop' : 'Play'}
            </Btn>
            <Tick data-w="loop" data-at="r" on={loop} set={setLoop}>Loop</Tick>
          </Row>
          <Row g={10} wrap>
            <Pick data-w="fps" data-at="tr" v={String(fps)} set={(v) => (setFps(+v), (now.current.fps = +v), halt(), play())} of={{ 60: '60', 24: '24', 8: '8' } as Record<string, string>} />
            <Tx s={14} style={{ color: 'var(--ink2)' }}>pictures a second</Tx>
          </Row>
        </Col>
      </Row>
      <div className="bx" data-w="timeline" data-at="tl" style={{ position: 'relative', padding: '10px 14px 12px', overflow: 'clip' }}>
        <div style={{ position: 'relative' }}>
          <div className="ti" style={{ height: 30, alignItems: 'start' }}>
            <Tx s={13} data-clock="" style={{ fontVariantNumeric: 'tabular-nums', color: 'var(--ink2)', lineHeight: '24px' }}>1.30 s</Tx>
            <div data-w="scrub" data-at="r" onPointerDown={scrub} onPointerMove={scrub} style={{ position: 'relative', height: 24, cursor: 'ew-resize', touchAction: 'none', fontSize: 13, color: 'var(--ink3)', background: 'linear-gradient(90deg, var(--line2) 1px, transparent 1px) 0 100% / 5% 7px repeat-x' }}>
              {[0, 0.5, 1, 1.5].map((s) => <span key={s} style={{ position: 'absolute', left: pc(s * 1000), top: -2, paddingLeft: 3, pointerEvents: 'none' }}>{s}</span>)}
            </div>
          </div>
          <Col g={5} data-w={mode === 'sequence' ? 'sequence' : undefined} data-at="br" style={{ paddingTop: 4 }}>
            {bars.map((q, i) => (
              <div key={i} className="ti" data-w={i === 3 ? 'track' : undefined} data-at="l">
                <Tx s={14}>{PARTS[i]}</Tx>
                <div className="ti-l">
                  <div className="ti-b" role="slider" tabIndex={0} aria-label={`${PARTS[i]} starts at`} aria-valuenow={q.at} aria-valuemin={0} aria-valuemax={LONG} data-w={i === 0 ? 'duration' : undefined} data-at="t3" onPointerDown={grab(i, false)} onKeyDown={keys(i)} style={{ width: pc(q.len), transform: `translateX(${(q.at / q.len) * 100}%)` }}>
                    <i className="ti-k" data-w={i === 2 ? 'keyframe' : undefined} data-at="l" />
                    <span className="ti-g" onPointerDown={grab(i, true)} />
                  </div>
                </div>
              </div>
            ))}
          </Col>
          <div className="ti-over" style={{ top: 0, bottom: 0 }}>
            <i data-w="delay" data-at="b" style={{ ...row(4), left: 0, width: `max(12px, ${pc(bars[4].at)})`, height: 25, borderRadius: 6, background: 'repeating-linear-gradient(115deg, var(--s3) 0 4px, transparent 4px 9px)' }} />
            <i data-w="stagger" data-at="b" style={{ ...row(1), top: 58, left: pc(gap[0]), width: `max(10px, ${pc(gap[1] - gap[0])})`, height: 13, borderLeft: '2px solid var(--ink)', borderBottom: '2px solid var(--ink)' }} />
            {both[1] > both[0] && <i data-w="overlap" data-at="r" style={{ ...row(2), left: pc(both[0]), width: pc(both[1] - both[0]), height: 55, borderRadius: 4, background: 'color-mix(in oklab, var(--ink) 34%, transparent)' }} />}
            {stuck && STUCK.map(([x, y], i) => <i key={x} data-w={i ? undefined : 'dropped'} data-at="b" style={{ left: pc(x), width: pc(y - x), top: 184, height: 14, borderRadius: 3, background: 'var(--bad)' }} />)}
            <div data-head="" style={{ inset: 0 }}>
              <i data-w="playhead" data-at="t" style={{ position: 'absolute', left: -1, top: 14, bottom: 0, width: 2, background: 'var(--ink)' }}>
                <i style={{ position: 'absolute', left: -5, top: -4, width: 12, height: 12, borderRadius: '50%', background: 'var(--ink)' }} />
              </i>
            </div>
          </div>
          <div className="ti" style={{ marginTop: 6, height: 14 }}>
            <Tx s={13} m style={{ lineHeight: '14px' }}>Drawn</Tx>
            <div style={{ height: 10, background: `linear-gradient(90deg, var(--ink3) 1.5px, transparent 1.5px) 0 0 / ${100 / ((LONG / 1000) * fps)}% 100%` }} />
          </div>
        </div>
      </div>
      <Row wrap g="4px 16px" j="space-between">
        <Tick on={stuck} set={(v) => (setStuck(v), (now.current.stuck = v), halt(), play())}>Slow computer</Tick>
        <Tx s={14} style={{ color: 'var(--ink2)' }}>Drag a bar to move it. Pull its end to stretch it.</Tx>
      </Row>
    </div>
  )
}
