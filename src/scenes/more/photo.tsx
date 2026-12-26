import { useEffect, useRef, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Btn, Col, Dial, Pick, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'

const W = 336
const H = 224
const SUN = [238, 58]
const DUST = [[96, 40, 7], [150, 74, 5]]
type Edit = { light: number; contrast: number; color: number; warm: number; edge: number; sharp: number }
const ZERO: Edit = { light: 0, contrast: 0, color: 0, warm: 0, edge: 0, sharp: 0 }
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
/** The photo as the camera saw it. Around the sun it holds more light than a screen can show. */
let shot: Float32Array | null = null
function getShot() {
  if (shot) return shot
  const c = document.createElement('canvas')
  ;[c.width, c.height] = [W, H]
  const g = c.getContext('2d', { willReadFrequently: true })!
  const fill = (color: string, d: string) => ((g.fillStyle = color), g.fill(new Path2D(d)))
  const sky = g.createLinearGradient(0, 0, 0, 130)
  sky.addColorStop(0, '#7f9cbc'); sky.addColorStop(1, '#c4cdd2')
  g.fillStyle = sky; g.fillRect(0, 0, W, H)
  fill('#aebccb', 'M0 104L52 62L92 92L150 44L206 96L262 66L336 108V140H0Z')
  fill('#8598a6', 'M0 118Q60 92 120 112T230 104T336 116V146H0Z')
  const lake = g.createLinearGradient(0, 134, 0, H)
  lake.addColorStop(0, '#a9bac6'); lake.addColorStop(1, '#5f7d8d')
  g.fillStyle = lake; g.fillRect(0, 136, W, H)
  for (let i = 0; i < 46; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.2)' : 'rgba(40,70,90,.16)'; g.fillRect((i * 83) % W, 140 + ((i * 29) % 80), 16 + ((i * 7) % 24), 1.5) }
  for (let i = 0; i < 17; i++) { const [x, h] = [i * 13 - 8 + ((i * 5) % 7), 26 + ((i * 11) % 22)]; fill(i % 2 ? '#46604f' : '#3a5345', `M${x} 142L${x + 9} ${142 - h}L${x + 18} 142Z`) }
  fill('#7d5a45', 'M44 112H100V146H44Z'); fill('#5e3f35', 'M36 114L72 84L108 114Z'); fill('#e9c98a', 'M54 122h13v13H54ZM78 122h12v24H78Z')
  fill('#6f5442', 'M0 224V186Q70 172 128 224Z')
  fill('#8f5146', 'M188 178H262Q254 196 238 196H208Q194 194 188 178Z'); fill('#ddd5c8', 'M226 176V128L254 172Z'); fill('#55402f', 'M223 126h3v52h-3Z')
  const px = g.getImageData(0, 0, W, H).data
  shot = new Float32Array(W * H * 3)
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const k = y * W + x
      const d = Math.hypot(x - SUN[0], (y - SUN[1]) * 1.2)
      const air = px[k * 4 + 2] > px[k * 4] && y < 118 ? 1 : 0
      const cloud = 0.5 + 0.5 * Math.sin(x / 13 + Math.sin(y / 7) * 2.2) * Math.sin(y / 9 + x / 41)
      const glow = air * (Math.exp(-d * d / 1900) * (0.42 + cloud * 0.36) + (d < 13 ? 0.9 : 0)) + (y > 138 ? Math.exp(-(((x - SUN[0]) / 24) ** 2)) * 0.22 * ((x + y * 3) % 7 < 4 ? 1 : 0.2) : 0)
      let v = 1
      for (const [a, b, r] of DUST) v *= 1 - 0.42 * clamp((r + 2 - Math.hypot(x - a, y - b)) / 3)
      const grain = ((Math.sin(x * 12.98 + y * 78.23) * 43758.5) % 1) * 0.018
      for (let i = 0; i < 3; i++) shot[k * 3 + i] = (px[k * 4 + i] / 255 + glow * [1, 0.9, 0.72][i] + grain) * v
    }
  return shot
}
const skyMask = (y: number) => clamp((126 - y) / 44)
function develop(e: Edit, raw: boolean, heal: boolean, dark: boolean) {
  const src = getShot()
  const buf = new Float32Array(W * H * 3)
  const [gain, con, sat] = [2 ** e.light, 1 + e.contrast / 100, 1 + e.color / 100]
  const tint = [1 + e.warm / 260, 1, 1 - e.warm / 260]
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const k = (y * W + x) * 3
      let from = k
      if (heal) for (const [a, b, r] of DUST) if (Math.hypot(x - a, y - b) < r + 3) from = (y * W + x + 22) * 3
      const mask = dark ? 1 - 0.42 * skyMask(y) : 1
      const far = ((x / W - 0.5) ** 2 + (y / H - 0.5) ** 2) * 2
      const rim = 1 - (e.edge / 100) * Math.min(1, far * 1.25)
      const c = [0, 1, 2].map((i) => ((raw ? src[from + i] : Math.min(1, src[from + i])) * tint[i] * gain * mask - 0.5) * con + 0.5)
      const lum = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11
      for (let i = 0; i < 3; i++) buf[k + i] = (lum + (c[i] - lum) * sat) * rim
    }
  const img = new ImageData(W, H)
  const bins = new Array(64).fill(0)
  let lost = 0
  const n = e.sharp / 90
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const p = y * W + x
      const at = (dx: number, dy: number, i: number) => buf[(Math.min(H - 1, Math.max(0, y + dy)) * W + Math.min(W - 1, Math.max(0, x + dx))) * 3 + i]
      let lum = 0
      for (let i = 0; i < 3; i++) {
        // Sharpening pushes each pixel away from the average of its neighbours.
        const v = n ? buf[p * 3 + i] + n * (buf[p * 3 + i] * 4 - at(1, 0, i) - at(-1, 0, i) - at(0, 1, i) - at(0, -1, i)) : buf[p * 3 + i]
        img.data[p * 4 + i] = v * 255
        lum += clamp(v) * [0.3, 0.59, 0.11][i]
      }
      img.data[p * 4 + 3] = 255
      if (lum > 0.985) lost++
      bins[Math.min(63, Math.floor(lum * 64))]++
    }
  return { img, bins, lost: lost / (W * H) }
}
const CROPS = { full: ['Whole', W, H], square: ['Square', H, H], wide: ['Wide', W, 144] } as const

export default function Photo({ sel }: SceneProps) {
  const [e, setE] = useState(ZERO)
  const [raw, setRaw] = useState<'raw' | 'jpg'>('raw')
  const [crop, setCrop] = useState<keyof typeof CROPS>('full')
  const [dpi, setDpi] = useState<'72' | '300'>('72')
  const [on, setOn] = useState({ words: true, sky: false, heal: false })
  const [held, setHeld] = useState(false)
  const [info, setInfo] = useState<{ bins: number[]; lost: number }>({ bins: Array(64).fill(0), lost: 0 })
  const cv = useRef<HTMLCanvasElement>(null)
  const put = (p: Partial<Edit>) => setE((o) => ({ ...o, ...p }))
  useWhen(sel, { crop: () => crop === 'full' && setCrop('square') })
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const r = held ? develop(ZERO, raw === 'raw', false, false) : develop(e, raw === 'raw', on.heal, on.sky)
      const g = cv.current!.getContext('2d')!
      g.putImageData(r.img, 0, 0)
      if (on.words && !held) ((g.fillStyle = '#fff'), (g.font = '700 25px "Funnel Display Variable", system-ui'), (g.textAlign = 'center'), g.fillText('Lake Ilva', W / 2, 212))
      setInfo(r)
    })
    return () => cancelAnimationFrame(id)
  }, [e, raw, on, held])
  const top = Math.max(...info.bins.slice(1, 63), 1)
  const [, cw, ch] = CROPS[crop]
  const inch = (n: number) => (n / +dpi).toFixed(1)
  const layers: [string, string, boolean, (() => void) | null][] = [
    ['words', 'Words', on.words, () => setOn((o) => ({ ...o, words: !o.words }))],
    ['sky', 'Darker sky', on.sky, () => setOn((o) => ({ ...o, sky: !o.sky }))],
    ['heal', 'Spot repair', on.heal, () => setOn((o) => ({ ...o, heal: !o.heal }))],
    ['photo', 'The photo', true, null],
  ]
  return (
    <Col g={8} style={{ width: 'min(100%, 604px)' }}>
      <Row wrap g={14} a="stretch">
        <div style={{ position: 'relative', flex: '1 1 320px', maxWidth: 336, aspectRatio: `${W}/${H}`, borderRadius: 8, overflow: 'hidden', alignSelf: 'flex-start' }}>
          <canvas ref={cv} width={W} height={H} role="img" aria-label="A lake with a cabin and a boat" style={{ display: 'block', width: '100%', height: '100%' }} />
          <div data-w="highlights" data-at="r" style={{ position: 'absolute', left: `${(SUN[0] / W) * 100 - 6}%`, top: `${(SUN[1] / H) * 100 - 9}%`, width: '12%', height: '18%' }} />
          <div data-w="heal" data-at="b" style={{ position: 'absolute', left: `${(DUST[0][0] / W) * 100 - 3.4}%`, top: `${(DUST[0][1] / H) * 100 - 5}%`, width: '6.8%', height: '10%' }} />
          {crop !== 'full' && <div data-w="crop" data-at="tl" style={{ position: 'absolute', inset: 0, margin: 'auto', width: `${(cw / W) * 100}%`, height: `${(ch / H) * 100}%`, outline: '2px solid #fff', outlineOffset: -2, boxShadow: '0 0 0 400px rgba(12,13,16,.72)' }} />}
        </div>
        <Row f="1 1 190px" wrap g={9} a="stretch">
          <div data-w="histogram" data-at="tl" style={{ flex: '1 1 130px', padding: '7px 9px 4px', borderRadius: 9, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line2)' }}>
            <svg viewBox="0 0 128 40" preserveAspectRatio="none" role="img" aria-label="How many pixels are dark, middle and bright" style={{ display: 'block', width: '100%', height: 48 }}>
              {info.bins.map((v, i) => <rect key={i} x={i * 2} y={40 - Math.min(40, (v / top) * 38)} width="1.7" height={Math.min(40, (v / top) * 38)} fill={i === 63 && info.lost > 0.004 ? 'var(--bad)' : 'var(--c)'} />)}
            </svg>
            <Row j="space-between" style={{ fontSize: 13, color: 'var(--ink3)' }}><span>dark</span><span>bright</span></Row>
          </div>
          <Col data-w="layerp" data-at="r" g={2} f="1 1 172px">
            {layers.map(([id, t, show, flip]) => (
              <Row key={id} g={9} style={{ height: 30, padding: '0 6px', borderRadius: 8, background: 'var(--s2)', fontSize: 14 }}>
                {flip ? <button type="button" aria-pressed={show} aria-label={`${show ? 'Hide' : 'Show'} ${t}`} onClick={flip} style={{ display: 'grid', placeItems: 'center', width: 28, height: 28 }}>{show ? <Eye size={17} /> : <EyeOff size={17} color="var(--ink3)" />}</button> : <span style={{ width: 28 }} />}
                <span style={{ flex: 1, color: show ? 'var(--ink)' : 'var(--ink3)' }}>{t}</span>
                {id === 'sky' && <span data-w="maskp" data-at="r" style={{ width: 34, height: 23, borderRadius: 4, border: '1.5px solid var(--ink3)', background: 'linear-gradient(#fff 34%, #000 58%)' }} />}
              </Row>
            ))}
          </Col>
        </Row>
      </Row>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1px 20px' }}>
        <Dial t="Exposure" w="exposure" at="tl" v={e.light} set={(light) => put({ light })} min={-2} max={2} step={0.1} unit=" stops" />
        <Dial t="Contrast" w="contrastp" at="tl" v={e.contrast} set={(contrast) => put({ contrast })} min={-60} max={100} step={5} />
        <Dial t="Saturation" w="saturationp" at="tl" v={e.color} set={(color) => put({ color })} min={-100} max={150} step={5} />
        <Dial t="Cold to warm" w="whitebalance" at="tl" v={e.warm} set={(warm) => put({ warm })} min={-60} max={60} step={5} />
        <Dial t="Dark corners" w="vignette" at="tl" v={e.edge} set={(edge) => put({ edge })} min={0} max={100} step={5} />
        <Dial t="Sharpen" w="sharpening" at="tl" v={e.sharp} set={(sharp) => put({ sharp })} min={0} max={100} step={5} />
      </div>
      <Row wrap g="8px 14px" j="space-between">
        <Row data-w={crop === 'full' ? 'crop' : undefined} data-at="t"><Pick v={crop} set={setCrop} of={{ full: 'Whole', square: 'Square', wide: 'Wide' }} /></Row>
        <Row data-w="raw" data-at="t"><Pick v={raw} set={setRaw} of={{ raw: 'Raw', jpg: 'JPG' }} /></Row>
        <Btn data-w="nondestructive" data-at="t" onPointerDown={() => setHeld(true)} onPointerUp={() => setHeld(false)} onPointerLeave={() => setHeld(false)} onPointerCancel={() => setHeld(false)} onKeyDown={(k) => (k.key === ' ' || k.key === 'Enter') && setHeld(true)} onKeyUp={() => setHeld(false)} style={{ touchAction: 'none', userSelect: 'none', fontSize: 14 }}>Hold for the original</Btn>
      </Row>
      <Row data-w="dpi" data-at="b" wrap g="6px 10px" style={{ minHeight: 38 }}>
        <Pick v={dpi} set={setDpi} of={{ '72': '72 DPI', '300': '300 DPI' }} />
        <Tx s={13.5} m><span className="hide-s">{cw} × {ch} pixels, </span>prints {inch(cw)} by {inch(ch)} inches</Tx>
      </Row>
    </Col>
  )
}
