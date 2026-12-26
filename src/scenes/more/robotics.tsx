import { useEffect, useMemo, useRef, useState } from 'react'
import { Hand, Play, Undo2 } from 'lucide-react'
import { calm } from '../../lib'
import { Btn, Col, Dial, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'

const HOME = 20
const STOP = 150
const SECONDS = 4
type Gains = { p: number; i: number; d: number }
/** One move of the shoulder, worked out with real physics: the motor pushes, weight pulls down, friction slows it. */
function move(from: number, to: number, g: Gains, grams: number) {
  const dt = 1 / 600
  const pull = 180 + grams * 1.1
  const path = [from], force = [0]
  let [a, v, sum, stopped, peak, still] = [from, 0, 0, false, 0, 0]
  const way = Math.sign(to - from) || 1
  for (let k = 1; k <= SECONDS * 600; k++) {
    const off = to - a
    if (Math.abs(off) < 15) sum += off * dt
    const push = stopped ? pull * Math.cos((a * Math.PI) / 180) : Math.max(-1400, Math.min(1400, g.p * 14 * off + g.i * 60 * sum - g.d * 2.4 * v))
    v += (push - pull * Math.cos((a * Math.PI) / 180) - 0.8 * v) * dt
    if (stopped) v = 0
    a += v * dt
    if (a >= STOP) ((a = STOP), (stopped = true))
    if (a < 0) ((a = 0), (v = 0))
    peak = Math.max(peak, (a - to) * way)
    if (Math.abs(a - to) > 3) still = k / 600
    if (k % 10 === 0) (path.push(a), force.push(Math.abs(push) / 1400))
  }
  return { to, path, force, peak, still: still < SECONDS - 0.2 ? still : 0, stopped }
}
const WOBBLY: Gains = { p: 5, i: 0, d: 1 }
const X = (k: number) => 30 + (k / (SECONDS * 60)) * 236
const Y = (a: number) => 112 - (a / 160) * 104

export default function Robotics({ sel }: SceneProps) {
  const [g, setG] = useState(WOBBLY)
  const [target, setTarget] = useState(90)
  const [grams, setGrams] = useState(200)
  const [run, setRun] = useState(() => move(HOME, 90, WOBBLY, 200))
  const [k, setK] = useState(SECONDS * 60)
  const [steps, setSteps] = useState(30)
  const [shut, setShut] = useState(true)
  const raf = useRef(0)
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  const end = SECONDS * 60
  const busy = k < end
  const angle = run.path[k]
  const up = Math.abs(run.path[end] - HOME) > 12 && run.to !== HOME
  const play = (to: number) => {
    const next = move(angle, to, g, grams)
    setRun(next)
    if (calm()) return setK(end)
    setK(0)
    const t0 = performance.now()
    const tick = () => {
      const i = Math.min(end, Math.round(((performance.now() - t0) / 1000) * 60))
      setK(i)
      if (i < end) raf.current = requestAnimationFrame(tick)
    }
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(tick)
  }
  const again = () => (cancelAnimationFrame(raf.current), setG(WOBBLY), setRun(move(HOME, 90, WOBBLY, 200)), setTarget(90), setGrams(200), setK(end))
  const sway = { p: 5, i: 3, d: 5 }
  useWhen(sel, { overshoot: () => over || again(), settling: () => calmAt || (again(), setG(sway), setRun(move(HOME, 90, sway, 200))) })
  const goal = busy || run.to === HOME ? run.to : target
  const off = Math.round(goal - angle)
  const line = useMemo(() => run.path.map((a, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(a).toFixed(1)}`), [run])
  const top = run.path.reduce((b, a, i) => ((a - run.path[b]) * Math.sign(run.to - run.path[0] || 1) > 0 ? i : b), 0)
  const over = run.peak > 1.5 && k >= top
  const calmAt = run.still > 0 && k >= run.still * 60
  const say = busy ? 'Moving...' : run.stopped ? 'It hit the switch, so the motor was cut.' : `${run.peak > 1.5 ? `Went ${Math.round(run.peak)}° too far. ` : 'Never went too far. '}${run.still ? `Still after ${run.still.toFixed(1)} s.` : Math.abs(run.path[end] - run.to) > 3 ? 'Stopped short.' : 'Still swinging.'}`
  const rad = (a: number, r: number) => [104 + r * Math.cos((a * Math.PI) / 180), 176 - r * Math.sin((a * Math.PI) / 180)]
  const [tx, ty] = rad(goal, 112)
  const [ux, uy] = rad(goal, 34)
  const [lx, ly] = rad(STOP + 7, 62)
  const tune = (t: string, key: keyof Gains) => <Dial t={t} v={g[key]} set={(v) => setG({ ...g, [key]: v })} min={0} max={10} step={0.5} />
  return (
    <Col g={10} style={{ width: 'min(100%, 600px)' }}>
      <Row wrap g="8px 12px">
        <Btn v="main" onClick={() => play(up ? HOME : target)} disabled={busy} style={{ width: 138 }}>{up ? <Undo2 size={16} /> : <Play size={16} />} {up ? 'Go back' : 'Go'}</Btn>
        <Btn onClick={() => setShut(!shut)} style={{ width: 118 }}><Hand size={16} /> {shut ? 'Let go' : 'Grab'}</Btn>
        <Tx s={13} m data-w="dof" data-at="t">3 joints that move</Tx>
        <Tx s={14} b role="status" style={{ flex: '1 1 210px', minHeight: 20 }}>{say}</Tx>
      </Row>
      <Row wrap g="8px 20px" a="stretch">
        <svg viewBox="0 0 300 236" style={{ flex: '1 1 290px', minWidth: 0, maxWidth: 'clamp(0px, 70cqw, 360px)', margin: '0 auto', overflow: 'visible' }} role="img" aria-label={`A robot arm at ${Math.round(angle)} degrees`}>
          <rect x="0" y="212" width="300" height="10" rx="3" fill="var(--s3)" />
          <g data-w="setpoint" data-at="tr"><path d={`M${ux} ${uy}L${tx} ${ty}`} stroke="var(--ct)" strokeWidth="2.5" strokeDasharray="3 7" strokeLinecap="round" /><circle cx={tx} cy={ty} r="6.5" fill="none" stroke="var(--ct)" strokeWidth="2.5" /></g>
          <g data-w="limitswitch" data-at="l"><rect x={lx - 11} y={ly - 9} width="22" height="18" rx="4" fill={run.stopped && !busy ? 'var(--bad)' : 'var(--ink2)'} /><path d={`M${lx + 11} ${ly - 5}L${lx + 20} ${ly - 11}`} stroke="var(--ink2)" strokeWidth="4" strokeLinecap="round" /></g>
          <path d="M76 212L88 176H120L132 212Z" fill="var(--ink2)" />
          <g style={{ transform: `translate(104px, 176px) rotate(${-angle}deg)` }}>
            <rect x="0" y="-10" width="92" height="20" rx="10" fill="var(--c)" />
            <g style={{ transform: `translate(92px, 0) rotate(${steps * 1.8 - 90}deg)`, transition: 'transform 200ms var(--out)' }}>
              <rect x="0" y="-7" width="62" height="14" rx="7" fill="color-mix(in oklab, var(--c) 62%, var(--s1))" />
              <g data-w="endeffector" data-at="r" style={{ transform: 'translate(62px, 0)' }}>
                {shut && <rect x="10" y="-9" width="18" height="18" rx="3" fill="#c98a4b" />}
                {[1, -1].map((s) => <path key={s} d={`M2 0L6 ${s * 11}H26`} transform={shut ? undefined : `rotate(${s * 22})`} fill="none" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />)}
              </g>
              <rect data-w="servo" data-at="b" x="50" y="-9" width="17" height="18" rx="4" fill="var(--ink)" />
            </g>
            <rect data-w="stepper" data-at="tr" x="78" y="-14" width="28" height="28" rx="5" fill="var(--ink)" /><circle cx="92" r="5" fill="var(--s1)" />
          </g>
          <circle data-w="actuator" data-at="bl" cx="104" cy="176" r="22" fill="var(--ink)" />
          <g data-w="encoder" data-at="br"><circle cx="104" cy="176" r="13" fill="var(--s1)" /><g style={{ transform: `translate(104px, 176px) rotate(${-angle}deg)` }}>{Array.from({ length: 12 }, (_, i) => <path key={i} d="M8 0H12" transform={`rotate(${i * 30})`} stroke={i ? 'var(--ink3)' : 'var(--bad)'} strokeWidth={i ? 1.6 : 3.4} />)}</g></g>
        </svg>
        <Col f="1 1 250px" g={4}>
          <svg viewBox="0 0 270 128" style={{ width: '100%', overflow: 'visible' }} role="img" aria-label="The angle of the arm over time">
            <path d="M30 6V112H268" fill="none" stroke="var(--line2)" strokeWidth="1.5" />
            <path d={`M30 ${Y(run.to)}H268`} stroke="var(--ct)" strokeWidth="1.8" strokeDasharray="3 6" />
            <text x="25" y={Y(run.to) + 4} fontSize="13" textAnchor="end" fill="var(--ct)">{run.to}°</text>
            {over && <g data-w="overshoot" data-at="t"><path d={`M${X(top)} ${Y(run.to)}V${Y(run.path[top])}`} stroke="var(--bad)" strokeWidth="9" opacity=".45" /></g>}
            {calmAt && <g data-w="settling" data-at="b"><path d={`M${X(run.still * 60)} 20V112`} stroke="var(--ok)" strokeWidth="2" /><text x={X(run.still * 60) + 5} y="106" fontSize="13" fill="var(--ok)">still</text></g>}
            <path d={line.slice(0, k + 1).join('')} fill="none" stroke="var(--c)" strokeWidth="3" strokeLinejoin="round" />
            <text x="268" y="126" fontSize="13" textAnchor="end" fill="var(--ink3)">4 seconds</text>
          </svg>
          <Col data-w="pid" data-at="tr" g={0}>
            {tune('Push if it is far off (P)', 'p')}
            {tune('Push if it stays short (I)', 'i')}
            {tune('Brake as it gets close (D)', 'd')}
          </Col>
        </Col>
      </Row>
      <Row j="space-between" wrap g="4px 14px" style={{ minHeight: 24, padding: '8px 12px', borderRadius: 10, background: 'var(--s2)', fontSize: 14 }}>
        <span data-w="feedbackl" data-at="tl" style={{ flex: '1 1 235px', fontVariantNumeric: 'tabular-nums' }}>Sees {Math.round(angle)}°, wants {goal}°, {Math.abs(off) < 1 ? 'so it holds' : off > 0 ? `${off}° short` : `${-off}° too far`}</span>
        <Row data-w="torque" data-at="tr" g={8} style={{ flex: '1 1 220px' }}><Tx s={13} m>Motor effort</Tx><span style={{ flex: 1, height: 9, borderRadius: 9, background: 'var(--s3)', overflow: 'hidden' }}><i style={{ display: 'block', height: '100%', background: 'var(--c)', transformOrigin: 'left', transform: `scaleX(${run.stopped && !busy ? 0 : Math.min(1, run.force[k])})` }} /></span></Row>
      </Row>
      <Row wrap g="6px 18px">
        <Dial t="Target" v={target} set={setTarget} min={40} max={140} step={5} unit="°" />
        <Dial t="Weight it lifts" v={grams} set={setGrams} min={0} max={500} step={50} unit=" g" />
        <Dial t="Elbow steps" v={steps} set={setSteps} min={0} max={60} />
      </Row>
    </Col>
  )
}
