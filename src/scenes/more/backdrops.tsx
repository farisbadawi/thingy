import { useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Col, Pick, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'

type Base = 'linear' | 'radial' | 'conic' | 'mesh'
const [A, B, C] = ['#ffcf9e', '#ec5a8d', '#7a2f86']
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .9 .9 0 0 -.72"/></filter><rect width="160" height="160" filter="url(#n)"/></svg>')}")`
const paint = (base: Base, turn: number, stop: number) => {
  const a = (turn * Math.PI) / 180
  const near = (off: number, r: number) => `${50 + Math.sin(a + off) * r}% ${50 - Math.cos(a + off) * r}%`
  if (base === 'linear') return `linear-gradient(${turn}deg, ${A}, ${B} ${stop}%, ${C})`
  if (base === 'radial') return `radial-gradient(circle at ${near(0, 38)}, ${A}, ${B} ${stop}%, ${C})`
  if (base === 'conic') return `conic-gradient(from ${turn}deg, ${A}, ${B} ${stop}%, ${C} 88%, ${A})`
  return `radial-gradient(circle at ${near(0, 46)}, ${A}, transparent ${stop}%), radial-gradient(circle at ${near(2.1, 48)}, #ff8d6b, transparent ${stop}%), radial-gradient(circle at ${near(4.2, 48)}, ${C}, transparent ${stop + 12}%), ${B}`
}
const Soup = () => (
  <svg viewBox="0 0 160 160" preserveAspectRatio="xMidYMid slice" style={{ display: 'block', width: '100%', height: '100%' }} aria-hidden>
    <rect width="160" height="160" fill="#c9b8a4" />
    <path d="M0 26 L160 6 M0 74 L160 54 M0 122 L160 102 M0 170 L160 150" stroke="#b3a08a" strokeWidth={2.5} />
    <ellipse cx="90" cy="92" rx="58" ry="57" fill="#5f5346" opacity={0.45} />
    <circle cx="86" cy="82" r="57" fill="#f4f1ea" />
    <circle cx="86" cy="82" r="45" fill="#dcd6ca" />
    <circle cx="86" cy="83" r="42" fill="#e27a2b" />
    <path d="M58 70 q28 -26 56 2 q-26 -10 -56 -2Z" fill="#f3a357" />
    <path d="M86 84 q7 -7 11 2 q1 12 -12 12 q-17 -2 -15 -19 q4 -18 24 -16 q21 4 18 27" fill="none" stroke="#fff3df" strokeWidth={4.5} strokeLinecap="round" />
    <path d="M58 104 q9 -11 17 1 q-9 9 -17 -1Z M70 110 q12 -4 13 8 q-11 3 -13 -8Z M108 60 q-2 10 8 11 q2 -9 -8 -11Z" fill="#3f7a3a" />
    <path d="M20 148 L52 112" stroke="#8b8f96" strokeWidth={6} strokeLinecap="round" />
  </svg>
)
/** Top sheet first, as in any drawing app. */
const SHEETS = [['noise', 'Grain'], ['vignette', 'Dark corners'], ['overlay', 'Dark sheet'], ['photo', 'Photo'], ['pattern', 'Dots'], ['base', 'Color']] as const
type Sheet = (typeof SHEETS)[number][0]
const CSS = `
.bd .pick button { padding: 0 8px; font-size: 14px; flex: 1; }
.bd-l { position: absolute; inset: 0; transition: opacity 260ms; }
.bd-s { position: absolute; left: 21px; width: 158px; height: 118px; padding: 0; transform: rotateX(57deg) rotateZ(-41deg); border-radius: 5px; overflow: hidden; box-shadow: 0 0 0 1.5px var(--line2); transition: box-shadow 200ms; }
.bd-s:hover { box-shadow: 0 0 0 3px var(--c); }
.bd-bar { position: relative; flex: 1; height: 28px; display: grid; align-items: center; }
.bd-bar::before { content: ''; position: absolute; inset: 8px 0; border-radius: 6px; background: var(--g); }
.bd-bar input { position: relative; }
.bd-bar input::-webkit-slider-runnable-track { background: none; }
.bd-bar input::-moz-range-track { background: none; }
.bd-bar input::-webkit-slider-thumb { background: ${B}; box-shadow: 0 0 0 3px #fff, 0 1px 5px rgba(0,0,0,.5); }
.bd-row { display: flex; align-items: center; gap: 7px; min-height: 30px; padding: 0 8px; border-radius: 8px; font-size: 14px; font-weight: 550; white-space: nowrap; transition: background 160ms, color 160ms; }
.bd-row:hover { background: var(--s2); }`
const name = (id: string, e: MouseEvent<HTMLElement>) => {
  const b = e.currentTarget
  b.dataset.w = id
  queueMicrotask(() => delete b.dataset.w)
}

export default function Backdrops({ sel }: SceneProps) {
  const [base, setBase] = useState<Base>('linear')
  const [turn, setTurn] = useState(120)
  const [stop, setStop] = useState(52)
  const [off, setOff] = useState<Record<string, boolean>>({})
  const [soft, setSoft] = useState(true)
  const [mix, setMix] = useState(true)
  const [cut, setCut] = useState(true)
  const show = (k: string) => () => setOff((o) => ({ ...o, [k]: false }))
  const flip = (k: string) => setOff((o) => ({ ...o, [k]: !o[k] }))
  useWhen(sel, { linear: () => setBase('linear'), radial: () => setBase('radial'), conic: () => setBase('conic'), mesh: () => setBase('mesh'), blend: show('photo') })
  const look: Record<Sheet, CSSProperties> = {
    base: { background: paint(base, turn, stop) },
    pattern: { background: 'radial-gradient(circle, rgba(255,255,255,.5) 1.4px, transparent 1.8px) 0 0 / 14px 14px' },
    photo: { left: '30%', maskImage: soft ? 'linear-gradient(90deg, transparent 4%, #000 62%)' : undefined },
    overlay: { background: 'linear-gradient(0deg, rgba(26,4,30,.7), rgba(26,4,30,0) 72%)' },
    vignette: { background: 'radial-gradient(ellipse at center, transparent 56%, rgba(16,2,20,.5))' },
    noise: { background: GRAIN, opacity: 0.4 },
  }
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    if (e.type === 'pointerdown') e.currentTarget.setPointerCapture(e.pointerId)
    else if (!e.buttons) return
    const r = e.currentTarget.getBoundingClientRect()
    const a = (Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY) * 180) / Math.PI
    setTurn((Math.round(a / 5) * 5 + 360) % 360)
  }
  const keys = (e: KeyboardEvent) => {
    const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key]
    if (d) (e.preventDefault(), setTurn((turn + d + 360) % 360))
  }
  return (
    <Row className="bd" wrap g={18} a="flex-start" j="center" style={{ width: 'min(100%, 600px)' }}>
      <style>{CSS}</style>
      <Col g={9} style={{ flex: '1 1 236px' }}>
        <Tx b s={15}>What people see</Tx>
        <div style={{ position: 'relative', height: 186 }}>
          <div data-w={base} data-at="tl" style={{ position: 'absolute', inset: 0, isolation: 'isolate', overflow: 'hidden', borderRadius: 10, clipPath: cut ? 'polygon(0 0, 100% 0, 100% 84%, 0 100%)' : 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', transition: 'clip-path 300ms var(--out)' }}>
            {[...SHEETS].reverse().map(([k]) => (
              <div key={k} className="bd-l" data-w={k === 'photo' ? 'blend' : undefined} data-at="tr" style={{ ...look[k], opacity: off[k] ? 0 : (look[k].opacity ?? 1), mixBlendMode: k === 'photo' && mix ? 'luminosity' : undefined, pointerEvents: k === 'photo' && !off.photo ? undefined : 'none' }}>
                {k === 'photo' && <Soup />}
              </div>
            ))}
            <div style={{ position: 'absolute', left: 15, bottom: 34, color: '#fff', pointerEvents: 'none' }}>
              <div style={{ font: '700 26px/1.1 var(--display)', letterSpacing: '-.02em' }}>Soup night</div>
              <div style={{ fontSize: 14 }}>Thursday at 7. Bring a bowl.</div>
            </div>
          </div>
          <div data-w="clip" data-at="b" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 26 }} />
        </div>
        <Pick v={base} set={setBase} of={{ linear: 'Linear', radial: 'Radial', conic: 'Conic', mesh: 'Mesh' }} style={{ width: '100%' }} />
        <Row g={14}>
          <label className="bd-bar" data-w="stop" data-at="b" style={{ '--g': `linear-gradient(90deg, ${A}, ${B} ${stop}%, ${C})` } as CSSProperties}>
            <input type="range" aria-label="Middle color" min={15} max={85} value={stop} onChange={(e) => setStop(+e.target.value)} />
          </label>
          <div data-w="angle" data-at="r" role="slider" tabIndex={0} aria-label="Angle" aria-valuemin={0} aria-valuemax={355} aria-valuenow={turn} onPointerDown={drag} onPointerMove={drag} onKeyDown={keys} style={{ position: 'relative', flex: 'none', width: 54, height: 54, borderRadius: '50%', background: 'var(--s1)', boxShadow: 'inset 0 0 0 1.5px var(--line2)', cursor: 'grab', touchAction: 'none', display: 'grid', placeItems: 'center' }}>
            <i style={{ position: 'absolute', inset: 0, transform: `rotate(${turn}deg)` }}>
              <i style={{ position: 'absolute', left: 'calc(50% - 5.5px)', top: 2, width: 11, height: 11, borderRadius: '50%', background: 'var(--c)' }} />
            </i>
            <Tx s={13} b style={{ fontVariantNumeric: 'tabular-nums' }}>{turn}°</Tx>
          </div>
        </Row>
        <Row g={6}>
          {([['Soft edge', soft, setSoft, 'mask'], ['Tint', mix, setMix, 'blend'], ['Slant', cut, setCut, 'clip']] as const).map(([t, v, set, w]) => (
            <button key={t} type="button" className="chip" aria-pressed={v} onClick={(e) => (name(w, e), set(!v), w !== 'clip' && show('photo')())} style={{ padding: '0 11px' }}>
              {t}
            </button>
          ))}
        </Row>
      </Col>
      <Col g={9} style={{ flex: '0 1 306px' }}>
        <Tx b s={15}>The sheets it is made of</Tx>
        <div style={{ position: 'relative', height: 322 }}>
          {[...SHEETS].reverse().map(([k], n) => (
            <button key={k} type="button" className="bd-s" aria-label={`Sheet: ${k}`} aria-pressed={!off[k]} data-w={k === 'base' ? base : k === 'photo' ? 'mask' : k} data-at="l" onClick={() => flip(k)} style={{ top: 208 - n * 43, zIndex: n }}>
              <span className="bd-l" style={{ ...look[k], opacity: off[k] ? 0 : 1 }}>{k === 'photo' && <Soup />}</span>
              {k !== 'base' && <span className="bd-l" style={{ zIndex: -1, background: 'color-mix(in oklab, var(--s3) 62%, transparent)', opacity: off[k] ? 0.4 : 1 }} />}
            </button>
          ))}
          {SHEETS.map(([k, t], i) => (
            <button key={k} type="button" className="bd-row" aria-pressed={!off[k]} onClick={(e) => (name(k === 'base' ? base : k === 'photo' ? 'mask' : k, e), flip(k))} style={{ position: 'absolute', left: 194, top: 24 + i * 43, color: off[k] ? 'var(--ink3)' : 'var(--ink)' }}>
              {off[k] ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />} {t}
            </button>
          ))}
        </div>
      </Col>
    </Row>
  )
}
