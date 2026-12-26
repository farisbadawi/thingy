import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as PE } from 'react'
import { ArrowLeft, ArrowRight, ArrowUp, Zap } from 'lucide-react'
import { calm } from '../lib'
import { Btn, Col, Dial, Pick, Row, Tick, Tx, useWhen, type SceneProps } from '../ui/kit'

const wide = (n: number): CSSProperties => ({ width: `min(100%, ${n}px)` })
const tint = (k: number, w = 'var(--s1)') => `color-mix(in oklab, var(--c) ${k}%, ${w})`
const deep = (k: number) => tint(k, '#0b0d11')

/** The little creature. Its feet sit at 0,0. */
const Slime = ({ sx = 1, sy = 1, dir = 1, hurt }: { sx?: number; sy?: number; dir?: number; hurt?: boolean }) => (
  <g transform={`scale(${sx * dir} ${sy})`} opacity={hurt ? 0.45 : 1}>
    <path d="M-18 0C-22-20-14-36 0-36S22-20 18 0Z" fill="var(--c)" />
    <path d="M-12-17C-12-26-7-31-1-31" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="3" strokeLinecap="round" />
    <circle cx="4" cy="-20" r="3.2" fill="#14161a" />
    <circle cx="13" cy="-20" r="3.2" fill="#14161a" />
  </g>
)

/* ---------- A small platform game. It sleeps when nobody plays. ---------- */
const GROUND = 236
const LAND = [{ x: -40, w: 640, y: GROUND }, { x: 196, w: 132, y: 162 }, { x: 392, w: 96, y: 108 }]
const COINS = [[230, 140], [294, 140], [440, 86]]
const fresh = () => ({ x: 44, y: GROUND, vx: 0, vy: 0, dir: 1, ground: true, foe: 420, fdir: 1, hp: 3, safe: 0, dash: 0, got: [] as number[], t: 0 })
function Game({ sel }: SceneProps) {
  const g = useRef(fresh())
  const key = useRef<Record<string, boolean>>({})
  const loop = useRef({ raf: 0, idle: 0 })
  const [, draw] = useState(0)
  const [boxes, setBoxes] = useState(false)
  useWhen(sel, { hitbox: () => setBoxes(true), collision: () => setBoxes(true), pickup: () => ((g.current.got = []), draw((n) => n + 1)) })
  useEffect(() => () => cancelAnimationFrame(loop.current.raf), [])
  const wake = () => {
    loop.current.idle = 0
    if (loop.current.raf) return
    let was = performance.now()
    const step = (now: number) => {
      const dt = Math.min(0.034, (now - was) / 1000)
      was = now
      const s = g.current
      const k = key.current
      const want = (k.right ? 1 : 0) - (k.left ? 1 : 0)
      s.t += dt
      s.dash = Math.max(0, s.dash - dt)
      s.safe = Math.max(0, s.safe - dt)
      s.vx += (want * 190 - s.vx) * Math.min(1, dt * 12)
      if (want) s.dir = want
      if (k.dash && !s.dash) ((s.vx = s.dir * 620), (s.dash = 1.6))
      if (k.jump && s.ground) ((s.vy = -430), (s.ground = false))
      s.vy += 1150 * dt
      const oy = s.y
      s.x = Math.max(18, Math.min(542, s.x + s.vx * dt))
      s.y += s.vy * dt
      s.ground = false
      for (const p of LAND) if (s.vy >= 0 && oy <= p.y + 0.5 && s.y >= p.y && s.x > p.x - 10 && s.x < p.x + p.w + 10) ((s.y = p.y), (s.vy = 0), (s.ground = true))
      s.foe += s.fdir * 55 * dt
      if (s.foe > 520 || s.foe < 330) s.fdir = s.foe > 520 ? -1 : 1
      if (!s.safe && Math.abs(s.x - s.foe) < 28 && s.y > GROUND - 24) {
        s.hp--
        s.safe = 1.2
        s.vx = s.x < s.foe ? -420 : 420
        s.vy = -240
        if (s.hp <= 0) Object.assign(s, { ...fresh(), got: s.got })
      }
      COINS.forEach(([cx, cy], i) => !s.got.includes(i) && Math.abs(s.x - cx) < 24 && Math.abs(s.y - 18 - cy) < 26 && s.got.push(i))
      const busy = want || k.jump || k.dash || !s.ground
      loop.current.idle = busy ? 0 : loop.current.idle + dt
      draw((n) => n + 1)
      loop.current.raf = loop.current.idle > 4 ? 0 : requestAnimationFrame(step)
    }
    loop.current.raf = requestAnimationFrame(step)
  }
  const set = (k: string, on: boolean) => ((key.current[k] = on), wake())
  const KEYS: Record<string, string> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'jump', ' ': 'jump', a: 'left', d: 'right', w: 'jump', Shift: 'dash' }
  const onKey = (on: boolean) => (e: KeyboardEvent) => {
    const k = KEYS[e.key]
    if (!k || ((e.target as HTMLElement).tagName === 'BUTTON' && e.key === ' ')) return
    e.preventDefault()
    set(k, on)
  }
  const pad = (k: string, I: typeof Zap, t: string) => (
    <Btn aria-label={t} style={{ width: 54, padding: 0, touchAction: 'none' }} onPointerDown={() => set(k, true)} onPointerUp={() => set(k, false)} onPointerLeave={() => key.current[k] && set(k, false)} onPointerCancel={() => set(k, false)} onKeyDown={(e) => e.key === ' ' && set(k, true)} onKeyUp={(e) => e.key === ' ' && set(k, false)}>
      <I size={20} />
    </Btn>
  )
  const s = g.current
  const all = s.got.length === COINS.length
  return (
    <Col g={12} style={{ ...wide(610), outline: 'none' }} data-keys="" tabIndex={0} aria-label="A small game. Arrow keys move and jump, Shift dashes." onKeyDown={onKey(true)} onKeyUp={onKey(false)} onBlur={() => (key.current = {})}>
      <div onPointerDown={(e) => (e.currentTarget.parentElement as HTMLElement).focus({ preventScroll: true })} style={{ position: 'relative', borderRadius: 14, overflow: 'clip', boxShadow: '0 0 0 1px var(--line2), var(--lift)' }}>
        <svg viewBox="0 0 560 280" style={{ display: 'block', width: '100%', background: `linear-gradient(${tint(26)}, ${tint(7)})` }}>
          <circle cx="470" cy="62" r="26" fill={tint(12)} />
          <path data-w="level" data-at="tr" d="M0 200Q80 128 172 184T340 166T560 172V280H0Z" fill={tint(24)} />
          {LAND.map((p, i) => (
            <g key={i} data-w={i === 1 ? 'platform' : undefined} data-at="b">
              <rect x={p.x} y={p.y} width={p.w} height={i ? 18 : 60} rx={i ? 7 : 0} fill={deep(62)} />
              <rect x={p.x} y={p.y} width={p.w} height="7" rx={i ? 3.5 : 0} fill={tint(62)} />
            </g>
          ))}
          <g data-w="spawn" data-at="l" transform={`translate(26 ${GROUND})`}>
            <rect x="-2" y="-52" width="4" height="52" rx="2" fill={deep(50)} />
            <path d="M2-52L26-43L2-34Z" fill="var(--c)" />
          </g>
          <g data-w="npc" data-at="t" transform={`translate(118 ${GROUND})`}>
            <rect x="-13" y="-32" width="26" height="32" rx="9" fill="color-mix(in oklab, var(--c) 52%, #7a7f8c)" />
            <circle cx="-4" cy="-20" r="2.6" fill="#fff" />
            <circle cx="5" cy="-20" r="2.6" fill="#fff" />
            <path d="M-50-66h100a7 7 0 0 1 7 7v10a7 7 0 0 1-7 7H8L0-34L-8-42H-50a7 7 0 0 1-7-7V-59a7 7 0 0 1 7-7Z" fill="var(--s1)" />
            <text y="-49.5" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="var(--ink)">
              {all ? 'You got them all!' : 'Up arrow jumps'}
            </text>
          </g>
          {COINS.map(([x, y], i) => (
            <circle key={i} data-w={i === 2 ? 'pickup' : undefined} data-at="r" cx={x} cy={y} r="8" fill="#facc15" stroke="#b7791f" strokeWidth="2.5" style={{ transition: 'opacity 200ms, transform 300ms', transformOrigin: `${x}px ${y}px`, opacity: s.got.includes(i) ? 0 : 1, transform: s.got.includes(i) ? 'translateY(-22px) scale(1.5)' : 'none' }} />
          ))}
          <g data-w="enemy" data-at="r" transform={`translate(${s.foe} ${GROUND})`}>
            <path d="M-17 0L-15-16L-8-9L0-24L8-9L15-16L17 0Z" fill="#e0413a" />
            <circle cx="-5" cy="-6" r="2.4" fill="#fff" />
            <circle cx="5" cy="-6" r="2.4" fill="#fff" />
            {boxes && <rect data-w="collision" data-at="t" x="-15" y="-22" width="30" height="22" fill="none" stroke="#e0413a" strokeWidth="2" strokeDasharray="4 3" />}
          </g>
          <g transform={`translate(${s.x} ${s.y})`}>
            <g data-w="player" data-at="tl">
              <Slime dir={s.dir} sx={s.ground ? 1 : 0.9} sy={s.ground ? 1 : 1.12} hurt={s.safe > 0 && Math.floor(s.t * 12) % 2 === 0} />
            </g>
            {boxes && <rect data-w="hitbox" data-at="b" x="-14" y="-32" width="28" height="32" fill="none" stroke="var(--ink)" strokeWidth="2" strokeDasharray="4 3" />}
          </g>
        </svg>
        <Row data-w="hud" data-at="b" g={12} p="6px 12px" style={{ position: 'absolute', left: 10, top: 10, borderRadius: 10, background: 'color-mix(in oklab, var(--s1) 88%, transparent)', fontSize: 14, fontWeight: 650 }}>
          <Row data-w="healthbar" data-at="tr" g={3} p="0 6px 0 0">
            {[0, 1, 2].map((i) => (
              <i key={i} style={{ width: 20, height: 9, borderRadius: 3, background: i < s.hp ? '#e0413a' : 'var(--s3)', transition: 'background 200ms' }} />
            ))}
          </Row>
          {s.got.length} of 3
        </Row>
      </div>
      <Row wrap j="space-between" g="10px 16px">
        <Row g={6}>
          {pad('left', ArrowLeft, 'Left')}
          {pad('right', ArrowRight, 'Right')}
          {pad('jump', ArrowUp, 'Jump')}
          <div data-w="cooldown" data-at="t" style={{ position: 'relative' }}>
            {pad('dash', Zap, 'Dash')}
            <i style={{ position: 'absolute', inset: 0, borderRadius: 10, pointerEvents: 'none', background: `conic-gradient(rgba(0,0,0,.34) ${(s.dash / 1.6) * 360}deg, transparent 0)` }} />
          </div>
        </Row>
        <Tick on={boxes} set={setBoxes} data-w={boxes ? undefined : 'hitbox'} data-at="b">
          Show what really touches
        </Tick>
        <Row g={14}>
          <svg data-w="sprite" data-at="t" viewBox="-24 -40 48 44" width="40" height="38" style={{ background: 'conic-gradient(var(--s3) 25%, transparent 0 50%, var(--s3) 0 75%, transparent 0) 0 0/10px 10px', borderRadius: 6 }}>
            <Slime />
          </svg>
          <Tx s={13} m data-w="loopg" data-at="b">
            keys, move, draw, again
          </Tx>
        </Row>
      </Row>
    </Col>
  )
}

/* ---------- Jump feel ---------- */
const FLOOR = 196
const EDGE = 236
function Physics() {
  const [G, setG] = useState(1500)
  const [acc, setAcc] = useState(8)
  const [fr, setFr] = useState(6)
  const [bo, setBo] = useState(0.7)
  const [juice, setJuice] = useState(true)
  const [shake, setShake] = useState(true)
  const [late, setLate] = useState(true)
  const early = true
  const [fps, setFps] = useState<'fast' | 'slow'>('fast')
  const [fair, setFair] = useState(true)
  const start = () => ({ x: 76, y: FLOOR, vx: 0, vy: 0, on: true, off: 0, want: 9, run: 0, sq: 1, shake: 0, crate: 392, cv: 0, by: FLOOR, bv: 0, dust: [] as { x: number; t: number }[], best: 0 })
  const s = useRef(start())
  const raf = useRef(0)
  const cfg = useRef({ G, acc, fr, bo, juice, shake, late, early, fps, fair })
  cfg.current = { G, acc, fr, bo, juice, shake, late, early, fps, fair }
  const [, draw] = useState(0)
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  const step = (dt: number) => {
    const o = s.current
    const c = cfg.current
    o.run = Math.max(0, o.run - dt)
    o.want += dt
    if (o.run) o.vx += (230 - o.vx) * Math.min(1, c.acc * dt)
    else if (o.on) o.vx -= o.vx * Math.min(1, c.fr * dt)
    const canJump = o.on || (c.late && o.off < 0.12)
    if (o.want < (c.early ? 0.14 : 0.02) && canJump && o.vy >= 0) ((o.vy = -560), (o.on = false), (o.off = 9), (o.want = 9), (o.sq = 1.28))
    o.vy += c.G * dt
    o.x += o.vx * dt
    o.y += o.vy * dt
    const was = o.on
    const gap = o.x > EDGE && o.x < EDGE + 58
    if (o.y >= FLOOR && !gap && o.y < FLOOR + 26) {
      if (!was && o.vy > 220) ((o.sq = 0.62), (o.shake = 0.2), (o.dust = [-1, 1].map((d) => ({ x: o.x + d * 12, t: 0 }))))
      ;((o.y = FLOOR), (o.vy = 0), (o.on = true), (o.off = 0))
    } else if (o.y < FLOOR || gap) ((o.on = false), (o.off += dt))
    o.sq += (1 - o.sq) * Math.min(1, dt * 11)
    o.shake = Math.max(0, o.shake - dt)
    o.dust = o.dust.map((d) => ({ x: d.x + Math.sign(d.x - o.x) * 60 * dt, t: d.t + dt })).filter((d) => d.t < 0.4)
    if (o.x + 18 > o.crate - 16 && o.x < o.crate && o.y > FLOOR - 26) ((o.cv = Math.max(o.cv, o.vx * 0.8)), (o.vx *= 0.86))
    o.crate = Math.min(470, o.crate + o.cv * dt)
    o.cv -= o.cv * Math.min(1, c.fr * dt)
    o.bv += c.G * dt
    o.by += o.bv * dt
    if (o.by >= FLOOR) ((o.by = FLOOR), (o.bv = Math.abs(o.bv) > 60 ? -o.bv * c.bo : 0))
    if (o.y > 330 || o.x > 520) Object.assign(o, start(), { by: o.by, bv: o.bv })
  }
  const wake = () => {
    cancelAnimationFrame(raf.current)
    let was = performance.now()
    let hold = 0
    let still = 0
    const go = (t: number) => {
      const real = Math.min(0.05, (t - was) / 1000)
      was = t
      hold += real
      const each = 1 / (cfg.current.fps === 'fast' ? 60 : 20)
      // With delta time a slow computer takes bigger steps. Without it, it just runs slower.
      if (hold >= each * 0.9) {
        const d = cfg.current.fair ? hold : 1 / 60
        for (let left = d; left > 0; left -= 1 / 60) step(Math.min(left, 1 / 60))
        hold = 0
        draw((n) => n + 1)
      }
      const o = s.current
      still = o.on && Math.abs(o.vx) < 2 && !o.bv && !o.run && !o.dust.length && Math.abs(o.cv) < 2 && Math.abs(o.sq - 1) < 0.01 ? still + real : 0
      if (still < 0.4) raf.current = requestAnimationFrame(go)
    }
    raf.current = requestAnimationFrame(go)
  }
  const jump = () => ((s.current.want = 0), wake())
  const run = () => ((s.current.run = 1.1), wake())
  const drop = () => ((s.current.by = 60), (s.current.bv = 0), wake())
  const o = s.current
  const q = juice ? o.sq : 1
  const jx = shake && o.shake && !calm() ? Math.sin(o.shake * 90) * 4 * (o.shake / 0.2) : 0
  const len = Math.min(70, Math.hypot(o.vx, o.vy) / 6)
  const ang = Math.atan2(o.vy, o.vx || 0.01)
  const keys = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).matches('input,button')) return
    if (e.key === 'ArrowUp' || e.key === ' ') (e.preventDefault(), jump())
    if (e.key === 'ArrowRight') (e.preventDefault(), run())
  }
  return (
    <Col g={12} style={{ ...wide(610), outline: 'none' }} data-keys="" tabIndex={0} aria-label="Up arrow jumps, right arrow runs" onKeyDown={keys}>
      <svg viewBox="0 0 560 230" style={{ display: 'block', width: '100%', borderRadius: 14, background: `linear-gradient(${tint(6)}, ${tint(20)})`, boxShadow: '0 0 0 1px var(--line2)' }}>
        <g data-w="shakes" data-at="tr" transform={`translate(${jx} ${-jx / 2})`}>
          <path d={`M-10 ${FLOOR}H${EDGE}V240H-10ZM${EDGE + 58} ${FLOOR}H570V240H${EDGE + 58}Z`} fill={deep(60)} />
          <path d={`M-10 ${FLOOR}H${EDGE}v7H-10ZM${EDGE + 58} ${FLOOR}H570v7H${EDGE + 58}Z`} fill={tint(62)} />
          <circle data-w="coyote" data-at="b" cx={EDGE} cy={FLOOR + 3} r="5" fill="#facc15" />
          <g data-w="rigidbody" data-at="t" transform={`translate(${o.crate} ${FLOOR})`}>
            <rect x="-16" y="-32" width="32" height="32" rx="4" fill="#c98a4b" />
            <path d="M-16-32L16 0M16-32L-16 0" stroke="#8a5a2b" strokeWidth="3" />
          </g>
          <circle cx="512" cy={o.by - 11} r="11" fill="#e0413a" onPointerDown={drop} style={{ cursor: 'pointer' }} />
          {juice && o.dust.map((d, i) => <circle key={i} cx={d.x} cy={FLOOR - 4 - d.t * 16} r={3 + d.t * 14} fill="var(--ink3)" opacity={0.5 - d.t} />)}
          <path data-w="raycast" data-at="b" d={`M${o.x} ${o.y - 4}V${Math.min(228, o.y + 26)}`} stroke="var(--ink)" strokeWidth="2" strokeDasharray="4 4" />
          <g transform={`translate(${o.x} ${o.y})`}>
            <Slime sx={1 / Math.sqrt(q)} sy={q} />
          </g>
          <g data-w="velocity" data-at="tl" transform={`translate(${o.x} ${o.y - 48}) rotate(${(ang * 180) / Math.PI})`} stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" fill="none">
            <path d={`M0 0H${Math.max(10, len)}m-7-5l7 5l-7 5`} />
          </g>
        </g>
        <g data-w="squash" data-at="b" transform="translate(48 54) scale(.72)">
          <Slime sx={1.3} sy={0.66} />
          <g transform="translate(56 0)">
            <Slime sx={0.8} sy={1.25} />
          </g>
        </g>
      </svg>
      <Row wrap g="4px 18px" a="center">
        <Row g={7}>
          <Btn v="main" data-w="jumpbuffer" data-at="b" onClick={jump}>
            Jump
          </Btn>
          <Btn onClick={run}>Run</Btn>
          <Btn onClick={drop}>Drop the ball</Btn>
        </Row>
        <Pick v={fps} set={(v) => (setFps(v), run())} of={{ fast: '60 pictures a second', slow: '20' }} data-w="framerate" data-at="r" style={{ marginLeft: 'auto', marginRight: 6 }} />
      </Row>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(124px, 1fr))', gap: '2px 20px' }}>
        <Dial t="Pull down" w="gravity" at="tl" v={G} set={(v) => (setG(v), jump())} min={400} max={3200} step={50} />
        <Dial t="Speeds up" w="acceleration" at="tl" v={acc} set={(v) => (setAcc(v), run())} min={1} max={20} />
        <Dial t="Grip" w="friction" at="tl" v={fr} set={(v) => (setFr(v), run())} min={0.5} max={14} step={0.5} />
        <Dial t="Bounce" w="bounce" at="tl" v={bo} set={(v) => (setBo(v), drop())} min={0} max={0.95} step={0.05} />
      </div>
      <Row wrap g="0 18px" j="space-between">
        <Tick on={juice} set={(v) => (setJuice(v), jump())} data-w="juice" data-at="l">
          Squish and dust
        </Tick>
        <Tick on={shake} set={(v) => (setShake(v), jump())}>
          Shake
        </Tick>
        <Tick on={late} set={setLate}>
          Forgive late jumps
        </Tick>
        <Tick on={fair} set={(v) => (setFair(v), run())} data-w="deltatime" data-at="l">
          Same speed on slow computers
        </Tick>
      </Row>
    </Col>
  )
}

/* ---------- A plant in a pot, turned on a lathe ---------- */
type P3 = [number, number, number]
const SEG = 10
const RINGS: [number, number][] = [[0.52, -1.25], [0.72, -0.35], [0.82, -0.32], [0.82, -0.12], [0.62, -0.12], [0.4, -0.08], [0.58, 0.32], [0.62, 0.72], [0.5, 1.1], [0.24, 1.36], [0.001, 1.44]]
function Mesh({ sel }: SceneProps) {
  const [yaw, setYaw] = useState(0.5)
  const [tilt, setTilt] = useState(0.32)
  const [wire, setWire] = useState(false)
  const [skin, setSkin] = useState(true)
  const [shine, setShine] = useState(0.35)
  const [sun, setSun] = useState(-50)
  const [far, setFar] = useState(5)
  const [bend, setBend] = useState(0)
  const [bones, setBones] = useState(false)
  useWhen(sel, { wireframem: () => setWire(true), texture: () => setSkin(true), rig: () => (setBones(true), setBend((b) => b || 26)) })
  const grab = useRef<{ x: number; y: number; a: number; b: number } | null>(null)
  const pose = ([x, y, z]: P3): P3 => {
    if (y <= 0) return [x, y, z]
    const a = (bend * Math.PI) / 180
    const n = Math.min(1, y / 1.44)
    const t = a * n
    const [cx, cy] = [Math.sin(t * 0.5) * y, Math.cos(t * 0.5) * y]
    return [cx + x * Math.cos(t), cy - x * Math.sin(t), z]
  }
  const view = ([x, y, z]: P3): P3 => {
    const [cy, sy, cx, sx] = [Math.cos(yaw), Math.sin(yaw), Math.cos(tilt), Math.sin(tilt)]
    const [X, Z] = [x * cy + z * sy, -x * sy + z * cy]
    return [X, y * cx - Z * sx, y * sx + Z * cx]
  }
  const put = (p: P3): [number, number] => {
    const [x, y, z] = view(p)
    const k = 560 / (far - z)
    return [150 + x * k * 0.72, 152 - y * k * 0.72]
  }
  const L: P3 = [Math.sin((sun * Math.PI) / 180) * 0.8, 0.62, Math.cos((sun * Math.PI) / 180) * 0.8]
  const at = (r: number, s: number): P3 => {
    const a = (s / SEG) * Math.PI * 2
    const [R, y] = RINGS[r]
    const rib = r > 4 && s % 2 ? 0.8 : 1
    return pose([Math.cos(a) * R * rib, y, Math.sin(a) * R * rib])
  }
  const faces = useMemo(() => {
    const out: { r: number; s: number; pts: [number, number][]; z: number; front: boolean; lit: number; hot: number; mid: P3; n: P3 }[] = []
    for (let r = 0; r < RINGS.length - 1; r++)
      for (let s = 0; s < SEG; s++) {
        const q = [at(r, s), at(r + 1, s), at(r + 1, s + 1), at(r, s + 1)]
        const v = q.map(view)
        const u = [0, 1, 2].map((i) => q[2][i] - q[0][i])
        const w = [0, 1, 2].map((i) => q[1][i] - q[3][i])
        let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]] as P3
        const m = Math.hypot(...n) || 1
        n = n.map((x) => -x / m) as P3
        const mid = [0, 1, 2].map((i) => (q[0][i] + q[1][i] + q[2][i] + q[3][i]) / 4) as P3
        const nv = view(n)
        const vm = view(mid)
        const dot = n[0] * L[0] + n[1] * L[1] + n[2] * L[2]
        // Light bouncing towards the eye, for the shiny spot.
        const half = [L[0] + 0, L[1] + Math.sin(tilt), L[2] + Math.cos(tilt)]
        const hm = Math.hypot(...half)
        const hot = Math.max(0, (n[0] * half[0] + n[1] * half[1] + n[2] * half[2]) / hm) ** 18
        out.push({ r, s, pts: q.map(put), z: v.reduce((a, b) => a + b[2], 0) / 4, front: nv[0] * -vm[0] + nv[1] * -vm[1] + nv[2] * (far - vm[2]) > 0, lit: Math.max(0, dot), hot, mid, n })
      }
    return out.sort((a, b) => a.z - b.z)
  }, [yaw, tilt, sun, far, bend]) // eslint-disable-line react-hooks/exhaustive-deps
  const base = (r: number, s: number) => (r < 4 ? '#c26a43' : r === 4 ? '#4a3527' : skin && s % 2 ? '#5fa35a' : '#3f8a4c')
  const pick = faces.filter((f) => f.front && f.r >= 6 && f.r <= 7).sort((a, b) => b.z - a.z)[0]
  const d = (p: [number, number][]) => 'M' + p.map((x) => x.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z'
  const lamp = [150 + Math.sin((sun * Math.PI) / 180) * 118, 34 + Math.abs(sun) * 0.1]
  const tip = pick && put([0, 1, 2].map((i) => pick.mid[i] + pick.n[i] * 0.46) as P3)
  const foot = pick && put(pick.mid)
  const joint = [0, 0.5, 1, 1.44].map((y) => put(pose([0, y, 0])))
  return (
    <Row wrap g={22} a="stretch" j="center" style={wide(610)}>
      <Col data-w="scene3d" data-at="tl" f="1 1 300px" style={{ maxWidth: 360 }}>
        <svg
          viewBox="0 0 300 312"
          role="img"
          aria-label="A cactus in a pot. Drag to turn it."
          onPointerDown={(e: PE) => ((grab.current = { x: e.clientX, y: e.clientY, a: yaw, b: tilt }), (e.currentTarget as Element).setPointerCapture(e.pointerId))}
          onPointerMove={(e) => grab.current && (setYaw(grab.current.a + (e.clientX - grab.current.x) / 90), setTilt(Math.max(-0.2, Math.min(1.1, grab.current.b + (e.clientY - grab.current.y) / 130))))}
          onPointerUp={() => (grab.current = null)}
          onPointerCancel={() => (grab.current = null)}
          style={{ display: 'block', width: '100%', borderRadius: 14, background: `radial-gradient(circle at 50% 36%, ${tint(5)}, ${tint(24)})`, boxShadow: '0 0 0 1px var(--line2)', touchAction: 'pan-y', cursor: 'grab' }}
        >
          <ellipse cx="150" cy={put([0, -1.25, 0])[1] + 5} rx={330 / far} ry={(330 / far) * Math.max(0.1, Math.sin(Math.max(0.12, tilt)))} fill="#000" opacity=".16" />
          <circle data-w="light3d" data-at="tr" cx={lamp[0]} cy={lamp[1]} r="11" fill="#fff3c4" stroke="#f0b429" strokeWidth="3" />
          <g data-w="meshx" data-at="l">
            {faces.filter((f) => f.front || wire).map((f) => {
              const hot = f.r > 4 ? f.hot * (1 - shine) : 0
              const lum = 34 + f.lit * 66
              return <path key={f.r + '.' + f.s} d={d(f.pts)} fill={wire ? 'none' : `color-mix(in oklab, #fff ${hot * 75}%, color-mix(in oklab, ${base(f.r, f.s)} ${lum}%, #10131a))`} stroke={wire ? 'var(--ct)' : `color-mix(in oklab, ${base(f.r, f.s)} ${lum}%, #10131a)`} strokeWidth={wire ? 1.4 : 0.6} strokeLinejoin="round" opacity={wire && !f.front ? 0.25 : 1} />
            })}
          </g>
          {pick && (
            <>
              <path data-w="face" data-at="c" d={d(pick.pts)} fill="var(--c)" fillOpacity=".55" />
              <path data-w="edgem" data-at="c" d={`M${pick.pts[0].join(' ')}L${pick.pts[3].join(' ')}`} stroke="#fff" strokeWidth="3" />
              <circle data-w="vertex" data-at="tl" cx={pick.pts[1][0]} cy={pick.pts[1][1]} r="4" fill="#fff" stroke="var(--c)" strokeWidth="2.5" />
              <path d={`M${foot!.join(' ')}L${tip!.join(' ')}`} stroke="var(--ink)" strokeWidth="2.5" />
              <circle data-w="normal" data-at="r" cx={tip![0]} cy={tip![1]} r="4" fill="var(--ink)" />
            </>
          )}
          {bones && (
            <g data-w="rig" data-at="tr">
              <path d={'M' + joint.map((j) => j.join(' ')).join('L')} fill="none" stroke="#facc15" strokeWidth="4" strokeLinejoin="round" />
              {joint.map((j, i) => (
                <circle key={i} cx={j[0]} cy={j[1]} r="5" fill="#fff" stroke="#b7791f" strokeWidth="2.5" />
              ))}
            </g>
          )}
          <path data-w="pivot" data-at="b" transform={`translate(${put([0, -1.25, 0]).join(' ')})`} d="M-9 0H9M0-9V9" stroke="#e0413a" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </Col>
      <Col f="1 1 210px" g={6} j="center">
        <Tick on={wire} set={setWire} data-w="wireframem" data-at="l">
          Only the lines
        </Tick>
        <Tick on={skin} set={setSkin} data-w="texture" data-at="l">
          Stripes on the skin
        </Tick>
        <Tick on={bones} set={setBones} data-w={bones ? undefined : 'rig'} data-at="l">
          Show the bones
        </Tick>
        <Dial t="Bend it" v={bend} set={(v) => (setBend(v), setBones(true))} min={-60} max={60} unit="°" />
        <Dial t="Roughness" w="material" at="tr" v={shine} set={setShine} min={0} max={1} step={0.05} />
        <Dial t="Lamp" v={sun} set={setSun} min={-90} max={90} unit="°" />
        <Dial t="Step back" w="camera3d" at="tr" v={far} set={setFar} min={4} max={9} step={0.1} />
        <Row g={10}>
          <svg data-w="uv" data-at="tr" viewBox="0 0 100 50" width="112" style={{ borderRadius: 6, background: '#3f8a4c', flex: 'none' }}>
            {[1, 3, 5, 7, 9].map((i) => (
              <rect key={i} x={i * 10} width="10" height="50" fill={skin ? '#5fa35a' : '#3f8a4c'} />
            ))}
            <path d={Array.from({ length: 9 }, (_, i) => `M${(i + 1) * 10} 0V50`).join('') + 'M0 17H100M0 34H100'} stroke="#fff" strokeOpacity=".5" />
            {pick && <rect x={pick.s * 10} y={(8 - pick.r) * 17 - 0} width="10" height="17" fill="var(--c)" />}
          </svg>
          <Tx s={13} m>
            the skin, laid flat
          </Tx>
        </Row>
      </Col>
    </Row>
  )
}

/* ---------- A street, one word at a time ---------- */
const LAYERS = { pbr: 'Real surfaces', street: 'Raised edges', crosswalk: 'Crossing', setdressing: 'Small objects', skybox: 'Sky', golden: 'Low warm sun', ambient: 'Dark corners', fog: 'Far haze', reflection: 'Wet road', lod: 'Trees, simple far away', particles: 'Falling leaves', bloom: 'Lamp glow', postfx: 'Photo filter' } as const
type Layer = keyof typeof LAYERS
const ORDER = Object.keys(LAYERS) as Layer[]
// Everything runs to one vanishing point, so a depth t from 0 (near) to 1 (far) places things.
const VX = 280
const VY = 128
const near = (x: number, y: number, t: number): [number, number] => [x + (VX - x) * t, y + (VY - y) * t]
const quad = (...p: [number, number][]) => 'M' + p.map((a) => a.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z'
function World({ sel }: SceneProps) {
  const [on, setOn] = useState<Layer[]>([])
  const h = (k: Layer) => on.includes(k)
  const timer = useRef(0)
  useEffect(() => () => clearInterval(timer.current), [])
  useWhen(sel, { ...Object.fromEntries(ORDER.map((k) => [k, () => setOn((o) => (o.includes(k) ? o : [...o, k]))])), greybox: () => setOn([]) })
  const build = () => {
    clearInterval(timer.current)
    if (on.length === ORDER.length) return setOn([])
    let i = 0
    timer.current = window.setInterval(() => {
      while (i < ORDER.length && h(ORDER[i])) i++
      if (i >= ORDER.length) return clearInterval(timer.current)
      const k = ORDER[i++]
      setOn((o) => (o.includes(k) ? o : [...o, k]))
    }, calm() ? 0 : 260)
  }
  const show = (k: Layer): CSSProperties => ({ opacity: +h(k), transition: 'opacity 480ms' })
  const warm = h('golden')
  const real = h('pbr')
  // Buildings: side, start depth, end depth, height above the eye line, wall colour, door colour.
  const B: [number, number, number, number, string, string][] = [[-1, 0.62, 0.86, 250, '#b7a58c', '#5d4a3a'], [1, 0.6, 0.86, 210, '#8a9aa5', '#3f4a52'], [-1, 0.34, 0.6, 330, '#a9604a', '#3b2a26'], [1, 0.32, 0.57, 290, '#c9a45c', '#4d3920'], [-1, 0, 0.31, 260, '#6f8f86', '#233b36'], [1, 0, 0.29, 340, '#a65c58', '#3a2020']]
  const wall = (s: number, t: number, y: number) => near(s < 0 ? 78 : 482, y, t)
  const lamps = [[-1, 0.2], [1, 0.42], [-1, 0.56], [1, 0.68]] as const
  const trees = [[1, 0.12], [-1, 0.42], [1, 0.58], [-1, 0.7], [1, 0.77]] as const
  const fade = 'fill 480ms, stroke 480ms, opacity 480ms'
  return (
    <Col g={12} style={wide(610)}>
      <div style={{ position: 'relative', borderRadius: 14, overflow: 'clip', boxShadow: '0 0 0 1px var(--line2), var(--lift)', filter: h('postfx') ? 'contrast(1.13) saturate(1.22) brightness(1.02)' : undefined, transition: 'filter 480ms' }}>
        <svg viewBox="0 0 560 300" style={{ display: 'block', width: '100%' }} role="img" aria-label={`A street with ${on.length ? on.map((k) => LAYERS[k].toLowerCase()).join(', ') : 'only plain blocks'}`}>
          <defs>
            <linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={warm ? '#4d6fa3' : '#5c9bd6'} />
              <stop offset=".62" stopColor={warm ? '#f5b98a' : '#cfe6f7'} />
              <stop offset="1" stopColor={warm ? '#ffe0a8' : '#eef7fd'} />
            </linearGradient>
            <radialGradient id="whaze" cx={VX} cy={VY} r="250" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={warm ? '#ffe3bd' : '#e6eef4'} stopOpacity=".95" />
              <stop offset=".34" stopColor={warm ? '#ffe3bd' : '#e6eef4'} stopOpacity=".5" />
              <stop offset="1" stopColor={warm ? '#ffe3bd' : '#e6eef4'} stopOpacity="0" />
            </radialGradient>
            <radialGradient id="wglow">
              <stop offset="0" stopColor="#fff2c2" stopOpacity=".95" />
              <stop offset=".3" stopColor="#ffd98a" stopOpacity=".42" />
              <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="wsun" x1="1" y1="0" x2="0" y2=".5">
              <stop offset="0" stopColor="#ffb45e" stopOpacity=".5" />
              <stop offset=".7" stopColor="#ff9d5c" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="wao" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#0a0d14" stopOpacity=".62" />
            </linearGradient>
            <radialGradient id="wedge" cx=".5" cy=".46" r=".74">
              <stop offset=".6" stopColor="#0a0810" stopOpacity="0" />
              <stop offset="1" stopColor="#0a0810" stopOpacity=".62" />
            </radialGradient>
            <clipPath id="wroad">
              <path d={quad(near(118, 300, 0), near(442, 300, 0), near(442, 300, 0.97), near(118, 300, 0.97))} />
            </clipPath>
          </defs>
          <rect width="560" height="300" fill="#d9dce1" />
          <g style={show('skybox')}>
            <rect width="560" height="200" fill="url(#wsky)" />
            {[[90, 34, 1], [330, 22, 1.3], [214, 62, 0.7]].map(([x, y, k]) => (
              <path key={x} transform={`translate(${x} ${y}) scale(${k})`} d="M0 14c0-8 11-11 16-6c4-9 20-9 24 1c9-3 18 2 17 8c-1 5-6 5-9 5H8c-5 0-8-3-8-8Z" fill="#fff" opacity=".8" />
            ))}
          </g>
          <circle cx="304" cy="96" r="17" fill="#fff3cf" style={show('golden')} />
          <path d={quad([0, 300], [560, 300], [560, VY + 3], [0, VY + 3])} fill={real ? '#9b988f' : '#c3c7cd'} style={{ transition: fade }} />
          {real && Array.from({ length: 12 }, (_, i) => <path key={i} d={`M0 ${near(0, 300, 1 - 0.8 ** i)[1]}H560`} stroke="#7f7c74" strokeOpacity=".5" />)}
          <path d={quad(near(118, 300, 0), near(442, 300, 0), near(442, 300, 0.97), near(118, 300, 0.97))} fill={real ? (h('reflection') ? '#30343c' : '#4a4c52') : '#aeb3ba'} style={{ transition: fade }} />
          {B.map(([s, a, b, top, c, door], i) => {
            const y0 = 300 - 52
            const up = VY - top * 0.52
            const f = real ? c : '#c9cdd3'
            const side = quad(wall(s, a, y0), wall(s, b, y0), wall(s, b, up), wall(s, a, up))
            const out = s < 0 ? 0 : 560
            const [ex, ey] = wall(s, a, up)
            const [, eb] = wall(s, a, y0)
            const [bx, by] = wall(s, b, up)
            const [, bb] = wall(s, b, y0)
            const rows = [0.2, 0.42, 0.64]
            const cols = [0.16, 0.42, 0.68]
            return (
              <g key={i}>
                <path d={quad([ex, ey], [out, ey], [out, eb], [ex, eb])} fill={`color-mix(in oklab, ${f} 82%, #1a2030)`} style={{ transition: fade }} />
                <path d={side} fill={s > 0 && warm ? `color-mix(in oklab, ${f} 76%, #2a2f45)` : f} style={{ transition: fade }} stroke={real ? 'none' : '#a4a9b1'} />
                {real &&
                  rows.map((r) =>
                    cols.map((q) => {
                      const t0 = a + (b - a) * q
                      const t1 = a + (b - a) * (q + 0.17)
                      const yy = (k: number) => up + (y0 - up) * k
                      const lit = (i * 7 + r * 100 + q * 50) % 3 < 1.3
                      return <path key={r + '-' + q} className="fadein" d={quad(wall(s, t0, yy(r)), wall(s, t1, yy(r)), wall(s, t1, yy(r + 0.13)), wall(s, t0, yy(r + 0.13)))} fill={warm && lit ? '#ffd57e' : '#33404d'} />
                    }),
                  )}
                {real && <path d={quad(wall(s, a + (b - a) * 0.38, y0), wall(s, a + (b - a) * 0.6, y0), wall(s, a + (b - a) * 0.6, y0 - 42), wall(s, a + (b - a) * 0.38, y0 - 42))} fill={door} />}
                <g style={show('ambient')}>
                  <path d={quad(wall(s, a, y0), wall(s, b, y0), wall(s, b, y0 - 46), wall(s, a, y0 - 46))} fill="url(#wao)" />
                  <path d={`M${bx} ${by}V${bb}`} stroke="#0a0d14" strokeOpacity=".5" strokeWidth={4 * (1 - b) + 1} />
                </g>
              </g>
            )
          })}
          <g style={show('street')}>
            {[118, 442].map((x) => (
              <g key={x}>
                <path d={quad(near(x, 300, 0), near(x, 300, 0.97), near(x, 291, 0.97), near(x, 289, 0))} fill="#5c5a55" />
                <path d={quad(near(x, 289, 0), near(x, 291, 0.97), near(x + (x < 280 ? -13 : 13), 291, 0.97), near(x + (x < 280 ? -13 : 13), 289, 0))} fill="#d8d5cb" />
              </g>
            ))}
          </g>
          <g style={show('crosswalk')}>
            {Array.from({ length: 8 }, (_, i) => {
              const x = 136 + i * 38
              return <path key={i} d={quad(near(x, 300, 0.19), near(x + 21, 300, 0.19), near(x + 21, 300, 0.36), near(x, 300, 0.36))} fill="#f1efe8" opacity=".92" />
            })}
            {[0.46, 0.58, 0.68, 0.76, 0.82].map((t) => (
              <path key={t} d={quad(near(276, 300, t), near(284, 300, t), near(284, 300, t + 0.05), near(276, 300, t + 0.05))} fill="#f1efe8" />
            ))}
          </g>
          <g clipPath="url(#wroad)" style={show('reflection')}>
            {[[196, 268, 54, 10], [354, 240, 40, 7], [262, 212, 34, 4], [300, 286, 70, 8]].map(([x, y, a, b], i) => (
              <g key={i}>
                <ellipse cx={x} cy={y} rx={a} ry={b} fill={h('skybox') ? (warm ? '#f3b88f' : '#a9cdea') : '#c4c9d0'} opacity=".78" />
                <ellipse cx={x + a * 0.3} cy={y} rx={a * 0.2} ry={b * 0.86} fill={warm ? '#ffe9b0' : '#fff'} opacity=".6" />
              </g>
            ))}
          </g>
          <g style={show('lod')}>
            {[...trees].reverse().map(([s, t], i) => {
              const [x, y] = near(s < 0 ? 100 : 460, 288, t)
              const k = 1 - t
              return t > 0.5 ? (
                <path key={i} d={`M${x} ${y}V${y - 44 * k}M${x} ${y - 124 * k}L${x + 26 * k} ${y - 40 * k}H${x - 26 * k}Z`} fill="#4d6b45" stroke="#5b4632" strokeWidth={5 * k} />
              ) : (
                <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
                  <path d="M-4 0L-3-56L-16-76M3-56L15-82M4 0L3-56" stroke="#5b4632" strokeWidth="7" fill="none" strokeLinecap="round" />
                  {[[0, -104, 34], [-26, -84, 24], [26, -88, 25], [-8, -126, 22], [14, -122, 20]].map(([a, b, r], j) => (
                    <circle key={j} cx={a} cy={b} r={r} fill={['#5d8a4e', '#4b7541', '#6c9a58', '#79a864', '#5d8a4e'][j]} />
                  ))}
                </g>
              )
            })}
          </g>
          <g style={show('setdressing')}>
            {lamps.map(([s, t], i) => {
              const [x, y] = near(s < 0 ? 112 : 448, 290, t)
              const k = 1 - t
              return <path key={i} d={`M${x} ${y}V${y - 172 * k}q0 ${-13 * k} ${-s * 26 * k} ${-13 * k}`} fill="none" stroke="#22262d" strokeWidth={Math.max(1.4, 5 * k)} strokeLinecap="round" />
            })}
            <g transform="translate(56 262)">
              <rect x="-13" y="-32" width="26" height="34" rx="3" fill="#2f5d50" />
              <rect x="-16" y="-37" width="32" height="7" rx="3" fill="#25493f" />
            </g>
            <g transform="translate(500 264)" fill="none" stroke="#2b3038" strokeWidth="3.4">
              <circle cx="-17" cy="-11" r="12" />
              <circle cx="19" cy="-11" r="12" />
              <path d="M-17-11L-5-30H11L19-11M-5-30L3-11L11-30M3-11H-17M11-30L13-38H19" stroke="#c9483c" />
            </g>
            <path d={quad(near(78, 172, 0.06), near(78, 172, 0.13), near(78, 214, 0.13), near(78, 214, 0.06))} fill="#f0e2b6" />
            <path d={quad(near(482, 164, 0.4), near(482, 164, 0.5), near(452, 178, 0.5), near(446, 178, 0.4))} fill="#c9483c" />
          </g>
          <rect width="560" height="300" fill="url(#whaze)" style={show('fog')} />
          <rect width="560" height="300" fill="url(#wsun)" style={{ ...show('golden'), mixBlendMode: 'soft-light' }} />
          <g style={show('bloom')}>
            {lamps.map(([s, t], i) => {
              const [x, y] = near(s < 0 ? 112 : 448, 290, t)
              const k = 1 - t
              const [gx, gy] = [x - s * 26 * k, y - 183 * k]
              return (
                <g key={i}>
                  <circle cx={gx} cy={gy} r={62 * k + 8} fill="url(#wglow)" />
                  <circle cx={gx} cy={gy} r={5.4 * k + 1} fill="#fffbe8" />
                </g>
              )
            })}
          </g>
          <g style={show('particles')}>
            {h('particles') &&
              Array.from({ length: 22 }, (_, i) => (
                <path key={i} d="M0 0q5-6 10 0q-5 6-10 0Z" fill={['#d98232', '#c9572f', '#e2a93b'][i % 3]} style={{ transformOrigin: '5px 0', offsetPath: `path('M${(i * 97) % 580} -14C${((i * 97) % 580) - 60} 90 ${((i * 97) % 580) + 50} 190 ${((i * 97) % 580) - 50} 316')`, offsetDistance: ((i * 37) % 100) + '%', animation: `leaf ${7 + (i % 5) * 1.3}s linear ${-i * 0.9}s infinite` }} />
              ))}
          </g>
          <rect width="560" height="300" fill="url(#wedge)" style={show('postfx')} />
        </svg>
      </div>
      <Row wrap g={7} j="center">
        <Btn v="main" data-w="greybox" data-at="l" onClick={build} style={{ minHeight: 34 }}>
          {on.length === ORDER.length ? 'Back to plain blocks' : 'Make it nicer, step by step'}
        </Btn>
        {ORDER.map((k) => (
          <button key={k} type="button" data-w={k} data-at="tr" className="chip" aria-pressed={h(k)} onClick={() => (clearInterval(timer.current), setOn(h(k) ? on.filter((x) => x !== k) : [...on, k]))} style={{ minHeight: 34, borderRadius: 9 }}>
            {LAYERS[k]}
          </button>
        ))}
      </Row>
    </Col>
  )
}
export default { game: Game, physics: Physics, mesh: Mesh, world: World }
