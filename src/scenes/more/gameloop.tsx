import { useEffect, useRef, useState } from 'react'
import { Hand, Pencil, RefreshCw, Save, StepForward, Undo2 } from 'lucide-react'
import { Btn, Col, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'
import { calm } from '../../lib'

type Fly = { live: boolean; x: number; y: number; vx: number; w: number }
type Mood = 'waiting' | 'aiming' | 'tongue out' | 'eating'
type World = { ticks: number; rng: number; score: number; mood: Mood; left: number; prey: number; next: number; flies: Fly[] }
const DT = 1000 / 60
const TURN: Record<Mood, [Mood, number]> = { waiting: ['aiming', 9], aiming: ['tongue out', 8], 'tongue out': ['eating', 14], eating: ['waiting', 0] }
const MOODS = Object.keys(TURN) as Mood[]
const world = (seed: number): World => ({ ticks: 0, rng: seed * 7919 + 1, score: 0, mood: 'waiting', left: 0, prey: -1, next: 1, flies: Array.from({ length: 5 }, () => ({ live: false, x: 0, y: 0, vx: 0, w: 0 })) })
const MOUTH = [262, 158]
/** One tick of the game: the same amount of game time, every time. */
function tick(o: World, tap: boolean): World {
  const s: World = { ...o, ticks: o.ticks + 1, flies: o.flies.map((f) => ({ ...f })) }
  const rnd = () => ((s.rng = (s.rng * 48271) % 2147483647), s.rng / 2147483647)
  for (const f of s.flies) if (f.live) ((f.x += f.vx), (f.y += Math.sin(s.ticks / 9 + f.w) * 1.1), f.x > 392 && (f.live = false))
  if (--s.next <= 0) {
    const free = s.flies.find((f) => !f.live)
    if (free) Object.assign(free, { live: true, x: 52, y: 44 + rnd() * 66, vx: 1.5 + rnd() * 1.6, w: rnd() * 6 })
    s.next = 26 + Math.floor(rnd() * 44)
  }
  if (s.mood === 'waiting') {
    if (tap) ((s.mood = 'aiming'), (s.left = TURN.aiming[1]))
  } else if (--s.left <= 0) {
    if (s.mood === 'aiming') {
      s.prey = s.flies.findIndex((f) => f.live && Math.hypot(f.x - MOUTH[0], f.y - MOUTH[1]) < 132)
      if (s.prey >= 0) ((s.flies[s.prey].live = false), s.score++)
    }
    ;[s.mood, s.left] = [TURN[s.mood][0], TURN[TURN[s.mood][0]][1]]
  }
  return s
}

export default function Loop({ sel }: SceneProps) {
  const [seed, setSeed] = useState(7)
  const [now, setNow] = useState(() => { let w = world(7); for (let i = 0; i < 70; i++) w = tick(w, false); return w })
  const [shown, setShown] = useState(now)
  const [slow, setSlow] = useState(false)
  const [stage, setStage] = useState(-1)
  const [film, setFilm] = useState<string[]>(() => Array(20).fill('ok'))
  const [saved, setSaved] = useState<World | null>(null)
  const [down, setDown] = useState(false)
  const live = useRef({ now, slow, tap: false, raf: 0, timers: [] as number[] })
  live.current.slow = slow
  const L = live.current
  const stop = () => (cancelAnimationFrame(L.raf), (L.raf = 0), L.timers.forEach(clearTimeout), (L.timers = []))
  useEffect(() => () => void stop(), []) // eslint-disable-line react-hooks/exhaustive-deps
  const put = (w: World) => (stop(), (L.now = w), setNow(w), setShown(w), setStage(-1))
  const work = () => { for (let i = 0; i < (L.slow ? 2 : 1); i++) L.now = tick(L.now, L.tap && i === 0); L.tap = false; setNow(L.now) }
  const strip = () => setFilm((f) => [...f, ...(L.slow ? ['late', 'ok'] : ['ok'])].slice(-20))
  const step = () => {
    stop()
    setShown(L.now)
    const gap = calm() ? 0 : 170
    setStage(0)
    L.timers = [window.setTimeout(() => (setStage(1), work()), gap), window.setTimeout(() => (setStage(2), setShown(L.now), strip()), gap * 2), window.setTimeout(() => setStage(-1), gap * 4)]
  }
  const run = () => {
    stop()
    setDown(true)
    let n = 0
    const go = () => {
      L.raf = requestAnimationFrame(go)
      if (L.slow && n++ % 2) return
      ;(work(), setShown(L.now), strip())
    }
    L.raf = requestAnimationFrame(go)
  }
  const rest = () => down && (stop(), setDown(false))
  const reseed = (n: number) => (setSeed(n), put(world(n)))
  useWhen(sel, { dropped: () => film.includes('late') || (setSlow(true), setFilm((f) => [...f.slice(4), 'ok', 'late', 'ok', 'late'])) })
  const ms = { poll: 0.4, tick: slow ? 4.2 : 2.1, render: slow ? 22.6 : 7.3 }
  const total = ms.poll + ms.tick + ms.render
  const s = shown
  const prey = s.prey >= 0 ? s.flies[s.prey] : null
  const out = s.mood === 'tongue out'
  const press = () => ((L.tap = true), L.raf || step())
  return (
    <Col g={11} style={{ width: 'min(100%, 600px)' }}>
      <Row wrap g={12} a="stretch">
        <svg data-w="frame" data-at="tl" viewBox="0 0 380 214" style={{ flex: '1 1 320px', minWidth: 0, display: 'block', borderRadius: 12, background: '#cfe3d2', boxShadow: '0 0 0 1px var(--line2)' }} role="img" aria-label="A frog catching flies">
          <path d="M0 176Q90 166 190 176T380 176V320H0Z" fill="#5b9a94" />
          <path d="M196 184a66 13 0 1 0 132 0a66 13 0 1 0-132 0" fill="#3d7c4b" />
          <g data-w="spawner" data-at="t">
            <path d="M34 320V84" stroke="#4f7a43" strokeWidth="6" />
            <path d="M34 30c10 0 13 12 13 32s-4 30-13 30s-13-10-13-30S24 30 34 30Z" fill="#7a5230" />
            <ellipse cx="42" cy="58" rx="5" ry="8" fill="#2c1c10" />
          </g>
          {s.flies.map((f, i) => f.live && (
            <g key={i} data-w={i === s.flies.findIndex((q) => q.live) ? 'entity' : undefined} data-at="t" transform={`translate(${f.x} ${f.y})`}>
              <ellipse cx="-3" cy="-6" rx="4" ry="7" fill="#fff" opacity=".85" transform="rotate(-26)" />
              <ellipse cx="4" cy="-6" rx="4" ry="7" fill="#fff" opacity=".85" transform="rotate(26)" />
              <ellipse rx="7" ry="5" fill="#23262c" />
            </g>
          ))}
          {out && <path d={`M${MOUTH[0]} ${MOUTH[1]}L${prey ? prey.x : 200} ${prey ? prey.y : 70}`} stroke="#e4677c" strokeWidth="7" strokeLinecap="round" />}
          <g transform={`translate(262 184) scale(1 ${s.mood === 'aiming' ? 0.84 : 1})`}>
            <path d="M-36 0C-40-24-22-40 0-40S40-24 36 0Z" fill="#4c9a45" />
            <circle cx="-15" cy="-40" r="10" fill="#4c9a45" />
            <circle cx="15" cy="-40" r="10" fill="#4c9a45" />
            <circle cx="-16" cy="-42" r="5" fill="#fff" /><circle cx="14" cy="-42" r="5" fill="#fff" />
            <circle cx="-18" cy="-43" r="2.6" fill="#14161a" /><circle cx="12" cy="-43" r="2.6" fill="#14161a" />
            <path d={s.mood === 'eating' ? 'M-16-20Q0-8 16-20' : 'M-14-20H14'} stroke="#26521f" strokeWidth="4" strokeLinecap="round" fill="none" />
          </g>
          <text x="368" y="26" textAnchor="end" fontSize="16" fontWeight="700" fill="#1f3b2a">Eaten {s.score}</text>
        </svg>
        <Col f="1 1 180px" g={9} j="space-between">
          <Col data-w="statemachine" data-at="tr" g={4}>
            <Tx s={13} m>The frog is</Tx>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
              {MOODS.map((m) => (
                <span key={m} style={{ padding: '5px 8px', borderRadius: 7, fontSize: 13.5, fontWeight: m === s.mood ? 650 : 450, background: m === s.mood ? 'var(--c)' : 'var(--s2)', color: m === s.mood ? 'var(--ci)' : 'var(--ink2)' }}>{m}</span>
              ))}
            </div>
          </Col>
          <Col data-w="pool" data-at="r" g={4}>
            <Tx s={13} m>Five flies, used again and again</Tx>
            <Row g={5}>
              {s.flies.map((f, i) => (
                <span key={i} style={{ flex: 1, height: 26, borderRadius: 6, display: 'grid', placeItems: 'center', boxShadow: 'inset 0 0 0 1.5px var(--line2)', background: f.live ? 'color-mix(in oklab, var(--c) 20%, var(--s1))' : 'none', fontSize: 13, color: f.live ? 'var(--ct)' : 'var(--ink3)', fontWeight: 600 }}>{i + 1}</span>
              ))}
            </Row>
          </Col>
          <Row g={6} j="space-between">
            <Tx s={13} m data-w="seed" data-at="l">Seed <b style={{ color: 'var(--ink)', display: 'inline-block', width: 22 }}>{seed}</b></Tx>
            <Btn aria-label="Start again with the same seed" onClick={() => reseed(seed)} style={{ minHeight: 30, padding: '0 9px', fontSize: 13 }}>Again</Btn>
            <Btn onClick={() => reseed((seed * 5 + 3) % 97)} style={{ minHeight: 30, padding: '0 9px', fontSize: 13 }}><RefreshCw size={13} /> New</Btn>
          </Row>
          <Row data-w="savefile" data-at="r" g={6} style={{ height: 34, borderRadius: 8, padding: '0 4px 0 10px', boxShadow: 'inset 0 0 0 1.5px var(--line2)' }}>
            <Tx s={13} mono style={{ flex: 1, whiteSpace: 'nowrap' }}>{saved ? `tick ${saved.ticks}` : 'no save yet'}</Tx>
            <Btn v="icon" aria-label="Save the game" onClick={() => setSaved(L.now)} style={{ width: 28, height: 28 }}><Save size={15} /></Btn>
            <Btn v="icon" aria-label="Load the saved game" disabled={!saved} onClick={() => saved && put(saved)} style={{ width: 28, height: 28 }}><Undo2 size={15} /></Btn>
          </Row>
        </Col>
      </Row>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
        {([['poll', Hand, 'Read keys'], ['tick', RefreshCw, 'Move'], ['render', Pencil, 'Draw']] as const).map(([k, I, t], i) => (
          <Row key={k} data-w={k} data-at="t" g={7} style={{ height: 36, padding: '0 10px', borderRadius: 8, background: stage === i ? 'var(--ink)' : 'var(--s2)', color: stage === i ? 'var(--bg)' : 'var(--ink)', fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap', transition: 'background 120ms' }}>
            <I size={15} className="hide-s" /> {t}
            {k === 'tick' && <span data-w="fixedstep" data-at="b" style={{ fontWeight: 500, opacity: 0.8 }}>{slow ? 'twice' : 'once'}</span>}
            <span style={{ marginLeft: 'auto', fontSize: 13, fontWeight: 450, fontVariantNumeric: 'tabular-nums' }}>{ms[k]}<span className="hide-s"> ms</span></span>
          </Row>
        ))}
      </div>
      <div style={{ position: 'relative', height: 44 }}>
        <div style={{ position: 'absolute', inset: '4px 0 auto', height: 14, borderRadius: 7, background: 'var(--s2)' }} />
        <div style={{ position: 'absolute', left: 0, top: 4, height: 14, width: '100%', borderRadius: 7, background: total > DT ? 'var(--bad)' : 'var(--c)', transformOrigin: '0 0', clipPath: `inset(0 ${100 - (total / 34) * 100}% 0 0 round 7px)` }} />
        <div data-w="budget" data-at="r" style={{ position: 'absolute', left: `${(DT / 34) * 100}%`, top: 0, height: 22, borderLeft: '3px solid var(--ink)' }} />
        <Tx s={13} style={{ position: 'absolute', left: 0, bottom: 0, color: total > DT ? 'var(--bad)' : 'var(--ink2)' }}>This frame takes {total.toFixed(1)} ms</Tx>
        <Tx s={13} m style={{ position: 'absolute', left: `${(DT / 34) * 100}%`, bottom: 0 }}><span style={{ paddingLeft: 0 }}>{DT.toFixed(1)} ms is the limit</span></Tx>
      </div>
      <Row g={3} aria-label="The last 20 screen refreshes">
        {film.map((f, i) => (
          <i key={i} data-w={f === 'late' && i === film.lastIndexOf('late') ? 'dropped' : undefined} data-at="b" style={{ flex: 1, height: 15, borderRadius: 3, background: f === 'ok' ? 'color-mix(in oklab, var(--c) 42%, var(--s1))' : 'none', boxShadow: f === 'ok' ? 'none' : 'inset 0 0 0 2px var(--bad)' }} />
        ))}
      </Row>
      <Row wrap g="8px 8px">
        <Btn v="main" onClick={step}><StepForward size={17} /> Step one frame</Btn>
        <Btn onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), run())} onPointerUp={rest} onPointerCancel={rest} onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && !e.repeat && run()} onKeyUp={rest} onBlur={rest} style={{ touchAction: 'none', userSelect: 'none' }}>Hold to run</Btn>
        <Btn onClick={press}>Snap at a fly</Btn>
        <Tick on={slow} set={setSlow} style={{ marginLeft: 'auto' }}>Slow computer</Tick>
      </Row>
    </Col>
  )
}
