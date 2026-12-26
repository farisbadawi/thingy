import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Play, RotateCw } from 'lucide-react'
import { Btn, Col, Pic, Pick, Row, Tick, Tx, Win, type SceneProps } from '../../ui/kit'

const TIME = { quick: 100, short: 400, long: 5000 }
const WAIT = 200
const LEAST = 500
type Phase = 'ready' | 'wait' | 'busy' | 'done'
const CSS = `
.lo { position: relative; height: 92px; border-radius: 9px; overflow: hidden; background: var(--s2); display: grid; place-items: center; }
.lo > * { grid-area: 1 / 1; }
.lo .show { position: absolute; inset: 0; border-radius: 0; height: 100%; opacity: 0; transition: opacity 320ms; }
.lo-done .show { opacity: 1; }
.lo .wip { transition: opacity 160ms; }
.lo-wait .wip, .lo-done .wip { opacity: 0; }
.lo i, .lo-ind i { animation-play-state: paused !important; }
.lo-busy i { animation-play-state: running !important; }
.lo .turn { width: 34px; height: 34px; border-radius: 50%; border: 4px solid var(--s3); border-top-color: var(--c); animation: spin 800ms linear infinite; }
.lo .dot { display: block; width: 11px; height: 11px; border-radius: 50%; background: var(--c); animation: lo-hop 900ms ease-in-out infinite; }
.lo .band { position: absolute; inset: 0; background: linear-gradient(100deg, transparent 20%, color-mix(in oklab, var(--s1) 85%, transparent) 50%, transparent 80%); animation: lo-band 1500ms ease-in-out -750ms infinite; }
.lo .beat { position: absolute; inset: 0; background: var(--s3); animation: lo-beat 1800ms ease-in-out infinite; }
.lo-ind { position: relative; height: 4px; overflow: hidden; background: var(--s3); }
.lo-ind i { position: absolute; inset: 0 65% 0 0; background: var(--c); animation: lo-run 1300ms cubic-bezier(.5,0,.4,1) -500ms infinite; }
@keyframes lo-hop { 0%, 55%, 100% { transform: none; } 25% { transform: translateY(-12px); } }
@keyframes lo-band { from { transform: translateX(-100%); } to { transform: translateX(100%); } }
@keyframes lo-beat { 50% { opacity: .35; } }
@keyframes lo-run { from { transform: translateX(-100%); } to { transform: translateX(300%); } }`

export default function Loaders(_: SceneProps) {
  const [how, setHow] = useState<keyof typeof TIME>('long')
  const [kind, setKind] = useState(true)
  const [phase, setPhase] = useState<Phase>('ready')
  const [p, setP] = useState(0.4)
  const [seen, setSeen] = useState<[from: number, to: number, end: number] | null>(null)
  const jobs = useRef<number[]>([])
  const stop = () => (jobs.current.forEach(clearTimeout), clearInterval(jobs.current[0]), (jobs.current = []))
  useEffect(() => () => void stop(), [])
  const load = (to = how, nice = kind) => {
    stop()
    const total = TIME[to]
    const from = nice ? WAIT : 0
    const shown = total > from
    const till = shown ? (nice ? Math.max(total, WAIT + LEAST) : total) : total
    const t0 = performance.now()
    setP(0)
    setSeen(null)
    setPhase(from ? 'wait' : 'busy')
    const at = (ms: number, f: () => void) => jobs.current.push(window.setTimeout(f, ms))
    jobs.current.push(window.setInterval(() => setP(Math.min(1, (performance.now() - t0) / total)), 100))
    if (from && shown) at(from, () => setPhase('busy'))
    at(till, () => (stop(), setP(1), setPhase('done'), setSeen([from, shown ? till : from, total])))
  }
  const left = Math.ceil((TIME[how] * (1 - p)) / 1000)
  const running = phase === 'busy' || phase === 'wait'
  const said = phase === 'ready' ? 'Six photos are waiting' : phase === 'done' ? 'All six photos are here' : p < 0.16 ? 'Finding your album' : p > 0.92 ? 'Putting them in place' : `Getting photo ${Math.min(6, Math.ceil(((p - 0.14) / 0.78) * 6))} of 6`
  const tile = (w: string, k: number, wip: React.ReactNode) => (
    <div className={'lo lo-' + phase} data-w={w} data-at={k < 3 ? 't' : 'b'}>
      <Pic k={k} className="show" />
      <div className="wip" style={{ display: 'grid', placeItems: 'center', position: 'absolute', inset: 0 }}>{wip}</div>
    </div>
  )
  const span = (a: number, b: number): CSSProperties => ({ position: 'absolute', top: 0, bottom: 0, left: `${a / 10}%`, width: `${(b - a) / 10}%` })
  return (
    <Col g={12} style={{ width: 'min(100%, 600px)' }}>
      <style>{CSS}</style>
      <Row wrap g="8px 12px">
        <Btn v="main" onClick={() => load()} style={{ minWidth: 158 }}>
          {phase === 'ready' ? <Play size={16} /> : <RotateCw size={16} />} {phase === 'ready' ? 'Load the album' : 'Load it again'}
        </Btn>
        <Pick v={how} set={(v) => (setHow(v), load(v))} of={{ quick: '0.1 s', short: '0.4 s', long: '5 s' }} />
        <Tick on={kind} set={(v) => (setKind(v), load(how, v))}>No flicker</Tick>
      </Row>
      <Win bar={false}>
        <div className={'lo-ind lo-' + phase} data-w="indeterminate" data-at="tr">
          <i style={{ opacity: phase === 'done' || phase === 'wait' ? 0 : 1 }} />
        </div>
        <Row j="space-between" p="10px 16px 9px">
          <Tx b s={16}>Harbor walk</Tx>
          <Tx s={14} m>6 photos</Tx>
        </Row>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, padding: '0 16px' }}>
          {tile('spinner', 0, <i className="turn" />)}
          {tile('ring', 1, (
            <span style={{ position: 'relative', display: 'grid', placeItems: 'center' }}>
              <svg width={52} height={52} viewBox="0 0 52 52" style={{ transform: 'rotate(-90deg)' }} fill="none" strokeWidth={5} strokeLinecap="round" aria-hidden>
                <circle cx={26} cy={26} r={22} stroke="var(--s3)" />
                <circle cx={26} cy={26} r={22} stroke="var(--c)" pathLength={100} strokeDasharray="100 100" strokeDashoffset={100 - p * 100} style={{ transition: 'stroke-dashoffset 140ms linear' }} />
              </svg>
              <Tx s={13} b style={{ position: 'absolute', fontVariantNumeric: 'tabular-nums' }}>{Math.round(p * 100)}</Tx>
            </span>
          ))}
          {tile('dots', 2, <Row g={7}>{[0, 1, 2].map((i) => <i key={i} className="dot" style={{ animationDelay: `${i * 130}ms` }} />)}</Row>)}
          {tile('shimmer', 3, <i className="band" />)}
          {tile('pulse', 4, <i className="beat" />)}
          {tile('blurup', 5, <Pic k={1} style={{ position: 'absolute', inset: 0, borderRadius: 0, filter: 'blur(9px)', transform: 'scale(1.2)' }} />)}
        </div>
        <Col g={7} p="13px 16px 15px">
          <Row j="space-between">
            <Tx s={14} data-w="message" data-at="l" b>{said}</Tx>
            <Tx s={14} data-w="timeleft" data-at="r" m style={{ fontVariantNumeric: 'tabular-nums' }}>{phase === 'done' ? 'Done' : phase === 'ready' ? `Takes ${TIME[how] / 1000} s` : left > 1 ? `About ${left} seconds left` : 'Almost there'}</Tx>
          </Row>
          <div data-w="determinate" data-at="b" style={{ height: 9, borderRadius: 9, overflow: 'hidden', background: 'var(--s3)' }}>
            <div style={{ height: '100%', borderRadius: 9, background: 'var(--c)', transform: `translateX(${p * 100 - 100}%)`, transition: running ? 'transform 140ms linear' : undefined }} />
          </div>
        </Col>
      </Win>
      <Col g={5}>
        <div style={{ position: 'relative', height: 34, borderRadius: 8, overflow: 'hidden', background: 'var(--s2)', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', opacity: kind ? 1 : 0.4, transition: 'opacity 200ms' }}>
          <div data-w="delay" data-at="bl" style={{ ...span(0, WAIT), display: 'grid', placeItems: 'center end', paddingRight: 4, background: 'repeating-linear-gradient(115deg, var(--s3) 0 5px, transparent 5px 10px)' }}><b style={{ padding: '0 5px', borderRadius: 4, background: 'var(--s2)', color: 'var(--ink2)' }}>0.2 s</b></div>
          <div data-w="mintime" data-at="b" style={{ ...span(WAIT, WAIT + LEAST), display: 'grid', placeItems: 'center', background: 'color-mix(in oklab, var(--c) 24%, var(--s1))', color: 'var(--ct)' }}>stays 0.5 s</div>
          {TIME[how] < 1000 && <div style={{ ...span(TIME[how], TIME[how] + 6), background: 'var(--ink)' }} />}
        </div>
        <Tx s={14} style={{ minHeight: 38, color: 'var(--ink2)' }}>
          {!seen ? 'Loaders wait 0.2 s before they show, then stay at least 0.5 s.' : seen[0] === seen[1] ? `The load took ${seen[2] / 1000} s, so no loader was needed.` : seen[1] - seen[0] < 450 ? `The loader blinked on for only ${(seen[1] - seen[0]) / 1000} s. That is a flicker.` : `The load took ${seen[2] / 1000} s. The loader was on screen for ${(seen[1] - seen[0]) / 1000} s.`}
        </Tx>
      </Col>
    </Col>
  )
}
