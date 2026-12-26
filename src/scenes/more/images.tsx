import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as PE } from 'react'
import { Dices, Eraser, Expand, Maximize2, PaintBucket } from 'lucide-react'
import { calm } from '../../lib'
import { Btn, Col, Dial, Pick, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

/** The same seed always gives the same list of numbers (mulberry32). */
const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
// sky top, sky bottom, sun, far hill, near hill, sea, tower
const STYLES = [
  ['#51457a', '#f3a56f', '#ffe3ad', '#57507c', '#2f3049', '#8a7fae', '#f6efe4'],
  ['#a9dcd8', '#e2f3ea', '#f2b63c', '#6ba08d', '#3c6c5c', '#7fc0c6', '#fff8ea'],
  ['#f1ece0', '#f1ece0', '#d8492c', '#8b867b', '#2c2a27', '#cbc3b1', '#fffdf7'],
]
const NAMES = ['Dusk photo', 'Paper cut', 'Ink print']
type Opt = { seed: number; style: number; boat: boolean; lora: boolean; clean: boolean; pull: number; sketch: boolean }
const spots = (o: Opt) => {
  const r = random(o.seed)
  const [sun, sunY, tower, h1, h2] = [38 + r() * 84, 18 + r() * 22, 66 + r() * 30, 48 + r() * 12, 60 + r() * 9]
  const gull = tower > 80 ? 40 + r() * 16 : 104 + r() * 14
  return { sun: o.sketch ? 48 : sun, sunY: o.sketch ? 24 : sunY, tower: o.sketch ? 92 : tower, h1, h2, gull: o.sketch ? 52 : gull, gullY: 34 + r() * 8, clouds: [r(), r(), r(), r()].map((q, i) => [i * 44 + q * 26, 12 + r() * 20]) }
}
/** Draws the finished picture. The world is 160 by 100. Prompt pull decides how much of the subject shows. */
function draw(c: CanvasRenderingContext2D, k: number, o: Opt, gull: boolean) {
  const p = STYLES[o.style]
  const s = spots(o)
  c.setTransform(k, 0, 0, k, 0, 0)
  const shape = (fill: string, d: string) => ((c.fillStyle = fill), c.fill(new Path2D(d)))
  const sky = c.createLinearGradient(0, 0, 0, 70)
  sky.addColorStop(0, p[0])
  sky.addColorStop(1, p[1])
  c.fillStyle = sky
  c.fillRect(0, 0, 160, 100)
  shape(p[2], `M${s.sun - 9} ${s.sunY}a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z`)
  if (!o.clean) for (const [x, y] of s.clouds) shape(o.style === 2 ? '#b9b2a2' : '#ffffffb8', `M${x} ${y}h26a5 5 0 0 0 -7 -5a8 8 0 0 0 -13 -1a5 5 0 0 0 -6 6Z`)
  shape(p[3], `M0 ${s.h1 + 8}Q40 ${s.h1 - 8} 80 ${s.h1 + 6}T160 ${s.h1}V100H0Z`)
  shape(p[5], 'M0 66H160V100H0Z')
  const x = s.tower
  if (!o.boat) shape(p[4], `M${x - 62} 100Q${x - 24} ${s.h2} ${x} ${s.h2}T${x + 66} 100Z`)
  c.globalAlpha = o.pull
  if (o.boat) {
    shape(p[4], `M${x - 22} 78H${x + 24}L${x + 16} 89H${x - 15}Z`)
    shape(p[6], `M${x} 30V74H${x - 20}Z`)
    shape(o.lora ? '#c8322b' : p[6], `M${x + 3} 38L${x + 21} 74H${x + 3}Z`)
  } else {
    const y = s.h2 + 2
    shape(p[6], `M${x - 7} ${y}L${x - 4.6} ${y - 34}H${x + 4.6}L${x + 7} ${y}Z`)
    if (o.lora) for (const j of [0.12, 0.42, 0.72]) shape('#c8322b', `M${x - 6.8 + j * 2.4} ${y - j * 34}h${13.6 - j * 4.8}l-.6 -5h${-12.4 + j * 4.8}Z`)
    shape(p[2], `M${x - 3.6} ${y - 41}h7.2v7h-7.2Z`)
    shape(o.lora ? '#c8322b' : p[4], `M${x - 5.4} ${y - 41}L${x} ${y - 47}L${x + 5.4} ${y - 41}ZM${x - 6} ${y - 34.6}h12v1.6h-12Z`)
  }
  c.globalAlpha = 1
  if (!gull) return
  c.strokeStyle = o.style === 2 ? '#2c2a27' : '#fff'
  c.lineWidth = 2
  c.lineCap = 'round'
  c.stroke(new Path2D(`M${s.gull} ${s.gullY}q-6 -8 -12 -3M${s.gull} ${s.gullY}q6 -8 12 -3M${s.gull} ${s.gullY}q-1 -9 4 -13M${s.gull - 1} ${s.gullY}l3 3`))
}
const paper = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: w, height: h })

export default function Images({ sel }: SceneProps) {
  const [o, setO] = useState<Opt>({ seed: 7, style: 0, boat: false, lora: false, clean: false, pull: 1, sketch: false })
  const [steps, setSteps] = useState(24)
  const [guide, setGuide] = useState(7)
  const [now, setNow] = useState<number | null>(null)
  const [mask, setMask] = useState<[number, number][]>([])
  const [fixed, setFixed] = useState<[number, number][]>([])
  const [wide, setWide] = useState(false)
  const [big, setBig] = useState(false)
  const cv = useRef<HTMLCanvasElement>(null)
  const raf = useRef(0)
  const s = spots(o)
  const set = (n: Partial<Opt>) => (setO({ ...o, ...n }), setMask([]), setFixed([]))
  const onGull = () => setMask(Array.from({ length: 7 }, (_, i) => [s.gull - 12 + i * 4, s.gullY - 6] as [number, number]))
  useWhen(sel, { mask: () => mask.length || onGull(), artifact: () => (setFixed([]), setNow(null), setSteps((x) => Math.max(x, 20))) })
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  const make = () => {
    cancelAnimationFrame(raf.current)
    if (calm()) return
    const t0 = performance.now()
    const run = () => {
      const k = Math.floor(((performance.now() - t0) / 1500) * steps)
      setNow(k < steps ? k : null)
      if (k < steps) raf.current = requestAnimationFrame(run)
    }
    run()
  }
  const at = now ?? steps
  useEffect(() => {
    const k = big ? 4 : 0.8
    const [w, h] = [160 * k, 100 * k]
    const done = Math.min(1, at / 20)
    const opt = { ...o, pull: Math.min(1, guide / 5) }
    const layer = (gull: boolean) => {
      // Early steps only know the big shapes, so the picture is drawn small and blown up.
      const q = Math.max(0.1, done ** 1.5) * k
      const small = paper(Math.ceil(160 * q), Math.ceil(100 * q))
      draw(small.getContext('2d')!, q, opt, gull)
      const full = paper(w, h)
      const c = full.getContext('2d')!
      c.drawImage(small, 0, 0, w, h)
      return full
    }
    const all = layer(true).getContext('2d')!
    if (fixed.length) {
      const patch = layer(false).getContext('2d')!
      patch.setTransform(k, 0, 0, k, 0, 0)
      patch.globalCompositeOperation = 'destination-in'
      const hole = new Path2D()
      for (const [x, y] of fixed) (hole.moveTo(x, y), hole.arc(x, y, 11, 0, 7))
      patch.fill(hole)
      all.setTransform(1, 0, 0, 1, 0, 0)
      all.drawImage(patch.canvas, 0, 0)
    }
    if (o.sketch && done < 1) {
      all.setTransform(k, 0, 0, k, 0, 0)
      all.globalAlpha = 1 - done
      all.fillStyle = '#fbfaf5'
      all.fillRect(0, 0, 160, 100)
      all.strokeStyle = '#2348b5'
      all.lineWidth = 2.4
      all.stroke(new Path2D('M39 24a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M30 96Q70 62 92 63T132 94M86 63L89 28H96L99 63M88 27L92 20L97 27M30 72H62'))
    }
    const im = all.getImageData(0, 0, w, h)
    const r = random(o.seed * 31)
    const n = (1 - done) * (o.sketch ? 0.5 : 1)
    const punch = 1 + Math.max(0, guide - 10) * 0.2 - Math.max(0, 5 - guide) * 0.13
    for (let i = 0; i < im.data.length; i += 4) for (let j = 0; j < 3; j++) im.data[i + j] = (128 + (im.data[i + j] - 128) * punch) * (1 - n) + (n && r() * 255) * n
    const out = cv.current!
    ;[out.width, out.height] = [w, h]
    const c = out.getContext('2d')!
    c.putImageData(im, 0, 0)
    if (!wide) (c.clearRect(0, 0, w * 0.19, h), c.clearRect(w * 0.81, 0, w, h))
  }, [o, at, guide, fixed, wide, big])
  const paint = (e: PE) => {
    if (e.type === 'pointermove' && !e.buttons) return
    const b = cv.current!.getBoundingClientRect()
    const q: [number, number] = [((e.clientX - b.left) / b.width) * 160, ((e.clientY - b.top) / b.height) * 100]
    if (wide || (q[0] > 30 && q[0] < 130)) setMask((m) => [...m, q].slice(-160))
  }
  const box = (x: number, y: number, w: number, h: number): CSSProperties => ({ position: 'absolute', left: x / 1.6 + '%', top: y + '%', width: w / 1.6 + '%', height: h + '%', pointerEvents: 'none' })
  const [xs, ys] = [mask.map((m) => m[0]), mask.map((m) => m[1])]
  const small: CSSProperties = { minHeight: 34, padding: '0 11px', fontSize: 14 }
  return (
    <Col g={12} style={{ width: 'min(100%, 600px)' }}>
      <Row g={8}>
        <label className="fieldbox" data-w="texttoimage" data-at="tl" style={{ flex: 1, minWidth: 0 }}>
          <select aria-label="What to draw" value={+o.boat} onChange={(e) => set({ boat: e.target.value === '1' })} style={{ width: '100%', minWidth: 0, border: 0, outline: 0, background: 'var(--s1)', textOverflow: 'ellipsis' }}>
            <option value={0}>A lighthouse on a hill by the sea</option>
            <option value={1}>A sailing boat on a calm sea</option>
          </select>
        </label>
        <Btn v="main" onClick={make}>Generate</Btn>
      </Row>
      <Row wrap g={16} a="stretch">
        <div data-w="diffusion" data-at="tl" onPointerDown={paint} onPointerMove={paint} style={{ position: 'relative', flex: '1 1 330px', aspectRatio: '160 / 100', borderRadius: 10, overflow: 'hidden', cursor: 'crosshair', touchAction: 'pan-y', background: 'repeating-conic-gradient(var(--s3) 0 25%, var(--s2) 0 50%) 0 0 / 20px 20px' }}>
          <canvas ref={cv} role="img" aria-label="The picture so far" style={{ display: 'block', width: '100%', height: '100%', imageRendering: big ? 'auto' : 'pixelated' }} />
          <svg viewBox="0 0 160 100" aria-hidden style={{ position: 'absolute', inset: 0, opacity: 0.62, pointerEvents: 'none' }}>
            {mask.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={11} fill="var(--c)" />)}
          </svg>
          {!fixed.length && at >= 12 && <i data-w="artifact" data-at="r" style={box(s.gull - 13, s.gullY - 15, 26, 20)} />}
          {mask.length > 0 && <i data-w="mask" data-at="b" style={box(Math.min(...xs) - 11, Math.min(...ys) - 11, Math.max(...xs) - Math.min(...xs) + 22, Math.max(...ys) - Math.min(...ys) + 22)} />}
        </div>
        <Col f="1 1 190px" g={8} j="space-between">
          <Dial t="Steps" w="samplingsteps" at="tr" v={at} set={(v) => (cancelAnimationFrame(raf.current), setNow(null), setSteps(v))} min={0} max={30} />
          <Dial t="Guidance" w="guidance" at="tr" v={guide} set={setGuide} min={1} max={15} />
          <Row data-w="seed" data-at="tr" j="space-between">
            <Tx>Seed <b style={{ fontFamily: 'var(--mono)' }}>{o.seed}</b></Tx>
            <Btn onClick={() => set({ seed: (o.seed * 37 + 11) % 997 })} style={small}><Dices size={16} /> New seed</Btn>
          </Row>
          <Row data-w="imagetoimage" data-at="tr" j="space-between" g={6}>
            <Tx>Start from</Tx>
            <Pick v={o.sketch ? 'sketch' : 'noise'} set={(v) => set({ sketch: v === 'sketch' })} of={{ noise: 'Noise', sketch: 'Sketch' }} />
          </Row>
        </Col>
      </Row>
      <Row wrap g={7}>
        <Btn onClick={() => (mask.length ? setMask([]) : onGull())} style={{ ...small, width: 142 }}><Eraser size={16} /> {mask.length ? 'Clear the mask' : 'Mask the gull'}</Btn>
        <Btn data-w="inpainting" data-at="b" disabled={!mask.length} onClick={() => (setFixed([...fixed, ...mask]), setMask([]))} style={small}><PaintBucket size={16} /> Fill it in</Btn>
        <Btn data-w="outpainting" data-at="b" aria-pressed={wide} onClick={() => setWide(!wide)} style={{ ...small, width: 138 }}><Expand size={16} /> {wide ? 'Crop the sides' : 'Add the sides'}</Btn>
        <Btn data-w="upscaling" data-at="b" aria-pressed={big} onClick={() => setBig(!big)} style={{ ...small, width: 118 }}><Maximize2 size={16} /> {big ? 'Small again' : 'Upscale'}</Btn>
      </Row>
      <Row wrap g="8px 18px">
        <Row data-w="stylereference" data-at="b" g={6}>
          <Tx>Copy the look</Tx>
          {STYLES.map((p, i) => (
            <button key={i} type="button" aria-label={NAMES[i]} title={NAMES[i]} aria-pressed={o.style === i} onClick={() => set({ style: i })} style={{ width: 40, height: 32, borderRadius: 7, overflow: 'hidden', boxShadow: o.style === i ? '0 0 0 2px var(--stage), 0 0 0 4px var(--c)' : '0 0 0 1px var(--line2)' }}>
              <svg viewBox="0 0 40 32" aria-hidden><path fill={p[1]} d="M0 0H40V32H0Z" /><circle cx={28} cy={10} r={5} fill={p[2]} /><path fill={p[3]} d="M0 22Q12 12 24 20T40 18V32H0Z" /><path fill={p[4]} d="M0 28Q16 20 40 28V32H0Z" /></svg>
            </button>
          ))}
        </Row>
        <Tick on={o.lora} set={(v) => set({ lora: v })} data-w="lora" data-at="b">Red stripes add-on</Tick>
        <Tick on={o.clean} set={(v) => set({ clean: v })} data-w="negativeprompt" data-at="b">Leave out: clouds</Tick>
      </Row>
    </Col>
  )
}
