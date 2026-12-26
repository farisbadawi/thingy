import { useEffect, useRef, useState } from 'react'
import { Layers, Play } from 'lucide-react'
import { calm } from '../../lib'
import { Btn, Col, Dial, Pick, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

/** The shape, 10 units to a millimetre, so every stripe you see is one real layer. The plate is at 200. */
const SHAPE = 'M60 200V60H105V90H145V60H230V104H180V200H150V104H90V200Z'
const TOP = 140
type Step = 'shape' | 'sliced' | 'printing' | 'done'

export default function Printing({ sel }: SceneProps) {
  const [step, setStep] = useState<Step>('shape')
  const [h, setH] = useState(0)
  const [thick, setThick] = useState(0.2)
  const [fill, setFill] = useState(20)
  const [sup, setSup] = useState(false)
  const [rim, setRim] = useState(false)
  const [heat, setHeat] = useState(220)
  const [gap, setGap] = useState<'0' | '0.2' | '0.5'>('0.2')
  const [peg, setPeg] = useState(false)
  const raf = useRef(0)
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  const layers = Math.round(TOP / 10 / thick)
  const reset = (f?: () => void) => (cancelAnimationFrame(raf.current), setPeg(false), setH(0), setStep((s) => (s === 'shape' ? s : 'sliced')), f?.())
  const print = () => {
    setPeg(false)
    if (calm()) return (setH(TOP), setStep('done'))
    setStep('printing')
    const t0 = performance.now()
    const tick = () => {
      const x = Math.min(1, (performance.now() - t0) / 6500)
      setH(Math.max(1, Math.round(x * layers)) * thick * 10)
      if (x < 1) raf.current = requestAnimationFrame(tick)
      else (setH(TOP), setStep('done'))
    }
    raf.current = requestAnimationFrame(tick)
  }
  const all = (ok = h > 0) => ok || (cancelAnimationFrame(raf.current), setH(TOP), setStep('done'))
  useWhen(sel, { infill: () => all(), wall: () => all(), adhesion: () => all(), tolerance: () => all(step === 'done'), support: () => (all(), setSup(true)), brim: () => (all(), setRim(true)), warping: () => (all(step === 'done'), setRim(false)), stringing: () => (all(), heat > 210 || setHeat(220)), stl: () => step === 'shape' || reset(() => setStep('shape')) })
  const live = step === 'printing'
  const n = Math.min(layers, Math.round(h / 10 / thick))
  // The head sweeps over whatever part exists at this height.
  const wave = Math.abs(((h * 1.9) % 2) - 1)
  const nx = live ? (h < 96 ? (h * 0.4) % 2 < 1 ? 62 + wave * 26 : 152 + wave * 26 : 62 + wave * 166) : 274
  const ny = live ? 200 - h : 70
  const solid = 0.3 + 0.7 * (fill / 100)
  const mm3 = 2860 * solid + (sup ? 170 : 0) + (rim ? 60 : 0)
  const mins = Math.max(1, Math.round(mm3 / (0.4 * thick * 50) / 60 + layers / 40))
  const strings = heat > 210
  const px = thick * 10
  const cell = 34 - fill * 0.3
  const fit = { '0': 'Too tight. It will not go in.', '0.2': 'Slides in and stays.', '0.5': 'Falls in and wobbles.' }[gap]
  const slot = +gap * 10
  const say = step === 'shape' ? 'Only a shape so far. No layers, no plan.' : step === 'sliced' ? `Cut into ${layers} layers. Ready to print.` : live ? `Layer ${n} of ${layers}` : peg ? fit : [!sup && 'The arm sags, nothing held it up.', !rim && 'A corner came loose.', strings && 'Hairs everywhere, too hot.'].filter(Boolean)[0] || 'A clean print. Well done.'
  const code = step === 'shape' ? 'no moves yet' : step === 'done' ? 'M104 S0  (heat off)' : `G1 X${(nx / 10).toFixed(1)} Z${(Math.max(1, n) * thick).toFixed(2)} E${(0.02 + thick / 10).toFixed(3)}`
  return (
    <Row wrap g="12px 24px" a="stretch" style={{ width: 'min(100%, 610px)' }}>
      <Col f="1.35 1 320px" g={10}>
        <svg viewBox="0 0 320 236" style={{ width: '100%', borderRadius: 14, background: 'var(--s2)' }} role="img" aria-label={say}>
          <defs>
            <clipPath id="grown"><rect x="0" y={200 - h} width="320" height={h + 8} /></clipPath>
            <clipPath id="body"><path d={SHAPE} /></clipPath>
            <pattern id="stripes" width="8" height={px} patternUnits="userSpaceOnUse" y="200"><rect width="8" height={Math.max(0.5, px * 0.28)} fill="#000" opacity=".22" /></pattern>
            <pattern id="fill" width={cell} height={cell} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d={`M0 0H${cell}M0 0V${cell}`} stroke="var(--c)" strokeWidth="5" /></pattern>
          </defs>
          <g data-w="filament" data-at="bl"><circle cx="30" cy="30" r="21" fill="var(--ink3)" /><circle cx="30" cy="30" r="15" fill="none" stroke="var(--c)" strokeWidth="9" /><circle cx="30" cy="30" r="6" fill="var(--s2)" /></g>
          <path d={`M34 11C${nx / 2 + 20} 2 ${nx} 2 ${nx} ${ny - 34}`} fill="none" stroke="var(--c)" strokeWidth="3" />
          <rect data-w="bed" data-at="bl" x="18" y="203" width="284" height="13" rx="4" fill="var(--ink2)" />
          {step === 'shape' && (
            <g data-w="stl" data-at="l"><path d={SHAPE} fill="color-mix(in oklab, var(--c) 28%, var(--s1))" stroke="var(--ct)" strokeWidth="1.5" /><path d="M60 200L90 104M60 104L105 60M60 104H90M60 150H90L60 200M60 60L90 104L105 90L145 90L150 104M105 90L150 104L145 60L180 104L230 60M180 104H150M145 60L150 104M150 200L180 104M150 150H180L150 200M150 104L180 150" fill="none" stroke="var(--ct)" strokeWidth="1" /></g>
          )}
          {step === 'sliced' && <><path d={SHAPE} fill="color-mix(in oklab, var(--c) 20%, var(--s1))" /><path d={SHAPE} fill="url(#stripes)" /><path d={SHAPE} fill="none" stroke="var(--ct)" strokeWidth="1.2" strokeDasharray="3 4" /></>}
          <g clipPath="url(#grown)">
            {rim && h > 0 && <path data-w="brim" data-at="l" d="M42 200v-3H108v3ZM132 200v-3H198v3Z" fill="color-mix(in oklab, var(--c) 60%, var(--s1))" />}
            {sup && h > 0 && <g data-w="support" data-at="r"><path d="M186 200V106L194 200L202 106L210 200L218 106L226 200V106" fill="none" stroke="color-mix(in oklab, var(--c) 45%, var(--ink3))" strokeWidth="2.4" /></g>}
            {h > 0 && (
              <>
                <g data-w="infill" data-at="tl"><path d={SHAPE} fill="color-mix(in oklab, var(--c) 20%, var(--s1))" /><rect x="60" y="60" width="170" height="140" fill="url(#fill)" clipPath="url(#body)" opacity=".62" /></g>
                <path d={SHAPE} fill="none" stroke="var(--c)" strokeWidth="13" clipPath="url(#body)" />
                <path d={SHAPE} fill="url(#stripes)" />
                <rect data-w="wall" data-at="l" x="60" y="112" width="7" height="50" fill="var(--c)" opacity="0.01" />
                <rect data-w="adhesion" data-at="b" x="150" y="196" width="30" height="4" fill="var(--ct)" />
              </>
            )}
            {h > 96 && !sup && <path d="M182 103Q200 118 214 107T230 116M186 103Q206 128 229 104M184 103Q194 113 204 106" fill="none" stroke="var(--c)" strokeWidth="3" strokeLinecap="round" />}
            {strings && h > 0 && <path data-w="stringing" data-at="t" d="M90 182Q120 190 150 180M90 164Q118 158 150 167M90 147Q124 156 150 144M90 131Q120 137 150 129M90 117Q114 111 150 116" fill="none" stroke="var(--c)" strokeWidth="1.1" />}
          </g>
          {step === 'done' && !rim && <g data-w="warping" data-at="l" className="fadein"><path d="M54 203V190Q70 201 92 201V203Z" fill="var(--s2)" /><path d="M58 190Q72 200 92 201" fill="none" stroke="var(--bad)" strokeWidth="3" strokeLinecap="round" /></g>}
          <path data-w={live ? undefined : 'overhang'} data-at="r" d="M182 105H232" stroke={step === 'done' && !sup ? 'var(--bad)' : 'var(--ct)'} strokeWidth="3" strokeDasharray="5 4" opacity={live ? 0 : 1} />
          <g data-w={step === 'done' ? 'tolerance' : undefined} data-at="t" style={{ opacity: step === 'done' ? 1 : 0, transform: `translateY(${peg ? (gap === '0' ? 4 : 34) : 0}px) rotate(${peg && gap === '0.5' ? 5 : 0}deg)`, transformOrigin: '125px 70px', transition: 'transform 380ms var(--out), opacity 200ms' }}><path d={`M${105 + slot} 18H${145 - slot}V54H${105 + slot}Z`} fill="var(--ink)" /></g>
          <g data-w="nozzle" data-at="r" style={{ transform: `translate(${nx}px, ${ny}px)`, transition: live ? 'none' : 'transform 400ms var(--out)' }}><rect x="-11" y="-34" width="22" height="20" rx="3" fill="var(--ink)" /><path d="M-9 -14H9L3 -1H-3Z" fill="#c58a2b" /></g>
        </svg>
        <Row data-w="gcode" data-at="tr" className="tm" style={{ height: 34, padding: '0 13px', fontSize: 13 }}>{code}</Row>
        <Tx s={15} b role="status" style={{ height: 21 }}>{say}</Tx>
        <Row g={8}>
          <Btn v="main" onClick={() => reset(() => setStep('sliced'))} disabled={step === 'sliced' || live} style={{ flex: 1 }}><Layers size={16} /> {step === 'done' ? 'Again' : 'Slice it'}</Btn>
          <Btn v="main" onClick={print} disabled={step !== 'sliced'} style={{ flex: 1 }}><Play size={16} /> Print it</Btn>
        </Row>
      </Col>
      <Col f="1 1 210px" g={5}>
        <Col data-w="slicer" data-at="tr" g={5}>
          <Dial w="layerheight" at="tl" t="Each layer" v={thick} set={(v) => reset(() => setThick(v))} min={0.12} max={0.32} step={0.04} unit=" mm" />
          <Dial t="Inside, how full" v={fill} set={(v) => reset(() => setFill(v))} min={5} max={100} step={5} unit="%" />
          <Dial t="Heat" v={heat} set={(v) => reset(() => setHeat(v))} min={190} max={230} step={5} unit="°C" />
          <Tick on={sup} set={(v) => reset(() => setSup(v))}>Hold up the arm</Tick>
          <Tick on={rim} set={(v) => reset(() => setRim(v))}>Wider feet</Tick>
          <Row j="space-between" p="7px 0 0"><Tx s={13} m>{layers} layers</Tx><Tx s={13} m>{mins} minutes</Tx><Tx s={13} m>{((mm3 / 1000) * 1.24).toFixed(1)} grams</Tx></Row>
        </Col>
        <Col g={7} style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--line2)' }}>
          <Tx s={14}>Gap around the loose peg, in mm</Tx>
          <Row g={8} j="space-between"><Pick v={gap} set={(v) => (setGap(v), setPeg(false))} of={{ '0': '0', '0.2': '0.2', '0.5': '0.5' }} /><Btn onClick={() => setPeg(!peg)} disabled={step !== 'done'} style={{ flex: 1, padding: 0 }}>{peg ? 'Pull it out' : 'Push it in'}</Btn></Row>
        </Col>
      </Col>
    </Row>
  )
}
