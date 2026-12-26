import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, RefreshCw, X } from 'lucide-react'
import { Btn, Col, Pick, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'
import { calm } from '../../lib'

const LONG = 20
const LINES = ['Wet your hands first.', 'Press the clay to the middle.', 'Now pull it up, slowly.', 'Stop before it falls over.']
const POTS = [['Salt bowl, fired in May', '#7f9bb0', 'M22 40 H98 C96 66 82 80 60 80 C38 80 24 66 22 40Z'], ['Tall jug, still wet', '#b9805d', 'M46 18 H74 C71 34 88 44 86 62 C84 77 74 82 60 82 C46 82 36 77 34 62 C32 44 49 34 46 18Z'], ['Tea cup, second try', '#8b9a6b', 'M36 38 H84 C84 62 78 80 60 80 C42 80 36 62 36 38Z M84 46 C98 44 98 66 81 65'], ['Bud vase, for one flower', '#a7748a', 'M54 14 H66 C66 32 82 44 82 60 C82 76 72 82 60 82 C48 82 38 76 38 60 C38 44 54 32 54 14Z']] as const
const FRAMES = { '16:9': 16 / 9, '1:1': 1, '4:5': 0.8 } as const
const Pot = ({ k, s }: { k: number; s?: CSSProperties }) => (
  <svg viewBox="0 0 120 100" preserveAspectRatio="xMidYMid slice" aria-hidden style={{ display: 'block', width: '100%', height: '100%', ...s }}>
    <rect width="120" height="100" fill="color-mix(in oklab, var(--c) 14%, var(--s1))" />
    <rect y="74" width="120" height="26" fill="color-mix(in oklab, var(--c) 30%, var(--s1))" />
    <path d={POTS[k][2]} fill={POTS[k][1]} stroke={k === 2 ? POTS[k][1] : 'none'} strokeWidth="5" />
  </svg>
)
const CSS = `.me{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 196px;gap:12px 14px}
.me-v{border-radius:13px;overflow:hidden;background:#17191d;color:#f3f4f6}
.me-g{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.me-g button{position:relative;height:96px;border-radius:11px;overflow:hidden}
.me-c{grid-column:1/-1;display:grid;grid-template-columns:186px minmax(0,1fr) 130px;gap:16px;align-items:center;padding:12px 14px;border-radius:13px;background:var(--s1);box-shadow:0 0 0 1px var(--line),var(--lift)}
.me-b{display:grid;place-items:center;height:32px;min-width:32px;border-radius:8px;font-size:13.5px;font-weight:650;color:#f3f4f6}
.me-b:hover{background:rgba(255,255,255,.14)}
@container stage (max-width:520px){.me{grid-template-columns:minmax(0,1fr)}.me-g{grid-template-columns:repeat(4,1fr)}.me-g button{height:66px}.me-c{grid-template-columns:minmax(0,1fr) 112px;gap:12px}.me-c>:nth-child(2){grid-row:2;grid-column:1/-1;flex-direction:row!important;flex-wrap:wrap;gap:8px!important}}`

export default function Media({ sel }: SceneProps) {
  const [t, setT] = useState(0)
  const [on, setOn] = useState(false)
  const [fresh, setFresh] = useState(true)
  const [cc, setCc] = useState(true)
  const [rate, setRate] = useState(1)
  const [got, setGot] = useState(6)
  const [ready, setReady] = useState(4)
  const [big, setBig] = useState<number | null>(null)
  const [shape, setShape] = useState<keyof typeof FRAMES>('1:1')
  const [spot, setSpot] = useState({ x: 34, y: 52 })
  const [screen, setScreen] = useState<'Phone' | 'Laptop'>('Phone')
  const load = useRef(0)
  useEffect(() => () => clearInterval(load.current), [])
  useEffect(() => {
    if (!on) return
    let was = performance.now()
    let raf = requestAnimationFrame(function step(now) {
      const d = ((now - was) / 1000) * rate
      was = now
      setT((v) => Math.min(LONG, v + d))
      setGot((g) => Math.min(LONG, g + d * 1.7))
      raf = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(raf)
  }, [on, rate])
  useEffect(() => void (t >= LONG && setOn(false)), [t])
  const play = () => (t >= LONG && setT(0), setFresh(false), setOn(!on))
  const seek = (v: number) => (setFresh(false), setT(v), setGot((g) => Math.max(g, Math.min(LONG, v + 3))))
  const again = () => {
    clearInterval(load.current)
    setReady(0)
    load.current = window.setInterval(() => setReady((r) => (r >= 3 && clearInterval(load.current), r + 1)), calm() ? 50 : 520)
  }
  const shut = () => setBig(null)
  const open = () => setBig((b) => b ?? 0)
  useWhen(sel, { poster: () => (shut(), setOn(false), setT(0), setFresh(true)), captrack: () => (shut(), setFresh(false), setCc(true)), blurup: () => (shut(), clearInterval(load.current), setReady(2)), lightbox: open, figcap: open, gallery: shut, controls: shut, scrubber: shut, buffer: shut, speed: shut, crop: shut, focalpt: shut, ratio: shut, srcset: shut }, true)
  // The clay grows from a lump into a bowl as the time passes.
  const p = Math.min(1, t / 17)
  const [w, h] = [34 + 30 * p, 18 + 52 * p]
  const pot = `M${160 - w} ${146 - h} C${160 - w - 6 * p} ${146 - h * 0.4} ${160 - 34 + 6 * p} 146 ${160 - 24} 146 H${160 + 24} C${160 + 34 - 6 * p} 146 ${160 + w + 6 * p} ${146 - h * 0.4} ${160 + w} ${146 - h}Z`
  // The photo is 3 by 2. Work out the largest cut of the chosen shape, centered on the dot, that stays inside.
  const r = FRAMES[shape]
  const [cw, ch] = r > 1.5 ? [100, (1.5 / r) * 100] : [(r / 1.5) * 100, 100]
  const [cx, cy] = [Math.max(0, Math.min(100 - cw, spot.x - cw / 2)), Math.max(0, Math.min(100 - ch, spot.y - ch / 2))]
  const aim = (e: React.PointerEvent<HTMLDivElement>) => { const R = e.currentTarget.getBoundingClientRect(); setSpot({ x: Math.max(4, Math.min(96, ((e.clientX - R.left) / R.width) * 100)), y: Math.max(6, Math.min(94, ((e.clientY - R.top) / R.height) * 100)) }) }
  const photo = (
    <svg viewBox="0 0 180 120" preserveAspectRatio="none" aria-hidden style={{ display: 'block', width: '100%', height: '100%' }}>
      <rect width="180" height="120" fill="color-mix(in oklab, var(--c) 16%, #fff)" /><rect y="84" width="180" height="36" fill="color-mix(in oklab, var(--c) 34%, #fff)" />
      <rect x="112" y="18" width="50" height="40" fill="#fff" opacity=".8" /><path d="M137 18 V58 M112 38 H162" stroke="color-mix(in oklab, var(--c) 30%, #fff)" strokeWidth="3" />
      <g transform="translate(18 24) scale(.72)"><path d={POTS[1][2]} fill={POTS[1][1]} /><path d="M84 40 C104 40 102 66 84 64" fill="none" stroke={POTS[1][1]} strokeWidth="6" /></g>
    </svg>
  )
  const thumb = { position: 'absolute', inset: 0 } as const
  return (
    <div className="me" style={{ width: 'min(100%, 590px)' }}>
      <style>{CSS}</style>
      <div className="me-v">
        <div style={{ position: 'relative', aspectRatio: '380 / 196' }}>
          <svg viewBox="0 0 320 165" preserveAspectRatio="xMidYMid slice" aria-hidden style={{ display: 'block', width: '100%', height: '100%' }}>
            <rect width="320" height="165" fill="#2b3038" /><rect y="118" width="320" height="50" fill="#22262d" />
            <ellipse cx="160" cy="148" rx="84" ry="11" fill="#59616e" /><path d={`M${160 - 70 * Math.cos(t * 5)} 148 L${160 + 70 * Math.cos(t * 5)} 148`} stroke="#7b8494" strokeWidth="2.5" />
            <path d={pot} fill="#b9805d" /><ellipse cx="160" cy={146 - h} rx={w} ry={3 + 5 * p} fill="#8f5f42" />
          </svg>
          {fresh && (
            <button type="button" data-w="poster" data-at="tl" aria-label="Play the video" onClick={play} style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
              <Pot k={0} />
              <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}><span style={{ display: 'grid', placeItems: 'center', width: 62, height: 62, borderRadius: 99, background: '#17191d', color: '#fff' }}><Play size={26} fill="currentColor" style={{ marginLeft: 3 }} /></span></span>
              <b style={{ position: 'absolute', left: 14, bottom: 11, fontSize: 17, color: 'var(--ink)' }}>A bowl in 20 seconds</b>
            </button>
          )}
          {cc && !fresh && <span data-w="captrack" data-at="l" style={{ position: 'absolute', left: '50%', bottom: 10, translate: '-50% 0', padding: '4px 10px', borderRadius: 6, background: 'rgba(0,0,0,.76)', fontSize: 14.5, whiteSpace: 'nowrap' }}>{LINES[Math.min(3, Math.floor(t / 5))]}</span>}
        </div>
        <Row g={4} p="0 8px" data-w="controls" data-at="bl" style={{ height: 46 }}>
          <button type="button" className="me-b" aria-label={on ? 'Pause' : 'Play'} onClick={play}>{on ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}</button>
          <div style={{ position: 'relative', flex: 1, minWidth: 0, height: 28, margin: '0 4px' }}>
            <i style={{ position: 'absolute', inset: '11px 0', borderRadius: 9, background: 'rgba(255,255,255,.18)' }} />
            <i data-w="buffer" data-at="t" style={{ position: 'absolute', left: 0, top: 11, height: 6, width: `${(got / LONG) * 100}%`, borderRadius: 9, background: 'rgba(255,255,255,.36)' }} />
            <i style={{ position: 'absolute', left: 0, top: 11, height: 6, width: `${(t / LONG) * 100}%`, borderRadius: 9, background: '#6ea0ff' }} />
            <input type="range" data-w="scrubber" data-at="b" aria-label="Move to a time" min={0} max={LONG} step={0.1} value={t} onChange={(e) => seek(+e.target.value)} style={{ position: 'absolute', inset: 0, '--c': 'transparent', '--s3': 'transparent' } as CSSProperties} />
          </div>
          <Tx s={13} style={{ width: 34, fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>0:{String(Math.floor(t)).padStart(2, '0')}</Tx>
          <button type="button" className="me-b" aria-pressed={cc} aria-label="Captions" onClick={() => setCc(!cc)} style={{ opacity: cc ? 1 : 0.5 }}>CC</button>
          <button type="button" className="me-b" data-w="speed" data-at="t" aria-label="Speed" onClick={() => setRate(rate === 1 ? 1.5 : rate === 1.5 ? 2 : 1)} style={{ width: 42 }}>{rate}x</button>
        </Row>
      </div>
      <Col g={8} j="space-between">
        <div className="me-g" data-w="gallery" data-at="tr">
          {POTS.map((x, k) => (
            <button key={k} type="button" aria-label={'Open ' + x[0]} onClick={() => setBig(k)}>
              <div style={thumb}><Pot k={k} /></div>
              {/* The blurry copy lies on top until the sharp one is there. */}
              <div data-w={k === ready ? 'blurup' : undefined} data-at="c" style={{ ...thumb, opacity: k < ready ? 0 : 1, visibility: k < ready ? 'hidden' : 'visible', transition: 'opacity 320ms, visibility 320ms', overflow: 'hidden' }}><Pot k={k} s={{ filter: 'blur(9px)', transform: 'scale(1.25)' }} /></div>
            </button>
          ))}
        </div>
        <Btn onClick={again} style={{ minHeight: 36, fontSize: 14 }}><RefreshCw size={15} /> Load the photos again</Btn>
      </Col>
      <div className="me-c">
        <div onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), aim(e))} onPointerMove={(e) => e.buttons && aim(e)} style={{ position: 'relative', aspectRatio: '3 / 2', borderRadius: 9, overflow: 'hidden', cursor: 'crosshair', touchAction: 'none' }}>
          {photo}
          <i data-w="crop" data-at="tr" style={{ position: 'absolute', left: cx + '%', top: cy + '%', width: cw + '%', height: ch + '%', boxShadow: '0 0 0 400px rgba(12,14,18,.6), inset 0 0 0 2px #fff', borderRadius: 3 }} />
          <i data-w="focalpt" data-at="l" style={{ position: 'absolute', left: spot.x + '%', top: spot.y + '%', width: 20, height: 20, margin: '-10px 0 0 -10px', borderRadius: 99, background: 'var(--c)', border: '3px solid #fff', boxShadow: '0 1px 5px rgba(0,0,0,.5)', cursor: 'grab' }} />
        </div>
        <Col g={9} a="flex-start">
          <Pick data-w="ratio" data-at="t" v={shape} set={setShape} of={['16:9', '1:1', '4:5'] as const} />
          <Col g={5} data-w="srcset" data-at="r" a="flex-start">
            <Pick v={screen} set={setScreen} of={['Phone', 'Laptop'] as const} />
            <Tx s={13.5} role="status" style={{ color: 'var(--ink2)' }}>loads <b style={{ fontFamily: 'var(--mono)', fontWeight: 600, fontSize: 13 }}>jug-{screen === 'Phone' ? '400' : '1600'}.webp</b></Tx>
          </Col>
        </Col>
        <div style={{ display: 'grid', placeItems: 'center', height: 120 }}>
          <div style={{ position: 'relative', width: r >= 1 ? 112 : 112 * r, aspectRatio: String(r), borderRadius: 9, overflow: 'hidden' }}><div style={{ position: 'absolute', width: 1e4 / cw + '%', height: 1e4 / ch + '%', left: (-cx / cw) * 100 + '%', top: (-cy / ch) * 100 + '%' }}>{photo}</div></div>
        </div>
      </div>
      {big !== null && (
        <div data-w="lightbox" data-at="tl" role="dialog" aria-label="Photo" onClick={(e) => e.target === e.currentTarget && shut()} style={{ position: 'absolute', inset: 0, zIndex: 4, display: 'grid', gridTemplateColumns: '48px minmax(0,1fr) 48px', alignItems: 'center', justifyItems: 'center', borderRadius: 13, background: 'rgba(10,12,16,.93)', color: '#f3f4f6', animation: 'fade 180ms' }}>
          <button type="button" className="me-b" aria-label="Photo before" onClick={() => setBig((big + 3) % 4)}><ChevronLeft size={24} /></button>
          <figure key={big} className="fadein" style={{ margin: 0, width: 'min(100%, 380px)', display: 'grid', gap: 10, justifyItems: 'center' }}><div style={{ width: '100%', aspectRatio: '6 / 5', borderRadius: 10, overflow: 'hidden' }}><Pot k={big} /></div><figcaption data-w="figcap" data-at="r" style={{ fontSize: 15 }}>{POTS[big][0]}</figcaption></figure>
          <button type="button" className="me-b" aria-label="Next photo" onClick={() => setBig((big + 1) % 4)}><ChevronRight size={24} /></button>
          <button type="button" className="me-b" aria-label="Close" onClick={shut} style={{ position: 'absolute', right: 10, top: 10 }}><X size={20} /></button>
        </div>
      )}
    </div>
  )
}
