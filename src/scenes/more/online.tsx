import { useEffect, useRef, useState } from 'react'
import { LoaderCircle, Users } from 'lucide-react'
import { Av, Btn, Col, Dial, Pick, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

const SPEED = 0.16
const START = 24
const COVER = 264
const HIDE = 221
const AIM = 200
type Snap = { t: number; x: number; n: number }
type Sim = {
  t: number; me: number; pull: number; srv: number; sent: number; got: number; nextTick: number
  ins: { at: number; lost: boolean }[]; toMe: Snap[]; toKit: Snap[]; mine: Snap[]; kits: Snap[]
  kit: number; fired: number; aim: number; judged: number; rewind: number | null; call: 'waiting' | 'hit' | 'miss'; told: number; meAtHit: number; band: [number, number] | null; end: number
}
const fresh = (): Sim => ({ t: 0, me: START, pull: 0, srv: START, sent: 0, got: 0, nextTick: 0, ins: [], toMe: [], toKit: [], mine: [], kits: [], kit: START, fired: 0, aim: 0, judged: 0, rewind: null, call: 'waiting', told: 0, meAtHit: 0, band: null, end: 0 })
type Set = { lag: number; rate: number; guess: boolean; smooth: boolean; back: boolean; loss: boolean }
const STEP = 8
/** One slice of 8 ms on all three computers. Every message really waits half the lag before it arrives. */
function step(s: Sim, o: Set) {
  s.t += STEP
  const way = o.lag / 2
  if (!s.judged && START + s.sent * STEP * SPEED < COVER + 60) (s.ins.push({ at: s.t + way, lost: o.loss && s.t > 620 && s.t < 900 }), s.sent++)
  while (s.ins[0]?.at <= s.t) {
    const m = s.ins.shift()!
    s.got++
    if (!m.lost && !(s.call === 'hit')) s.srv = Math.min(COVER, s.srv + STEP * SPEED)
  }
  if (s.t >= s.nextTick) {
    s.nextTick += 1000 / o.rate
    const snap = { t: s.t + way, x: s.srv, n: s.got }
    ;(s.toMe.push(snap), s.toKit.push(snap))
  }
  while (s.toMe[0]?.t <= s.t) {
    const n = s.toMe.shift()!
    s.mine = [...s.mine, n].slice(-3)
    if (!o.guess || s.told) continue
    // The server is right. Take its answer, then replay the moves it has not seen yet.
    const right = Math.min(COVER, n.x + (s.sent - n.n) * STEP * SPEED)
    if (Math.abs(right - s.me) > 6) ((s.band = [s.me, right]), (s.pull = s.me - right), (s.me = right))
  }
  while (s.toKit[0]?.t <= s.t) s.kits = [...s.kits, s.toKit.shift()!].slice(-3)
  const see = (l: Snap[]) => {
    const [a, b] = [l.at(-2), l.at(-1)]
    if (!b) return START
    return o.smooth && a ? a.x + (b.x - a.x) * Math.min(1, (s.t - b.t) / (b.t - a.t || 1)) : b.x
  }
  if (!s.told) s.me = o.guess ? Math.min(COVER, s.me + (s.judged ? 0 : STEP * SPEED)) : see(s.mine)
  s.pull *= 0.955
  s.kit = see(s.kits)
  if (!s.fired && s.kit >= AIM) ((s.fired = s.t), (s.aim = s.kit))
  if (s.fired && !s.judged && s.t >= s.fired + way) ((s.judged = s.t), (s.rewind = o.back ? s.aim : null), (s.call = o.back || Math.abs(s.srv - s.aim) < 11 ? 'hit' : 'miss'))
  if (s.judged && !s.told && s.t >= s.judged + way) ((s.told = s.t), (s.meAtHit = s.me))
  if (s.told && s.t > s.told + 260) s.end = 1
}
const Man = ({ x, y, c, down, ghost }: { x: number; y: number; c: string; down?: boolean; ghost?: boolean }) => (
  <g transform={`translate(${x} ${y})`} opacity={ghost ? 0.4 : 1}>
    <circle r="10" fill={down ? 'var(--ink3)' : c} stroke={ghost ? 'var(--ink)' : '#fff'} strokeWidth="2.5" strokeDasharray={ghost ? '4 3' : undefined} />
    {down && <path d="M-5-5L5 5M5-5L-5 5" stroke="#fff" strokeWidth="3" strokeLinecap="round" />}
  </g>
)
const Arena = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 290 96" style={{ display: 'block', width: '100%', borderRadius: 9, background: '#dfe5da', boxShadow: '0 0 0 1px var(--line2)' }}>
    <path d="M0 10H290M0 88H290" stroke="#c9d2c2" strokeWidth="8" />
    {children}
    <path d="M0 47h96v13H0ZM186 47h104v13H186Z" fill="#6f675d" />
    <path d="M0 47h96v5H0ZM186 47h104v5H186Z" fill="#8d8478" />
  </svg>
)
const RIVALS = [['Kit', 1190, 'Ola', 1240, 120], ['Bo', 1225, 'Nia', 1180, 60], ['Ravi', 1210, 'Uma', 1235, 240]] as const

export default function Online({ sel }: SceneProps) {
  const [set, setSet] = useState<Set>({ lag: 120, rate: 30, guess: true, smooth: true, back: true, loss: false })
  const [who, setWho] = useState(0)
  const [seek, setSeek] = useState(false)
  const [, draw] = useState(0)
  const sim = useRef(fresh())
  const raf = useRef(0)
  const timer = useRef(0)
  useEffect(() => () => (cancelAnimationFrame(raf.current), clearTimeout(timer.current)), [])
  const run = (o = set, ahead = false) => {
    cancelAnimationFrame(raf.current)
    const s = (sim.current = fresh())
    // Skip to the interesting moment when the reader asked for that word.
    while (ahead && !s.band && s.t < 4000) step(s, o)
    let was = performance.now()
    let owed = 0
    const go = (now: number) => {
      owed += Math.min(60, now - was)
      was = now
      for (; owed >= STEP; owed -= STEP) step(s, o)
      draw((n) => n + 1)
      if (!s.end) raf.current = requestAnimationFrame(go)
    }
    raf.current = requestAnimationFrame(go)
  }
  const put = (p: Partial<Set>, go = true) => { const o = { ...set, ...p }; setSet(o); if (go) run(o) }
  const find = () => (setSeek(true), clearTimeout(timer.current), (timer.current = window.setTimeout(() => { const n = (who + 1) % 3; setWho(n); setSeek(false); cancelAnimationFrame(raf.current); sim.current = fresh(); setSet((o) => ({ ...o, lag: RIVALS[n][4] })) }, 900)))
  useWhen(sel, { rubberband: () => { if (!sim.current.band) { const o = { ...set, loss: true, guess: true }; setSet(o); run(o, true); draw((n) => n + 1) } } })
  const s = sim.current
  const [kit, ka, ola, oa] = RIVALS[who]
  const me = s.me + s.pull
  const gap = Math.round(Math.abs(me - s.kit))
  const shot = (x: number, live: boolean) => live && <path d={`M146 74L${x} 25`} stroke="#d2382f" strokeWidth="2.5" strokeDasharray="7 5" />
  const fired = s.fired > 0
  const say = !s.t ? `Press the button. You run right, and ${kit} shoots at you.`
    : !s.told ? (fired ? `${kit} fired. The shot is on its way to the server.` : 'Running for the wall on the right.')
    : s.call === 'miss' ? `Miss. ${kit} aimed well, but on the server you were further along.`
    : s.meAtHit > HIDE ? `Hit, though you made it to the wall. ${kit} fired ${Math.round(s.told - s.fired)} ms ago at where you were.`
    : 'Hit, and it feels fair: you were still in the open.'
  const card = (n: string, sub: React.ReactNode, c?: string) => <Row g={6}><Av t={n[0]} s={28} style={c ? { background: c, color: '#fff' } : undefined} /><span style={{ fontSize: 13, lineHeight: 1.2 }}><b>{n}</b><br />{sub}</span></Row>
  return (
    <Col g={8} style={{ width: 'min(100%, 604px)' }}>
      <style>{'.say1{display:block;height:21px}@container stage (max-width:520px){.say1{height:42px}}'}</style>
      <Row data-w="lobby" data-at="tl" wrap g="6px 14px" j="space-between" style={{ padding: '5px 10px', borderRadius: 11, background: 'var(--s2)' }}>
        <Row data-w="party" data-at="b" g={9}><Users size={16} color="var(--ct)" />{card('You', '1204', '#2f5fb8')}{card('Juno', '1216')}</Row>
        <Row g={9} style={{ opacity: seek ? 0.3 : 1, transition: 'opacity 160ms' }}><Tx s={13} m>against</Tx>{card(kit, ka, '#b8453a')}{card(ola, oa)}</Row>
        <Btn data-w="matchmaking" data-at="b" onClick={find} disabled={seek} style={{ minHeight: 34, width: 136, fontSize: 14, background: 'var(--s1)' }}>{seek ? <LoaderCircle size={16} className="spin" /> : 'Find new rivals'}</Btn>
      </Row>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 12px' }}>
        <Col g={3}>
          <Tx b s={13.5}>Your screen</Tx>
          <div>
            <Arena>
              {s.band && <path data-w="rubberband" data-at="t" d={`M${s.band[1]} 25H${s.band[0]}m-5-5l5 5l-5 5`} stroke="var(--c)" strokeWidth="3" strokeDasharray="5 4" fill="none" />}
              {shot(s.aim, s.told > 0)}
              <g data-w="prediction" data-at="tr"><Man x={me} y={25} c="#2f5fb8" down={s.told > 0 && s.call === 'hit'} /></g>
              <Man x={146} y={80} c="#b8453a" />
            </Arena>
          </div>
        </Col>
        <Col g={3}>
          <Tx b s={13.5}>{kit}'s screen</Tx>
          <Arena>
            {shot(s.aim, fired)}
            <g data-w="interpolation" data-at="tr"><Man x={s.kit} y={25} c="#2f5fb8" down={s.told > 0 && s.call === 'hit'} /></g>
            <Man x={146} y={80} c="#b8453a" />
          </Arena>
        </Col>
        <Col g={3}>
          <Tx b s={13.5}>The server, in between</Tx>
          <div data-w="authoritative" data-at="tl">
            <Arena>
              {s.rewind !== null && <g data-w="lagcomp" data-at="t"><Man x={s.rewind} y={25} c="none" ghost /></g>}
              {shot(s.aim, s.judged > 0)}
              <Man x={s.srv} y={25} c="#2f5fb8" down={s.judged > 0 && s.call === 'hit'} />
              <Man x={146} y={80} c="#b8453a" />
            </Arena>
          </div>
        </Col>
        <Col g={3} j="flex-end">
          <Row data-w="hitreg" data-at="tr" j="space-between" style={{ fontSize: 14 }}>The server's call <b style={{ color: s.call === 'hit' ? 'var(--bad)' : 'var(--ink)' }}>{s.call}</b></Row>
          <Row data-w="desync" data-at="r" j="space-between" style={{ fontSize: 14 }}>Screens apart by <b style={{ fontVariantNumeric: 'tabular-nums' }}>{gap} px</b></Row>
          <Btn v="main" onClick={() => run()} style={{ marginTop: 3 }}>Run for the wall</Btn>
        </Col>
      </div>
      <Tx s={14.5} role="status" className="say1">{say}</Tx>
      <Row wrap g="4px 20px">
        <Dial t="Lag, there and back" w="rtt" at="tl" v={set.lag} set={(lag) => put({ lag }, false)} min={0} max={400} step={20} unit=" ms" />
        <Row data-w="tickrate" data-at="r" g={8}><Tx s={14}>Updates a second</Tx><Pick v={String(set.rate)} set={(r) => put({ rate: +r })} of={['10', '30', '60']} /></Row>
      </Row>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '0 20px' }}>
        <Tick on={set.guess} set={(guess) => put({ guess })}>Move me before the server agrees</Tick>
        <Tick on={set.back} set={(back) => put({ back })} data-w="lagcomp" data-at="r">Judge by what the shooter saw</Tick>
        <Tick on={set.smooth} set={(smooth) => put({ smooth })}>Smooth out the other player</Tick>
        <Tick on={set.loss} set={(loss) => put({ loss })} data-w="packetloss" data-at="r">Lose messages for a moment</Tick>
      </div>
    </Col>
  )
}
