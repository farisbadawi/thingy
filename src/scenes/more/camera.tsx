import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Clapperboard } from 'lucide-react'
import { Btn, Col, Dial, Pick, Row, Tick, useWhen, type SceneProps } from '../../ui/kit'
import { calm } from '../../lib'

type V = [number, number, number]
type Part = { x: number; z: number; w: number; d: number; y: number; h: number; k: number; c: V }
type Mode = 'firstperson' | 'thirdperson' | 'topdown' | 'isometric' | 'sidescroll'
type Cam = { at: V; yaw: number; pitch: number; back: number; zoom: number; flat: boolean; fov: number }
const MODES: Record<Mode, string> = { firstperson: 'First person', thirdperson: 'Third person', topdown: 'Top down', isometric: 'Isometric', sidescroll: 'Side' }
const SIZE = 16
/** A block whose top can be smaller than its bottom, so one shape makes walls, roofs and trees. */
const block = (x: number, z: number, w: number, d: number, y: number, h: number, c: V, k = 1): Part => ({ x, z, w, d, y, h, k, c })
const tree = (x: number, z: number, s = 1): Part[] => [block(x, z, 0.26, 0.26, 0, 0.6 * s, [110, 78, 52]), block(x, z, 1.3 * s, 1.3 * s, 0.5 * s, 1 * s, [62, 128, 78], 0.4), block(x, z, 0.95 * s, 0.95 * s, 1.2 * s, 1 * s, [78, 148, 90], 0.05)]
const THINGS: Part[][] = [
  [block(8, 11, 3, 2.4, 0, 1.7, [232, 214, 184]), block(8, 9.78, 0.7, 0.06, 0, 1.1, [120, 74, 48]), block(8.9, 9.78, 0.6, 0.06, 0.7, 0.5, [140, 190, 214]), block(8, 11, 3.5, 2.9, 1.7, 1.2, [190, 84, 66], 0.12)],
  tree(3, 12, 1.2), tree(12.8, 12.4), tree(2.4, 7.2), tree(13.4, 7, 1.3), tree(5, 14), tree(11, 14.4, 1.2), tree(1.6, 2.4), tree(14.2, 2.6), tree(5.4, 9.6, 0.8),
  [block(11.2, 9, 0.8, 0.8, 0, 0.8, [196, 148, 88])], [block(11.9, 8.4, 0.6, 0.6, 0, 0.6, [206, 160, 100])],
  [block(4.6, 5, 1.6, 0.12, 0, 0.6, [214, 200, 172])], [block(6.6, 5, 1.6, 0.12, 0, 0.6, [214, 200, 172])],
]
const hero = (x: number, y: number, z: number, a: number, c: V): Part[] => [block(x, z, 0.5, 0.5, y, 0.75, c, 0.8), block(x, z, 0.46, 0.46, y + 0.75, 0.42, [244, 208, 176]), block(x + Math.sin(a) * 0.24, z + Math.cos(a) * 0.24, 0.2, 0.2, y + 0.9, 0.12, [40, 40, 48])]
const SKY: V = [190, 218, 236]

/** Draws the same little world for any camera. Only the camera changes. */
function shoot(g: CanvasRenderingContext2D, w: number, h: number, cam: Cam, all: Part[][], far: number) {
  const [cy, sy, cp, sp] = [Math.cos(cam.yaw), Math.sin(cam.yaw), Math.cos(cam.pitch), Math.sin(cam.pitch)]
  const lens = cam.fov ? h / 2 / Math.tan((cam.fov * Math.PI) / 360) : cam.zoom * cam.back
  const see = (x: number, y: number, z: number): V => {
    const [dx, dy, dz] = [x - cam.at[0], y - cam.at[1], z - cam.at[2]]
    const f = dx * sy + dz * cy
    return [dx * cy - dz * sy, f * sp + dy * cp, f * cp - dy * sp + cam.back]
  }
  const fill = (pts: V[], c: V, lit: number, both?: boolean) => {
    let p = pts
    if (!cam.flat) {
      p = []
      pts.forEach((a, i) => {
        const b = pts[(i + 1) % pts.length]
        if (a[2] > 0.1) p.push(a)
        if (a[2] > 0.1 !== b[2] > 0.1) { const t = (0.1 - a[2]) / (b[2] - a[2]); p.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0.1]) }
      })
    }
    if (p.length < 3) return
    const q = p.map(([x, y, z]) => { const k = cam.flat ? (cam.fov ? lens / cam.back : cam.zoom) : lens / z; return [w / 2 + x * k, h / 2 - y * k] })
    let area = 0
    q.forEach((a, i) => { const b = q[(i + 1) % q.length]; area += a[0] * b[1] - b[0] * a[1] })
    if (!both && area < 0) return
    const mist = cam.flat || !cam.fov ? 0 : Math.max(0, Math.min(1, (p.reduce((s, a) => s + a[2], 0) / p.length / far - 0.6) / 0.4))
    g.fillStyle = g.strokeStyle = `rgb(${c.map((v, i) => Math.round(v * lit + (SKY[i] - v * lit) * mist)).join()})`
    g.beginPath()
    q.forEach((a, i) => (i ? g.lineTo(a[0], a[1]) : g.moveTo(a[0], a[1])))
    g.closePath()
    g.fill()
    g.stroke()
  }
  const cut = !cam.flat && cam.fov ? far : 999
  g.fillStyle = `rgb(${SKY.join()})`
  g.fillRect(0, 0, w, h)
  for (let x = 0; x < SIZE; x++)
    for (let z = 0; z < SIZE; z++) {
      if (see(x + 0.5, 0, z + 0.5)[2] > cut) continue
      const water = Math.hypot(x - 11.4, z - 4) < 2.3
      const path = Math.abs(x - 7.6) < 0.8 && z < 10
      fill([see(x, 0, z), see(x, 0, z + 1), see(x + 1, 0, z + 1), see(x + 1, 0, z)], water ? [92, 160, 190] : path ? [214, 196, 158] : [142, 188, 112], (x + z) % 2 ? 1 : 0.955, true)
    }
  for (const [, list] of all.map((l) => [see(l[0].x, 0.4, l[0].z)[2], l] as const).filter(([z]) => z < cut && (cam.flat || z > 0)).sort((a, b) => b[0] - a[0]))
    for (const o of list.map((q) => [see(q.x, q.y + q.h / 2, q.z)[2], q] as const).sort((a, b) => b[0] - a[0]).map((q) => q[1])) {
      const p = [0, 1].flatMap((up) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => see(o.x + (a * o.w * (up ? o.k : 1)) / 2, o.y + up * o.h, o.z + (b * o.d * (up ? o.k : 1)) / 2)))
      fill([p[0], p[4], p[5], p[1]], o.c, 0.86)
      fill([p[2], p[6], p[7], p[3]], o.c, 0.7)
      fill([p[1], p[5], p[6], p[2]], o.c, 0.76)
      fill([p[3], p[7], p[4], p[0]], o.c, 0.8)
      fill([p[4], p[7], p[6], p[5]], o.c, 1.04)
    }
}

export default function Cameras({ sel }: SceneProps) {
  const [mode, setMode] = useState<Mode>('thirdperson')
  const [glide, setGlide] = useState(true)
  const [flat, setFlat] = useState(false)
  const [fov, setFov] = useState(60)
  const [far, setFar] = useState(16)
  const [zone, setZone] = useState(26)
  const [zoom, setZoom] = useState(30)
  const [split, setSplit] = useState(false)
  const [film, setFilm] = useState(false)
  const big = useRef<HTMLCanvasElement>(null)
  const map = useRef<HTMLCanvasElement>(null)
  const keys = useRef<Record<string, boolean>>({})
  const s = useRef({ x: 7.6, y: 0, z: 4, vy: 0, a: 0, eye: [7.6, 4] as [number, number], ea: 0, raf: 0, film: 0 })
  const lively = mode === 'firstperson' || mode === 'thirdperson'
  const go = (m: Mode) => (setMode(m), setFlat(m !== 'firstperson' && m !== 'thirdperson'), setFilm(false), (s.current.eye = [s.current.x, s.current.z]), (s.current.ea = s.current.a))
  const cfg = useRef({ mode, glide, flat, fov, far, zone, zoom, split, film })
  cfg.current = { mode, glide, flat, fov, far, zone, zoom, split, film }
  const lens = (x: number, y: number, z: number, a: number): Cam => {
    const c = cfg.current
    const base = { at: [x, 0.6, z] as V, yaw: 0, zoom: c.zoom, flat: c.flat, back: 18, fov: 0, pitch: 0 }
    if (c.mode === 'firstperson') return { ...base, at: [x, y + 1.05, z], yaw: a, pitch: 0.06, back: 0.01, fov: c.fov, flat: false }
    if (c.mode === 'thirdperson') return { ...base, at: [x, 0.8, z], yaw: a, pitch: 0.34, back: 4.2, fov: c.fov }
    return { ...base, ...{ topdown: { pitch: Math.PI / 2 }, isometric: { yaw: Math.PI / 4, pitch: 0.6155 }, sidescroll: { pitch: 0.16, at: [x, 1.8, z] as V } }[c.mode] }
  }
  const paint = () => {
    const c = cfg.current
    const p = s.current
    const cv = big.current
    if (!cv) return
    const [w, h] = [cv.clientWidth, cv.clientHeight]
    if (cv.width !== w * 2) ((cv.width = w * 2), (cv.height = h * 2))
    const g = cv.getContext('2d')!
    const me = hero(p.x, p.y, p.z, p.a, [72, 84, 190])
    const pal = hero(9.6, 0, 6.6, 2.6, [206, 92, 60])
    const see = (first: boolean) => [...THINGS, ...(first && c.mode === 'firstperson' && !c.film ? [] : [me]), ...(!first && c.mode === 'firstperson' ? [] : [pal])]
    const t = p.film
    const e = t * t * (3 - 2 * t)
    const mine: Cam = c.film ? { at: [8 + (p.x - 8) * e, 1.4 - e * 0.6, 10.6 + (p.z - 10.6) * e], yaw: 0.7 + (p.a + Math.PI - 0.7) * e, pitch: 0.42 - e * 0.3, back: 10 - e * 6.8, zoom: 40, flat: false, fov: 52 } : lens(p.eye[0], p.y, p.eye[1], p.ea)
    g.lineWidth = 0.8
    const half = c.split && !c.film
    const views: [Cam, boolean][] = half ? [[mine, true], [lens(9.6, 0, 6.6, 2.6), false]] : [[mine, true]]
    views.forEach(([cam, first], i) => {
      const W = half ? w / 2 : w
      g.save()
      g.setTransform(2, 0, 0, 2, i * W * 2, 0)
      g.beginPath()
      g.rect(0, 0, W, h)
      g.clip()
      shoot(g, W, h, cam, see(first), c.far)
      g.restore()
    })
    const m = map.current!.getContext('2d')!
    m.setTransform(2, 0, 0, 2, 0, 0)
    m.lineWidth = 0.6
    shoot(m, 78, 78, { at: [8, 0, 8], yaw: 0, pitch: Math.PI / 2, back: 20, zoom: 4.9, flat: true, fov: 0 }, THINGS, 99)
    m.fillStyle = '#ce5c3c'
    m.beginPath(); m.arc(39 + 1.6 * 4.9, 39 + 1.4 * 4.9, 3, 0, 7); m.fill()
    m.translate(39 + (p.x - 8) * 4.9, 39 - (p.z - 8) * 4.9)
    m.rotate(p.a)
    m.fillStyle = '#2f3fb0'
    m.beginPath(); m.moveTo(0, -7); m.lineTo(5, 5); m.lineTo(-5, 5); m.fill()
  }
  useEffect(paint)
  useEffect(() => {
    const ro = new ResizeObserver(paint)
    ro.observe(big.current!)
    return () => (ro.disconnect(), cancelAnimationFrame(s.current.raf))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const wake = () => {
    if (s.current.raf) return
    let was = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.034, (now - was) / 1000)
      was = now
      const [p, c, k] = [s.current, cfg.current, keys.current]
      const [h, v] = [(k.right ? 1 : 0) - (k.left ? 1 : 0), (k.up ? 1 : 0) - (k.down ? 1 : 0)]
      let [mx, mz] = [0, 0]
      if (c.film) p.film = Math.min(1, p.film + dt / 4)
      else if (c.mode === 'firstperson' || c.mode === 'thirdperson') ((p.a += h * 2.2 * dt), (mx = Math.sin(p.a) * v), (mz = Math.cos(p.a) * v))
      else if (c.mode === 'sidescroll') ((mx = h), k.up && !p.y && (p.vy = 4.6))
      else { const y = c.mode === 'isometric' ? Math.PI / 4 : 0; const n = Math.hypot(h, v) || 1; [mx, mz] = [(h * Math.cos(y) + v * Math.sin(y)) / n, (v * Math.cos(y) - h * Math.sin(y)) / n] }
      if ((mx || mz) && c.mode !== 'firstperson' && c.mode !== 'thirdperson') p.a = Math.atan2(mx, mz)
      const free = (x: number, z: number) => x > 0.4 && z > 0.4 && x < SIZE - 0.4 && z < SIZE - 0.4 && !THINGS.some(([o]) => Math.abs(x - o.x) < o.w / 2 + 0.3 && Math.abs(z - o.z) < o.d / 2 + 0.3)
      if (free(p.x + mx * 3 * dt, p.z)) p.x += mx * 3 * dt
      if (free(p.x, p.z + mz * 3 * dt)) p.z += mz * 3 * dt
      p.vy -= 13 * dt
      p.y = Math.max(0, p.y + p.vy * dt)
      if (!p.y) p.vy = 0
      const pull = c.glide ? Math.min(1, dt * 5) : 1
      let [gx, gz] = [p.x, p.z]
      if (c.mode !== 'firstperson' && c.mode !== 'thirdperson') {
        // Inside the dead zone the camera does not care. Past its edge it follows by just enough.
        const cam = lens(0, 0, 0, 0)
        const [dx, dz] = [p.x - p.eye[0], p.z - p.eye[1]]
        const [cy, sy, sp] = [Math.cos(cam.yaw), Math.sin(cam.yaw), Math.sin(cam.pitch)]
        const [W, H] = [big.current!.clientWidth, big.current!.clientHeight]
        const over = (d: number, r: number) => Math.sign(d) * Math.max(0, Math.abs(d) - r)
        const ox = over(dx * cy - dz * sy, (W * c.zone) / 200 / c.zoom)
        const oz = c.mode === 'sidescroll' ? dx * sy + dz * cy : over((dx * sy + dz * cy) * sp, (H * c.zone) / 200 / c.zoom) / sp
        ;[gx, gz] = [p.eye[0] + ox * cy + oz * sy, p.eye[1] - ox * sy + oz * cy]
      }
      const still = !h && !v && !p.y && (!c.film || p.film === 1) && Math.hypot(gx - p.eye[0], gz - p.eye[1]) + Math.abs(p.a - p.ea) < 0.002
      p.eye = [p.eye[0] + (gx - p.eye[0]) * pull, p.eye[1] + (gz - p.eye[1]) * pull]
      if (c.mode === 'firstperson' || c.mode === 'thirdperson') p.ea += (p.a - p.ea) * pull
      else p.ea = p.a
      paint()
      p.raf = still ? 0 : requestAnimationFrame(tick)
    }
    s.current.raf = requestAnimationFrame(tick)
  }
  const roll = () => ((s.current.film = calm() ? 1 : 0), setFilm(true), (cfg.current.film = true), wake())
  useWhen(sel, {
    ...Object.fromEntries(Object.keys(MODES).map((m) => [m, () => (mode !== m || film) && go(m as Mode)])),
    fov: () => lively || go('thirdperson'), drawdistance: () => lively || go('firstperson'), deadzone: () => (lively || film) && go('topdown'),
    cutscene: () => film || roll(), letterbox: () => film || roll(), splitscreen: () => (setFilm(false), setSplit(true)),
  })
  const set = (k: string, on: boolean) => ((keys.current[k] = on), on && !film && wake())
  const KEYS: Record<string, string> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down' }
  const onKey = (on: boolean) => (e: KeyboardEvent) => KEYS[e.key] && !(e.target as HTMLElement).matches('input') && (e.preventDefault(), set(KEYS[e.key], on))
  const pad = (k: string, I: typeof ArrowUp, t: string) => (
    <Btn aria-label={t} style={{ width: 46, padding: 0, touchAction: 'none' }} onPointerDown={() => set(k, true)} onPointerUp={() => set(k, false)} onPointerLeave={() => set(k, false)} onPointerCancel={() => set(k, false)} onKeyDown={(e) => e.key === ' ' && set(k, true)} onKeyUp={(e) => e.key === ' ' && set(k, false)}><I size={19} /></Btn>
  )
  const zoned = !lively && !film && !split
  const bar = (edge: 'top' | 'bottom') => <div data-w={film && edge === 'top' ? 'letterbox' : undefined} data-at="b" style={{ position: 'absolute', [edge]: 0, left: 0, right: 0, height: 34, background: '#08090b', transform: film ? 'none' : `translateY(${edge === 'top' ? -100 : 100}%)`, transition: 'transform 320ms var(--out)' }} />
  return (
    <Col g={10} style={{ width: 'min(100%, 600px)', outline: 'none' }} data-keys="" tabIndex={0} aria-label="Arrow keys move the player" onKeyDown={onKey(true)} onKeyUp={onKey(false)} onBlur={() => (keys.current = {})}>
      <Pick v={mode} set={go} of={MODES} style={{ alignSelf: 'center' }} />
      <div data-w={film ? 'cutscene' : mode} data-at="l" onPointerDown={(e) => (e.currentTarget.parentElement as HTMLElement).focus({ preventScroll: true })} style={{ position: 'relative', height: 246, borderRadius: 12, overflow: 'hidden', boxShadow: '0 0 0 1px var(--line2)' }}>
        <canvas ref={big} role="img" aria-label="A small village" style={{ display: 'block', width: '100%', height: '100%' }} />
        {zoned && <div data-w="deadzone" data-at="b" style={{ position: 'absolute', inset: 0, margin: 'auto', width: `${zone}%`, height: `${zone}%`, border: '2px dashed #14161a', borderRadius: 4, opacity: 0.6, pointerEvents: 'none' }} />}
        {split && !film && <div data-w="splitscreen" data-at="b" style={{ position: 'absolute', inset: '0 0 0 50%', width: 6, marginLeft: -3, background: '#08090b' }} />}
        <canvas ref={map} data-w="minimap" data-at="l" width={156} height={156} style={{ position: 'absolute', right: 9, top: 9, width: 78, height: 78, borderRadius: 9, boxShadow: '0 0 0 3px #fff', opacity: film ? 0 : 1 }} />
        {bar('top')}
        {bar('bottom')}
      </div>
      <Row wrap g="8px 14px" j="space-between">
        <Row g={5}>
          {pad('left', ArrowLeft, 'Left')}
          {pad('up', ArrowUp, 'Up')}
          {pad('down', ArrowDown, 'Down')}
          {pad('right', ArrowRight, 'Right')}
        </Row>
        <Btn v="main" onClick={() => (film ? (setFilm(false), (s.current.film = 0)) : roll())} style={{ width: 186 }}><Clapperboard size={17} /> {film ? 'Give control back' : 'Play a cutscene'}</Btn>
        <Tick on={split} set={setSplit}>Two players</Tick>
      </Row>
      <Row wrap g="4px 20px">
        {lively ? <Dial key="f" t="Field of view" w="fov" at="tr" v={fov} set={setFov} min={30} max={110} unit="°" /> : <Dial key="z" t="Zoom" v={zoom} set={setZoom} min={18} max={60} />}
        {lively ? <Dial key="d" t="See this far" w="drawdistance" at="tr" v={far} set={setFar} min={4} max={18} /> : <Dial key="q" t="Box size" v={zone} set={(v) => (setZone(v), wake())} min={0} max={70} unit="%" />}
        <Col g={0} f="1 1 200px">
          <Tick on={glide} set={setGlide} data-w="followcam" data-at="r">Glide after the player</Tick>
          <Tick on={flat} set={(v) => (mode === 'firstperson' && go('thirdperson'), setFlat(v))} data-w="orthographic" data-at="r">Far things stay the same size</Tick>
        </Col>
      </Row>
    </Col>
  )
}
