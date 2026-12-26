import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Play } from 'lucide-react'
import { Btn, Col, Row, Tx, type SceneProps } from '../../ui/kit'
import { calm } from '../../lib'

const CSS = `
.ki { display: flex; align-items: center; gap: 12px; width: 100%; min-width: 0; padding: 4px 8px 4px 4px; border-radius: 10px; text-align: left; transition: background 160ms; }
.ki:hover { background: var(--s2); }
.ki > i { flex: none; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: var(--s2); color: var(--ct); transition: transform 160ms var(--out), background 160ms; }
.ki:hover > i { background: var(--c); color: var(--ci); }
.ki:active > i { transform: scale(.88); }
.ki b, .ki span { display: inline-block; }
.kx { position: relative; white-space: pre; }
.go .on { animation: ki-on 1ms linear calc(var(--i) * 34ms) backwards; }
.kcar { position: absolute; left: 0; top: 1px; bottom: 1px; width: 2px; background: var(--c); transform: translateX(var(--w)); }
.go .kcar { animation: ki-car calc(var(--n) * 34ms) steps(var(--n)) backwards, ki-blink 700ms steps(1) calc(var(--n) * 34ms) 3; }
.go .up { animation: ki-up 620ms var(--out) calc(var(--i) * 34ms) backwards; }
.slot { overflow: hidden; vertical-align: bottom; }
.go .slot > span { animation: ki-slot 720ms var(--out) calc(var(--i) * 110ms) backwards; }
.reel { height: 1.25em; overflow: hidden; vertical-align: bottom; }
.reel > span { display: block !important; line-height: 1.25; white-space: pre-line; }
.go .reel > span { animation: ki-reel 3600ms both; }
.wheel { height: 1.1em; overflow: hidden; vertical-align: bottom; }
.wheel > span { display: block !important; line-height: 1.1; white-space: pre-line; transform: translateY(var(--to)); }
.go .wheel > span { animation: ki-wheel 1100ms cubic-bezier(.2,.75,.2,1) calc(var(--i) * 80ms) backwards; }
.go .sharp { animation: ki-on 520ms ease-out calc(var(--i) * 95ms) backwards; }
.soft { position: absolute; left: 0; top: 0; filter: blur(7px); opacity: 0; }
.go .soft { animation: ki-soft 620ms ease-in-out calc(var(--i) * 95ms); }
.pen { position: relative; z-index: 0; padding: 0 2px; margin: 0 -2px; }
.pen::before { content: ''; position: absolute; z-index: -1; inset: 10% 0 4%; border-radius: 3px; background: color-mix(in oklab, var(--c) 34%, transparent); transform-origin: 0 50%; }
.go .pen::before { animation: ki-pen 620ms var(--out) backwards; }
.go .belt { animation: ki-belt 9s linear 2; }
@keyframes ki-on { from { opacity: 0; } }
@keyframes ki-car { from { transform: none; } }
@keyframes ki-blink { 50% { opacity: 0; } }
@keyframes ki-up { from { opacity: 0; transform: translateY(65%) rotate(9deg); } }
@keyframes ki-slot { from { transform: translateY(105%); } }
@keyframes ki-reel { 0%, 10% { transform: none; animation-timing-function: cubic-bezier(.3,1,.4,1); } 24%, 40% { transform: translateY(-25%); animation-timing-function: cubic-bezier(.3,1,.4,1); } 54%, 70% { transform: translateY(-50%); animation-timing-function: cubic-bezier(.3,1,.4,1); } 84%, 100% { transform: translateY(-75%); } }
@keyframes ki-wheel { from { transform: none; } }
@keyframes ki-soft { 0% { opacity: 0; } 35% { opacity: .85; } 100% { opacity: 0; } }
@keyframes ki-pen { from { transform: scaleX(0); } }
@keyframes ki-belt { to { transform: translateX(-50%); } }`
const v = (i: number, more?: object) => ({ '--i': i, ...more }) as CSSProperties
/** Writes text on every frame without redrawing the scene. */
function useWrite(run: number, ms: number, write: (p: number) => string, rest: string) {
  const el = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!run || calm()) return
    let raf = 0
    const t0 = performance.now()
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / ms)
      if (el.current) el.current.textContent = p < 1 ? write(Math.max(0, p)) : rest
      if (p < 1) raf = requestAnimationFrame(step)
    }
    step(t0)
    return () => cancelAnimationFrame(raf)
  }, [run]) // eslint-disable-line react-hooks/exhaustive-deps
  return el
}
const TYPED = 'Closed to cars. Open to you.'
const TITLE = 'Night market'
const GATE = 'Gate 7, stall 42'
const STALLS = ['Hot noodles', 'Old records', 'Paper lamps', 'Peach buns', 'Bike repairs']
const LETTERS = 'ABCDEFGHKLMNPRSTUXYZ0123456789'
const LINES = ['type', 'split', 'rotate', 'line', 'odo', 'count', 'gate', 'blur', 'pen', 'belt'] as const
const HALF: CSSProperties = { flex: '1 1 230px' }
type Id = (typeof LINES)[number]

export default function Kinetic(_: SceneProps) {
  const [run, setRun] = useState<Partial<Record<Id, number>>>({})
  const jobs = useRef<number[]>([])
  const hush = () => (jobs.current.forEach(clearTimeout), (jobs.current = []))
  useEffect(() => () => void hush(), [])
  const play = (id: Id) => setRun((r) => ({ ...r, [id]: (r[id] ?? 0) + 1 }))
  const all = () => (hush(), LINES.forEach((id, i) => (i ? jobs.current.push(window.setTimeout(() => play(id), i * 260)) : play(id))))
  const money = useWrite(run.count ?? 0, 1100, (p) => '$' + Math.round(12480 * (1 - (1 - p) ** 4)).toLocaleString('en-US'), '$12,480')
  const gate = useWrite(run.gate ?? 0, 900, (p) => [...GATE].map((c, i) => (c === ' ' || c === ',' || p * (GATE.length + 4) > i + 4 ? c : LETTERS[Math.floor(Math.random() * LETTERS.length)])).join(''), GATE)
  /** The key starts the movement again from the beginning on every press. */
  const line = (id: Id, w: string | undefined, body: ReactNode, style?: CSSProperties, at = 'r') => (
    <button type="button" className="ki" onClick={() => play(id)} style={style}>
      <i aria-hidden><Play size={13} fill="currentColor" /></i>
      <span key={run[id] ?? 0} data-w={w} data-at={at} className={'kx' + (run[id] ? ' go' : '')}>{body}</span>
    </button>
  )
  return (
    <Col g={5} style={{ width: 'min(100%, 580px)' }}>
      <style>{CSS}</style>
      <Row j="space-between" style={{ marginBottom: 4 }}>
        <Tx s={14} style={{ color: 'var(--ink2)' }}>Press a line to play it.</Tx>
        <Btn v="main" onClick={all}><Play size={15} fill="currentColor" /> Play all</Btn>
      </Row>
      {line('type', undefined, (
        <span style={{ font: '500 14px/1.6 var(--mono)', position: 'relative' }}>
          <span data-w="typewriter" data-at="b">{[...TYPED].map((c, i) => <span key={i} className="on" style={v(i)}>{c === ' ' ? '\u00a0' : c}</span>)}</span>
          <i className="kcar" data-w="caret" data-at="r" style={{ '--w': TYPED.length + 'ch', '--n': TYPED.length } as CSSProperties} />
        </span>
      ))}
      {line('split', 'split', [...TITLE].map((c, i) => <span key={i} className="up" style={v(i)}>{c === ' ' ? '\u00a0' : c}</span>), { font: '800 clamp(35px, 10.2cqw, 60px)/1.08 var(--display)', letterSpacing: '-.04em', color: 'var(--ct)' })}
      <Row wrap g={5}>
        {line('rotate', undefined, <>Come for <b data-w="rotate" data-at="r" className="reel" style={{ color: 'var(--ct)' }}><span>{'noodles\npeaches\nrecords\nnoodles'}</span></b></>, { ...HALF, fontSize: 20, lineHeight: 1.25, fontWeight: 600 })}
        {line('blur', 'blurtext', ['Under', 'the', 'old', 'bridge'].map((t, i) => <span key={t} style={{ position: 'relative', marginRight: 6 }}><span className="sharp" style={v(i)}>{t}</span><span className="soft" aria-hidden style={v(i)}>{t}</span></span>), { ...HALF, fontSize: 20, fontWeight: 600 })}
      </Row>
      <Row wrap g={5}>
        {line('odo', undefined, <Col g={1}><span data-w="odometer" data-at="r" aria-label="1284" style={{ font: '700 30px/1.1 var(--display)', fontVariantNumeric: 'tabular-nums', width: 'max-content' }}>{[1, 2, 8, 4].map((d, i) => <span key={i} className="wheel" aria-hidden><span style={v(i, { '--to': `${(-(10 + d) / 20) * 100}%` })}>{'0\n1\n2\n3\n4\n5\n6\n7\n8\n9\n0\n1\n2\n3\n4\n5\n6\n7\n8\n9'}</span></span>)}</span><Tx s={14} m>visitors so far</Tx></Col>, HALF)}
        {line('count', undefined, <Col g={1}><span data-w="countup" data-at="r" ref={money} style={{ font: '700 30px/1.1 var(--display)', fontVariantNumeric: 'tabular-nums', width: 'max-content' }}>$12,480</span><Tx s={14} m>raised for the bridge</Tx></Col>, HALF)}
      </Row>
      <Row wrap g={5}>
        {line('gate', 'scramble', <span ref={gate} style={{ font: '600 18px/1.4 var(--mono)' }}>{GATE}</span>, HALF)}
        {line('line', 'linereveal', ['Bring one bag.', 'Leave with three.'].map((t, i) => <span key={t} className="slot" style={{ display: 'block' }}><span style={v(i)}>{t}</span></span>), { ...HALF, fontSize: 18, lineHeight: 1.3, fontWeight: 600 })}
      </Row>
      {line('pen', undefined, <>Stalls take <b data-w="highlight" data-at="t" className="pen" style={{ fontWeight: 650 }}>cash and cards</b> until late.</>, { fontSize: 17 })}
      <button type="button" className="ki" data-w="marquee" data-at="tr" onClick={() => play('belt')} style={{ overflow: 'hidden' }}>
        <i aria-hidden style={{ zIndex: 1 }}><Play size={13} fill="currentColor" /></i>
        <span key={run.belt ?? 0} className={run.belt ? 'go' : ''} style={{ flex: 1, minWidth: 0, overflow: 'hidden', maskImage: 'linear-gradient(90deg, transparent, #000 5%, #000 92%, transparent)' }}>
          <span className="belt" style={{ whiteSpace: 'nowrap', fontSize: 17, fontWeight: 600 }}>
            {[0, 1].map((n) => <span key={n} aria-hidden={n > 0}>{STALLS.map((t) => <span key={t} style={{ paddingLeft: 26 }}>{t}</span>)}</span>)}
          </span>
        </span>
      </button>
    </Col>
  )
}
