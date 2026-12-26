import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as PE } from 'react'
import { Lightbulb } from 'lucide-react'
import { Col, Dial, Pick, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

type V = [number, number, number]
type Look = { base: string; rough: number; metal: number; bumps: boolean; glow: boolean }
const PRESET: Record<string, Look> = {
  Gold: { base: '#ffbe52', rough: 0.2, metal: 1, bumps: false, glow: false },
  Rubber: { base: '#b8352c', rough: 0.86, metal: 0, bumps: false, glow: false },
  'Car paint': { base: '#1c4fae', rough: 0.12, metal: 0, bumps: false, glow: false },
  Leather: { base: '#8a5230', rough: 0.55, metal: 0, bumps: true, glow: false },
  Lava: { base: '#2c2523', rough: 0.9, metal: 0, bumps: true, glow: true },
}
const PAINTS = ['#ffbe52', '#b8352c', '#1c4fae', '#8a5230', '#3b8f5a', '#d9dce1']
const R = 120
const D = R * 2 + 2
const norm = (v: V): V => { const m = Math.hypot(...v) || 1; return [v[0] / m, v[1] / m, v[2] / m] }
const lin = (hex: string): V => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2) as V
const soft = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** The directions of the surface at every pixel, once smooth and once bumpy. Worked out one time. */
let ball: { smooth: Float32Array; bumpy: Float32Array; crack: Float32Array } | null = null
const getBall = () => {
  if (ball) return ball
  const [smooth, bumpy, crack] = [new Float32Array(D * D * 3), new Float32Array(D * D * 3), new Float32Array(D * D)]
  const height = (x: number, y: number, z: number) => Math.abs(Math.sin(x * 7 + 1.7 * Math.sin(y * 5 + z * 3)) * Math.sin(y * 7 + 1.9 * Math.sin(z * 4 - x * 4)) + 0.3 * Math.sin(z * 11 + x * 6))
  for (let j = 0; j < D; j++)
    for (let i = 0; i < D; i++) {
      const [x, y] = [(i - R - 0.5) / R, (R + 0.5 - j) / R]
      const z = Math.sqrt(Math.max(0, 1 - x * x - y * y))
      const h = height(x, y, z)
      const q = norm([x - (height(x + 0.02, y, z) - h) * 7, y - (height(x, y + 0.02, z) - h) * 7, z + 0.02])
      smooth.set([x, y, z], (j * D + i) * 3)
      bumpy.set(q, (j * D + i) * 3)
      crack[j * D + i] = 1 - soft(0.03, 0.2, h)
    }
  return (ball = { smooth, bumpy, crack })
}
const ENV = { studio: 'Studio', sunset: 'Sunset', none: 'Nothing' } as const
/** What the ball would see if it looked in one direction. Rough balls see a blurry version. */
function around(kind: keyof typeof ENV, x: number, y: number, z: number, blur: number, out: V) {
  const b = 0.05 + blur * 0.55
  if (kind === 'none') return void (out[0] = out[1] = out[2] = 0.012)
  if (kind === 'studio') {
    const box = soft(-b, b, 0.42 - Math.abs(x + 0.62)) * soft(-b, b, 0.44 - Math.abs(y - 0.42)) * (z > -0.6 ? 1 : 0.4)
    const strip = soft(-b, b, 0.12 - Math.abs(x - 0.82)) * soft(-b, b, 0.7 - Math.abs(y))
    const v = 0.1 + 0.12 * soft(-0.6, 0.9, y) + 1.5 * box + 0.8 * strip
    return void ((out[0] = v), (out[1] = v), (out[2] = v * 1.04))
  }
  const up = soft(-b, b, y)
  const h = Math.exp(-Math.abs(y) * (4 - blur * 2))
  const sun = Math.exp(-((x - 0.62) ** 2 + (y - 0.16) ** 2) / (0.02 + blur * 0.2)) * (2.6 - blur * 2)
  out[0] = 0.09 + up * 0.14 + h * 0.85 + sun
  out[1] = 0.06 + up * 0.2 + h * 0.36 + sun * 0.7
  out[2] = 0.05 + up * 0.42 + h * 0.16 + sun * 0.35
}
type Lamp = { at: V; c: V }
function shade(g: CanvasRenderingContext2D, m: Look, lamps: Lamp[], env: keyof typeof ENV, fres: boolean, toon: boolean) {
  const { smooth, bumpy, crack } = getBall()
  const img = g.createImageData(D, D)
  const base = lin(m.base)
  const a2 = Math.max(0.0012, m.rough ** 4)
  const f0 = base.map((c) => 0.04 + (c - 0.04) * m.metal)
  const [amb, ref]: [V, V] = [[0, 0, 0], [0, 0, 0]]
  const N = m.bumps ? bumpy : smooth
  for (let k = 0; k < D * D; k++) {
    const [px, py, pz] = [smooth[k * 3], smooth[k * 3 + 1], smooth[k * 3 + 2]]
    const rim = (1 - Math.hypot(px, py)) * R
    if (rim < -0.5) continue
    const [x, y, z] = [N[k * 3], N[k * 3 + 1], Math.max(0.02, N[k * 3 + 2])]
    const edge = fres ? (1 - z) ** 5 : 0
    around(env, x, y, z, 1, amb)
    around(env, 2 * z * x, 2 * z * y, 2 * z * z - 1, m.rough, ref)
    const c = [0, 1, 2].map((i) => amb[i] * 0.55 * base[i] * (1 - m.metal) + ref[i] * (f0[i] + (Math.max(1 - m.rough, f0[i]) - f0[i]) * edge))
    let [flat, spot] = [0, 0]
    for (const l of lamps) {
      const [lx, ly, lz] = [l.at[0] - px, l.at[1] - py, l.at[2] - pz]
      const d = Math.hypot(lx, ly, lz)
      const nl = (x * lx + y * ly + z * lz) / d
      if (nl <= 0 || px * lx + py * ly + pz * lz < 0) continue
      const [hx, hy, hz] = norm([lx / d, ly / d, lz / d + 1])
      const nh = Math.max(0, x * hx + y * hy + z * hz)
      const q = nh * nh * (a2 - 1) + 1
      const shine = (a2 / (Math.PI * q * q)) * (0.25 / Math.max(0.04, nl * (1 - m.rough * 0.5) + m.rough * 0.5) / Math.max(0.12, z))
      const f = fres ? (1 - Math.max(0, hz)) ** 5 : 0
      for (let i = 0; i < 3; i++) c[i] += (l.c[i] * nl * 6) / (d * d) * ((base[i] * (1 - m.metal)) / Math.PI + shine * (f0[i] + (1 - f0[i]) * f))
      ;((flat = Math.max(flat, nl * l.c[1])), (spot = Math.max(spot, nh > 0.985 - m.rough * 0.06 ? 1 - m.rough : 0)))
    }
    if (toon) for (let i = 0; i < 3; i++) c[i] = z < 0.24 ? 0.004 : base[i] * (flat > 1.4 ? 1.15 : flat > 0.35 ? 0.62 : 0.24) + (spot > 0.3 ? 0.9 : 0)
    if (m.glow) ((c[0] += crack[k] * 2.6), (c[1] += crack[k] * 0.62), (c[2] += crack[k] * 0.06))
    for (let i = 0; i < 3; i++) img.data[k * 4 + i] = 255 * (1 - Math.exp(-c[i] * 1.35)) ** (1 / 2.2)
    img.data[k * 4 + 3] = 255 * Math.min(1, rim + 0.5)
  }
  g.clearRect(0, 0, D, D)
  g.putImageData(img, 0, 0)
}
const BACK = { studio: ['#e6e8ec', '#cfd3da', '#b9bec7'], sunset: ['#7f9ac4', '#f2b483', '#8c6a5a'], none: ['#2a2d33', '#24272c', '#1b1d21'] }

export default function Materials({ sel }: SceneProps) {
  const [name, setName] = useState('Gold')
  const [m, setM] = useState(PRESET.Gold)
  const [lamp, setLamp] = useState([-0.95, 1])
  const [fill, setFill] = useState(false)
  const [rim, setRim] = useState(true)
  const [env, setEnv] = useState<keyof typeof ENV>('studio')
  const [fres, setFres] = useState(true)
  const [toon, setToon] = useState<'real' | 'toon'>('real')
  const cv = useRef<HTMLCanvasElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const put = (p: Partial<Look>) => setM((o) => ({ ...o, ...p }))
  const choose = (k: string) => (setName(k), setM(PRESET[k]))
  useWhen(sel, { filllight: () => setFill(true), rimlight: () => setRim(true), normalmap: () => put({ bumps: true }), emissive: () => put({ glow: true }), fresnel: () => setFres(true), envmap: () => env === 'none' && setEnv('studio') })
  const at: V = [lamp[0], lamp[1], Math.sqrt(Math.max(0.3, 5.2 - lamp[0] ** 2 - lamp[1] ** 2))]
  useEffect(() => {
    const id = requestAnimationFrame(() => shade(cv.current!.getContext('2d')!, m, [{ at, c: [2.6, 2.5, 2.3] }, ...(fill ? [{ at: [-2, -0.9, 1.7] as V, c: [0.5, 0.62, 0.95] as V }] : []), ...(rim ? [{ at: [2, 0.7, -1.15] as V, c: [3.4, 3.3, 3.1] as V }] : [])], env, fres, toon === 'toon'))
    return () => cancelAnimationFrame(id)
  }, [m, lamp, fill, rim, env, fres, toon]) // eslint-disable-line react-hooks/exhaustive-deps
  const move = (x: number, y: number) => setLamp([Math.max(-1.42, Math.min(1.42, x)), Math.max(-0.5, Math.min(1.08, y))])
  const drag = (e: PE) => {
    if (!e.buttons) return
    const r = box.current!.getBoundingClientRect()
    move(((e.clientX - r.left) / r.width - 0.5) / 0.32, (0.48 - (e.clientY - r.top) / r.height) / (0.32 * (r.width / r.height)))
  }
  const nudge = (e: KeyboardEvent) => {
    const d = { ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key]
    if (d) (e.preventDefault(), move(lamp[0] + d[0], lamp[1] + d[1]))
  }
  // Places on the picture, in shares of its width: the ball sits at 50% across and 48% down.
  const spot = (x: number, y: number, s: number) => ({ position: 'absolute' as const, left: `${50 + x * 32 - s / 2}%`, top: `calc(48% - ${y * 32 + s / 2}cqw)`, width: `${s}%`, aspectRatio: '1', pointerEvents: 'none' as const })
  const half = norm([at[0] / Math.hypot(...at), at[1] / Math.hypot(...at), at[2] / Math.hypot(...at) + 1])
  const lift = Math.max(0.45, at[1] + 1)
  return (
    <Col g={12} className="mats" style={{ width: 'min(100%, 610px)' }}>
      <style>{'.mats .two{display:grid}@container stage (max-width:520px){.mats .pick button{padding:0 9px}.mats .ball{width:290px;align-self:center}.mats .two{display:grid;grid-template-columns:1fr 1fr}}'}</style>
      <Pick v={name} set={choose} of={Object.keys(PRESET)} style={{ alignSelf: 'center' }} />
      <Row wrap g={18} a="flex-start">
        <Col f="1 1 280px" g={8}>
          <div ref={box} className="ball" onPointerDown={drag} onPointerMove={drag} style={{ position: 'relative', aspectRatio: '1.16', borderRadius: 12, overflow: 'hidden', containerType: 'inline-size', background: `linear-gradient(${BACK[env][0]}, ${BACK[env][1]} 66%, ${BACK[env][2]} 66.2%)`, boxShadow: '0 0 0 1px var(--line2)' }}>
            <div data-w="castshadow" data-at="b" style={{ position: 'absolute', left: `${50 - (at[0] / lift) * 26 - 31}%`, bottom: `${8 + (at[2] / lift) * 1.2}%`, width: '62%', height: '14%', background: 'radial-gradient(closest-side, rgba(0,0,0,.62), rgba(0,0,0,.4) 45%, transparent)' }} />
            <canvas ref={cv} width={D} height={D} role="img" aria-label={`A ${name.toLowerCase()} ball`} style={{ position: 'absolute', left: '18%', width: '64%', top: 'calc(48% - 32cqw)' }} />
            <div data-w="specular" data-at="r" style={spot(half[0], half[1], 9)} />
            {rim && <div data-w="rimlight" data-at="r" style={spot(0.93, 0.3, 11)} />}
            {fill && <div data-w="filllight" data-at="l" style={spot(-0.7, -0.4, 14)} />}
            {fres && <div data-w="fresnel" data-at="l" style={spot(-0.97, 0.08, 8)} />}
            <button type="button" data-w="pointlight" data-at="tl" aria-label="Lamp. Drag it, or use the arrow keys." onKeyDown={nudge} onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)} style={{ ...spot(lamp[0], lamp[1], 11), pointerEvents: 'auto', display: 'grid', placeItems: 'center', borderRadius: '50%', background: '#fff6d2', color: '#8a5a00', boxShadow: '0 0 0 3px #e8a913, 0 4px 12px rgba(0,0,0,.35)', cursor: 'grab', touchAction: 'none' }}>
              <Lightbulb size={17} />
            </button>
          </div>
          <Row data-w="envmap" data-at="bl" g={8} j="space-between">
            <Tx s={14}>Reflects</Tx>
            <Pick v={env} set={setEnv} of={ENV} />
          </Row>
        </Col>
        <Col f="1 1 220px" g={5}>
          <Row data-w="basecolor" data-at="tr" g={8} style={{ minHeight: 34 }}>
            <Tx s={14} style={{ flex: 1 }}>Base color</Tx>
            {PAINTS.map((c) => (
              <button key={c} type="button" aria-label={`Color ${c}`} aria-pressed={m.base === c} onClick={() => put({ base: c })} style={{ width: 22, height: 22, borderRadius: 7, background: c, boxShadow: m.base === c ? '0 0 0 2px var(--stage), 0 0 0 4px var(--ink)' : 'inset 0 0 0 1px rgba(0,0,0,.2)' }} />
            ))}
          </Row>
          <Row wrap g="5px 18px">
          <Dial t="Roughness" w="roughness" at="tl" v={m.rough} set={(rough) => put({ rough })} min={0.05} max={1} step={0.01} />
          <Dial t="Metalness" w="metalness" at="tl" v={m.metal} set={(metal) => put({ metal })} min={0} max={1} step={0.01} />
          </Row>
          <div className="two" style={{ gap: 5 }}>
          <Tick on={m.bumps} set={(bumps) => put({ bumps })} data-w="normalmap" data-at="r">Fake bumps</Tick>
          <Tick on={m.glow} set={(glow) => put({ glow })} data-w="emissive" data-at="r">Glowing cracks</Tick>
          <Tick on={fres} set={setFres} data-w="fresnel" data-at="r">Bright edges</Tick>
          <Tick on={fill} set={setFill} data-w="filllight" data-at="r">Left light</Tick>
          <Tick on={rim} set={setRim} data-w="rimlight" data-at="r">Back light</Tick>
          </div>
          <Row data-w="shader" data-at="r" g={8} j="space-between" style={{ marginTop: 4 }}>
            <Tx s={14}>Shader</Tx>
            <Pick v={toon} set={setToon} of={{ real: 'Realistic', toon: 'Cartoon' }} />
          </Row>
        </Col>
      </Row>
    </Col>
  )
}
