import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as PE } from 'react'
import { ArrowLeft, ArrowRight, ArrowUp, Footprints } from 'lucide-react'
import { Btn, Col, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

/** The level. # is solid, ^ is spikes, % only looks solid. One letter is one tile. */
const MAP = [
  '..................................................',
  '......................................#...........',
  '............................#####.....#...........',
  '............................##%%%.................',
  '......##.................#..##%%%...#...#.........',
  '###########..#####################################',
  '###########^^#####################################',
]
const T = 34
const N = MAP[0].length
const at = (c: number, r: number) => (c < 0 || c >= N ? '#' : (MAP[r]?.[c] ?? '.'))
const solid = (x: number, y: number) => at(Math.floor(x), Math.floor(y)) === '#'
const COINS = [[10.4, 3.5], [11.5, 2.7], [12.6, 2.7], [13.7, 3.5]]
const FLAGS = [22.5, 34.4]
const HOME = [41.5, 2.5]
const WHY: [from: number, id: string, x: number, hard: number, text: string][] = [
  [0, 'safezone', 2.2, 4, 'Nothing can hurt you here, so you try the buttons first.'],
  [4.5, 'tutorial', 7, 14, 'A low step and no danger. You learn to jump without reading a word.'],
  [8.6, 'hazard', 12, 34, 'Now a jump that matters. The coins show you how high to go.'],
  [14.2, 'patrol', 17, 48, 'The beetle always walks the same line. Watch once and you know when to go.'],
  [21.2, 'checkpoint', 22.5, 22, 'A rest. Touch the flag and you come back here if you fail.'],
  [23.6, 'powerup', 25.5, 26, 'Jump up for the boots. They give you a second jump in the air.'],
  [26.4, 'gate', 28.5, 52, 'Too high for one jump. This wall checks that you have the boots.'],
  [32.6, 'secret', 31.5, 38, 'The bricks behind you look a little different. Walk into them.'],
  [35, 'pathfinding', 39, 70, 'The ghost works out a way around the walls to reach you.'],
  [42.8, 'boss', 46, 96, 'The boss tests all you learned. Jump on its shell three times.'],
]
/** Shortest way through the empty tiles, found by spreading out from the start one tile at a time. */
function route(ax: number, ay: number, bx: number, by: number) {
  const id = (c: number, r: number) => r * N + c
  const goal = id(bx, by)
  const from = new Map([[id(ax, ay), -1]])
  const line = [id(ax, ay)]
  for (const k of line) {
    if (k === goal) break
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const [c, r] = [(k % N) + dc, Math.floor(k / N) + dr]
      if (r >= 0 && r < 5 && at(c, r) !== '#' && !from.has(id(c, r))) (from.set(id(c, r), k), line.push(id(c, r)))
    }
  }
  const out: [number, number][] = []
  for (let k = from.has(goal) ? goal : -1; k >= 0; k = from.get(k)!) out.unshift([(k % N) + 0.5, Math.floor(k / N) + 0.5])
  return out
}
const fresh = () => ({ x: 1.4, y: 5, vx: 0, vy: 0, dir: 1, ground: true, jumps: 0, back: 1.4, got: [] as number[], boots: false, gem: false, bug: 17, bd: 1, gx: HOME[0], gy: HOME[1], boss: 3, bx: 46.5, bv: -1.6, safe: 0, flash: 0, nap: 0 })

export default function Levels({ sel }: SceneProps) {
  const g = useRef(fresh())
  const keys = useRef<Record<string, boolean>>({})
  const loop = useRef({ raf: 0, idle: 0, tap: false })
  const box = useRef<HTMLDivElement>(null)
  const [, draw] = useState(0)
  const [W, setW] = useState(560)
  const [tiles, setTiles] = useState(false)
  const [look, setLook] = useState<number | null>(null)
  const s = g.current
  const wide = W / T
  const clamp = (x: number) => Math.max(0, Math.min(N - wide, x))
  const cam = look ?? clamp(s.x - wide * 0.4)
  const pan = (x: number) => (x < cam + 0.6 || x > cam + wide - 0.6) && setLook(clamp(x - wide / 2))
  useWhen(sel, Object.fromEntries(WHY.map(([, id, x]) => [id, () => pan(x)])))
  useLayoutEffect(() => setW(box.current!.clientWidth < 430 ? 380 : 560), [])
  useEffect(() => () => cancelAnimationFrame(loop.current.raf), [])
  const step = (dt: number) => {
    const k = keys.current
    const want = (k.right ? 1 : 0) - (k.left ? 1 : 0)
    if (want) s.dir = want
    s.vx += (want * 5.4 - s.vx) * Math.min(1, dt * 14)
    if (loop.current.tap && s.jumps < (s.boots ? 2 : 1)) ((s.vy = s.jumps ? -11.8 : -13.4), s.jumps++, (s.ground = false))
    loop.current.tap = false
    s.vy = Math.min(16, s.vy + 42 * dt)
    s.safe = Math.max(0, s.safe - dt)
    s.flash = Math.max(0, s.flash - dt)
    const nx = s.x + s.vx * dt
    const side = nx + Math.sign(s.vx) * 0.34
    if (solid(side, s.y - 0.05) || solid(side, s.y - 0.7)) s.vx = 0
    else s.x = nx
    const ny = s.y + s.vy * dt
    s.ground = false
    if (s.vy >= 0 && (solid(s.x - 0.3, ny) || solid(s.x + 0.3, ny))) ((s.y = Math.floor(ny)), (s.vy = 0), (s.ground = true), (s.jumps = 0))
    else if (s.vy < 0 && (solid(s.x - 0.3, ny - 0.8) || solid(s.x + 0.3, ny - 0.8))) s.vy = 0
    else s.y = ny
    if (!s.ground && !s.jumps && s.vy > 5) s.jumps = 1
    s.bug += s.bd * 1.9 * dt
    if (s.bug > 19.6 || s.bug < 15) s.bd = s.bug > 19.6 ? -1 : 1
    COINS.forEach(([x, y], i) => !s.got.includes(i) && Math.hypot(s.x - x, s.y - 0.4 - y) < 0.7 && s.got.push(i))
    if (Math.hypot(s.x - 25.5, s.y - 3.6) < 0.8) s.boots = true
    if (Math.hypot(s.x - 30.6, s.y - 4.6) < 0.6) s.gem = true
    for (const f of FLAGS) if (Math.abs(s.x - f) < 0.6) s.back = f
    // Being caught once makes the ghost rest for a while, so nobody gets stuck here.
    s.nap = Math.max(0, s.nap - dt)
    const near = s.x > 34.8 && s.x < 42.6 && !s.nap
    const [tx, ty] = near ? [s.x, Math.max(0, Math.min(4, s.y - 0.4))] : HOME
    const way = route(Math.floor(s.gx), Math.floor(s.gy), Math.floor(tx), Math.floor(ty))[1] ?? [tx, ty]
    const far = Math.hypot(way[0] - s.gx, way[1] - s.gy) || 1
    s.gx += ((way[0] - s.gx) / far) * Math.min(far, 1.4 * dt)
    s.gy += ((way[1] - s.gy) / far) * Math.min(far, 1.4 * dt)
    if (s.boss) ((s.bx += s.bv * dt), (s.bx > 48.6 || s.bx < 44.4) && (s.bv = Math.abs(s.bv) * (s.bx > 48 ? -1 : 1)))
    const caught = near && Math.hypot(s.x - s.gx, s.y - 0.4 - s.gy) < 0.6
    const onBoss = s.boss && Math.abs(s.x - s.bx) < 1.1 && s.y > 3.5
    if (onBoss && s.vy > 0 && s.y < 4.3 && !s.safe) ((s.boss -= 1), (s.vy = -12), (s.jumps = 1), (s.safe = 0.8), (s.bv *= 1.35))
    else if (!s.safe && ((s.y > 5.5 && at(Math.floor(s.x), 6) === '^') || (Math.abs(s.x - s.bug) < 0.6 && s.y > 4.5) || caught || (onBoss && s.y > 4.3)))
      Object.assign(s, { x: s.back, y: 4.9, vx: 0, vy: 0, safe: 0.8, flash: 0.8, jumps: 0, nap: caught ? 4 : s.nap, gx: HOME[0], gy: HOME[1] })
  }
  const wake = () => {
    setLook(null)
    loop.current.idle = 0
    if (loop.current.raf) return
    let was = performance.now()
    const go = (now: number) => {
      const dt = Math.min(0.033, (now - was) / 1000)
      was = now
      step(dt)
      loop.current.idle = keys.current.left || keys.current.right || !s.ground ? 0 : loop.current.idle + dt
      draw((n) => n + 1)
      loop.current.raf = loop.current.idle > 3 ? 0 : requestAnimationFrame(go)
    }
    loop.current.raf = requestAnimationFrame(go)
  }
  const set = (k: string, on: boolean) => {
    if (on && k === 'up' && !keys.current.up) loop.current.tap = true
    keys.current[k] = on
    if (on) wake()
  }
  const KEYS: Record<string, string> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ' ': 'up', a: 'left', d: 'right', w: 'up' }
  const onKey = (on: boolean) => (e: KeyboardEvent) => {
    const k = KEYS[e.key]
    if (!k || ((e.target as HTMLElement).tagName === 'BUTTON' && e.key === ' ')) return
    e.preventDefault()
    set(k, on)
  }
  const pad = (k: string, I: typeof ArrowUp, t: string) => (
    <Btn aria-label={t} style={{ width: 56, padding: 0, touchAction: 'none' }} onPointerDown={() => set(k, true)} onPointerUp={() => set(k, false)} onPointerLeave={() => set(k, false)} onPointerCancel={() => set(k, false)} onKeyDown={(e) => e.key === ' ' && set(k, true)} onKeyUp={(e) => e.key === ' ' && set(k, false)}>
      <I size={20} />
    </Btn>
  )
  const ground = useMemo(() => MAP.flatMap((row, r) => [...row].map((q, c) => q === '#' && (
    <g key={c + '.' + r} transform={`translate(${c * T} ${r * T})`}>
      <rect width={T + 0.5} height={T + 0.5} fill={r > 4 ? '#7b5a41' : '#8d6b50'} />
      {at(c, r - 1) !== '#' && <rect width={T + 0.5} height="9" fill="#5fa052" />}
      <path d="M7 20h7M21 27h6" stroke="#000" strokeOpacity=".16" strokeWidth="3" strokeLinecap="round" />
    </g>
  ))), [])
  const here = WHY.findLast((w) => s.x >= w[0])!
  const inside = s.x > 29.9 && s.x < 33 && s.y > 3
  const way = route(Math.floor(s.gx), Math.floor(s.gy), Math.floor(Math.max(35, Math.min(42, s.x))), Math.max(0, Math.min(4, Math.floor(s.y - 0.4))))
  const curve = WHY.map(([f, , x, h], i) => `${i ? 'L' : 'M'}${(Math.max(f, x) / N) * 600} ${46 - h * 0.38}`).join('')
  const dots = [[0, 46], ...WHY.map(([f, , x, h]) => [Math.max(f, x), 46 - h * 0.38]), [N, 10]]
  const seg = Math.max(1, dots.findIndex(([x]) => x >= s.x))
  const high = dots[seg - 1][1] + ((dots[seg][1] - dots[seg - 1][1]) * (s.x - dots[seg - 1][0])) / (dots[seg][0] - dots[seg - 1][0] || 1)
  const jump = (e: PE<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const w = WHY.findLast((q) => q[0] <= ((e.clientX - r.left) / r.width) * N) ?? WHY[0]
    Object.assign(s, { x: Math.max(1.4, w[0] + 0.4), y: 4.9, vx: 0, vy: 0, jumps: 0, boots: s.boots || w[0] > 27, safe: 1 })
    s.back = FLAGS.findLast((f) => f <= s.x) ?? 1.4
    wake()
  }
  return (
    <Col g={10} style={{ width: 'min(100%, 600px)', outline: 'none' }} data-keys="" tabIndex={0} aria-label="A level. Arrow keys walk and jump." onKeyDown={onKey(true)} onKeyUp={onKey(false)} onBlur={() => (keys.current = {})}>
      <style>{'.say3{display:block;height:22px}@container stage (max-width:520px){.say3{height:42px}}'}</style>
      <div ref={box} onPointerDown={(e) => (e.currentTarget.parentElement as HTMLElement).focus({ preventScroll: true })} style={{ borderRadius: 12, overflow: 'hidden', boxShadow: '0 0 0 1px var(--line2)' }}>
        <svg viewBox={`0 0 ${W} 238`} style={{ display: 'block', width: '100%', background: '#c8dcec' }}>
          <g style={{ transform: `translateX(${-cam * T}px)`, transition: look === null ? 'none' : 'transform 380ms var(--out)' }}>
            <path d={`M0 238V120${Array.from({ length: 13 }, (_, i) => `Q${i * 136 + 68} ${i % 2 ? 60 : 92} ${i * 136 + 136} 122`).join('')}V238Z`} fill="#a9c4cf" />
            <path d={`M${11 * T} 238${'l8.5-26l8.5 26'.repeat(4)}Z`} data-w="hazard" data-at="b" fill="#c93d34" />
            <g data-w="tilemap" data-at="bl">{ground}</g>
            <g data-w="safezone" data-at="tl" transform={`translate(${2.6 * T} ${5 * T})`}>
              <path d="M-18 0L18-54L54 0Z" fill="#d98a3d" /><path d="M8 0L18-38L28 0Z" fill="#5a3516" />
              <path d="M66 0c-8-10 2-14 2-24c8 6 14 16 6 24Z" fill="#f2a13b" /><path d="M56 0h26" stroke="#5a3516" strokeWidth="5" strokeLinecap="round" />
            </g>
            <rect data-w="tutorial" data-at="t" x={6 * T} y={4 * T} width={2 * T} height={T} fill="transparent" />
            <g data-w="signpost" data-at="t">
              {COINS.map(([x, y], i) => <circle key={i} cx={x * T} cy={y * T} r="8" fill="#facc15" stroke="#a8730f" strokeWidth="3" style={{ transition: 'opacity 200ms', opacity: s.got.includes(i) ? 0.12 : 1 }} />)}
            </g>
            <g data-w="patrol" data-at="t">
              <path d={`M${15 * T - 10} ${4.35 * T}H${19.6 * T + 10}m-8-6l8 6l-8 6M${15 * T - 2} ${4.35 * T - 6}l-8 6l8 6`} fill="none" stroke="#14161a" strokeOpacity=".5" strokeWidth="2.5" strokeDasharray="7 6" />
              <g transform={`translate(${s.bug * T} ${5 * T}) scale(${s.bd} 1)`}>
                <path d="M-15-3C-15-22 11-22 13-3Z" fill="#a63a30" /><circle cx="14" cy="-7" r="6" fill="#33211d" /><path d="M-9-3v4M0-3v4M8-3v4" stroke="#33211d" strokeWidth="3" />
              </g>
            </g>
            {FLAGS.map((f) => (
              <g key={f} data-w="checkpoint" data-at="t" transform={`translate(${f * T} ${5 * T})`}>
                <path d="M0 0V-54" stroke="#4a4f59" strokeWidth="4" strokeLinecap="round" />
                <path d="M2-54L30-44L2-34Z" fill={s.back >= f ? '#2f9e58' : '#8b919c'} />
              </g>
            ))}
            {!s.boots && (
              <g data-w="powerup" data-at="t" transform={`translate(${25.5 * T} ${4 * T - 14})`}>
                <circle r="17" fill="#fff" stroke="var(--c)" strokeWidth="3" /><path d="M-7-9h7v9l9 3v6H-7Z" fill="var(--c)" />
              </g>
            )}
            <g data-w="gate" data-at="l" transform={`translate(${28 * T} ${2 * T})`}>
              <rect width="10" height={3 * T} fill="#6d4e38" /><path d={`M-14 ${3 * T - 4}V10m-7 9l7-10l7 10`} stroke="#14161a" strokeOpacity=".55" strokeWidth="3" fill="none" strokeLinecap="round" />
            </g>
            <path d={`M${30 * T} ${3 * T}h${3 * T}v${2 * T}h-${3 * T}Z`} fill="#3a2a1e" />
            {!s.gem && <path transform={`translate(${30.6 * T} ${4.55 * T})`} d="M-10-4L0-14L10-4L0 12Z" fill="#7fe0d2" stroke="#1d8f80" strokeWidth="2" />}
            <g data-w="secret" data-at="b" style={{ opacity: inside || sel === 'secret' ? 0.25 : 1, transition: 'opacity 260ms' }}>
              {[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={`translate(${(30 + (i % 3)) * T} ${(3 + Math.floor(i / 3)) * T})`}><rect width={T + 0.5} height={T + 0.5} fill="#94735a" /><path d="M8 12h12M16 24h10" stroke="#000" strokeOpacity=".2" strokeWidth="3" /></g>)}
            </g>
            <g data-w="pathfinding" data-at="t" opacity={s.nap ? 0.45 : 1}>
              {way.map(([x, y], i) => <circle key={i} cx={x * T} cy={y * T} r="3.5" fill="#5b3fa0" opacity=".75" />)}
              <path transform={`translate(${s.gx * T} ${s.gy * T})`} d="M-13 12V-3A13 13 0 0 1 13-3V12L7 7L0 12L-7 7Z" fill="#fff" stroke="#5b3fa0" strokeWidth="2.5" />
              <path transform={`translate(${s.gx * T} ${s.gy * T})`} d="M-5-4v4M5-4v4" stroke="#5b3fa0" strokeWidth="3.5" strokeLinecap="round" />
            </g>
            <g data-w="boss" data-at="t" transform={`translate(${s.bx * T} ${5 * T}) scale(${s.bv < 0 ? 1 : -1} ${s.boss ? 1 : 0.55})`} opacity={s.safe && s.boss < 3 ? 0.6 : 1}>
              {s.boss > 0 && <path d="M-34 0C-52-6-48-30-36-34L-30-12ZM-44-32v-9M-37-34v-9" fill="#d9b36b" stroke="#d9b36b" strokeWidth="4" strokeLinecap="round" />}
              <path d="M-30 0C-34-62 34-62 34 0Z" fill="#7a4fa3" /><path d="M-14-6C-16-40 20-40 18-6M0-8C0-24 8-24 8-8" fill="none" stroke="#c7aee0" strokeWidth="4" />
              {s.boss > 0 && Array.from({ length: s.boss }, (_, i) => <circle key={i} cx={i * 14 - 14} cy="-60" r="4.5" fill="#d2382f" />)}
            </g>
            <g transform={`translate(${s.x * T} ${s.y * T}) scale(${s.dir} 1)`} opacity={s.flash ? 0.5 : 1}>
              <path d="M-11-6h22V-22a11 11 0 0 0-22 0Z" fill="#2f5fb8" /><path d="M-13-21A13 12 0 0 1 13-21Z" fill="#e2b23c" /><path d="M11-21h7" stroke="#e2b23c" strokeWidth="4" strokeLinecap="round" />
              <circle cx="5" cy="-15" r="2.6" fill="#fff" /><path d="M-6-6v5h5M4-6v5h5" stroke={s.boots ? '#a21caf' : '#22314f'} strokeWidth="5" fill="none" />
            </g>
            {tiles && <path d={Array.from({ length: N + 1 }, (_, i) => `M${i * T} 0V238`).join('') + [1, 2, 3, 4, 5, 6].map((i) => `M0 ${i * T}H${N * T}`).join('')} stroke="#14161a" strokeOpacity=".28" pointerEvents="none" />}
          </g>
        </svg>
      </div>
      <svg data-w="difficulty" data-at="r" viewBox="0 0 600 52" onPointerDown={jump} role="img" aria-label="How hard each part is. Press to go there." style={{ display: 'block', width: '100%', cursor: 'pointer', borderRadius: 8, background: 'var(--s2)', touchAction: 'pan-y' }}>
        <path d={`M0 46${curve.replace('M', 'L')}L600 10V52H0Z`} fill="color-mix(in oklab, var(--c) 20%, var(--s1))" />
        <path d={`M0 46${curve.replace('M', 'L')}L600 10`} fill="none" stroke="var(--c)" strokeWidth="2.5" />
        <circle cx={(s.x / N) * 600} cy={high} r="7" fill="var(--ink)" stroke="var(--s1)" strokeWidth="2.5" />
      </svg>
      <Tx s={13} m style={{ marginTop: -6 }}>How hard each part is. Press the line to go there.</Tx>
      <Tx s={15} role="status" className="say3">{s.boss === 0 ? 'You finished the level, and nobody had to explain a thing.' : s.boots && here[1] === 'powerup' ? 'Boots on. Press jump again while you are in the air.' : s.gem && here[1] === 'secret' ? 'You found the hidden gem. It rewards people who look around.' : here[4]}</Tx>
      <Row wrap g="8px 14px">
        <Row g={6}>
          {pad('left', ArrowLeft, 'Left')}
          {pad('right', ArrowRight, 'Right')}
          {pad('up', ArrowUp, 'Jump')}
        </Row>
        {s.boots && <Row data-w="powerup" data-at="t" g={5} style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ct)' }}><Footprints size={17} /> x2</Row>}
        <Tick on={tiles} set={setTiles}>Show the tiles</Tick>
        <Btn onClick={() => (Object.assign(s, fresh()), wake())} style={{ marginLeft: 'auto', fontSize: 14 }}>Start over</Btn>
      </Row>
    </Col>
  )
}
