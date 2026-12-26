import { useState, type CSSProperties } from 'react'
import { Col, Dial, Pick, Row, Tick, Tx, Win, type SceneProps } from '../../ui/kit'

/** body can be filled, over sits on top of the body, out stays a line. end is where one line stops. */
type Draw = { t: string; body: string; over?: string; out?: string; end: [number, number] }
const ICONS: Draw[] = [
  { t: 'Menu', body: 'M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z', out: 'M17 10.5h1.5a2.5 2.5 0 0 1 0 5H17 M8 5.5V3 M13 5.5V3', end: [13, 3] },
  { t: 'Teas', body: 'M5 19C4 9 10 4 20 4c0 10-5 16-15 15z', over: 'M5.5 18.5L14 10', end: [14, 10] },
  { t: 'Basket', body: 'M6 8h12l1.2 12H4.8z', over: 'M9 8v3.5 M15 8v3.5', out: 'M9 8V7a3 3 0 0 1 6 0v1', end: [9, 11.5] },
  { t: 'Hours', body: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', over: 'M12 7v5l3.5 2', end: [12, 7] },
  { t: 'Find us', body: 'M12 21c5-5 7-8 7-11a7 7 0 0 0-14 0c0 3 2 6 7 11z', over: 'M9.5 10h5', end: [14.5, 10] },
]
const Icon = ({ d, s, w = 2, full, round = true, paper = 'var(--s1)', ...r }: { d: Draw; s: number | string; w?: number; full?: boolean; round?: boolean; paper?: string; 'data-w'?: string; 'data-at'?: string; style?: CSSProperties }) => (
  <svg {...r} width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap={round ? 'round' : 'butt'} strokeLinejoin={round ? 'round' : 'miter'} aria-hidden>
    <path d={d.body} fill={full ? 'currentColor' : 'none'} />
    {d.over && <path d={d.over} stroke={full ? paper : undefined} />}
    {d.out && <path d={d.out} />}
  </svg>
)
const Mark = ({ s, ...r }: { s: number; 'data-w'?: string; 'data-at'?: string }) => (
  <svg {...r} width={s} height={s} viewBox="0 0 24 24" aria-hidden>
    <path d="M3 21C1 9 9 2 22 2c0 13-7 20-19 19z" fill="var(--c)" />
    <path d="M8.5 11.5h7a3.5 3.5 0 0 1-7 0z" fill="var(--s1)" />
  </svg>
)
const GRID = 'linear-gradient(var(--line) 1px, transparent 1px) 0 0 / 100% calc(100% / 24), linear-gradient(90deg, var(--line) 1px, transparent 1px) 0 0 / calc(100% / 24) 100%'

export default function Icons(_: SceneProps) {
  const [at, setAt] = useState(0)
  const [w, setW] = useState(2)
  const [size, setSize] = useState(100)
  const [full, setFull] = useState(false)
  const [round, setRound] = useState(true)
  const [even, setEven] = useState(true)
  const d = ICONS[at]
  const cut = d.body.slice(0, 21)
  return (
    <Row wrap g={16} a="stretch" j="center" style={{ width: 'min(100%, 600px)' }}>
      <Row wrap g={12} a="center" style={{ flex: '1 1 212px', alignContent: 'space-between' }}>
        <div style={{ flex: '1 1 140px', display: 'grid', placeItems: 'center', aspectRatio: '1', borderRadius: 12, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line), var(--lift)', overflow: 'hidden' }}>
          <div data-w="viewbox" data-at="tl" style={{ position: 'relative', width: '86%', aspectRatio: '1', transform: `scale(${size / 100})`, transition: 'transform 220ms var(--out)', background: GRID, outline: '1.5px dashed var(--ct)' }}>
            <Icon data-w="stroke" data-at="r" d={d} s="100%" w={w} full={full} round={round} style={{ position: 'absolute', inset: 0 }} />
            <i data-w="cap" data-at="t" style={{ position: 'absolute', left: `calc(${(d.end[0] / 24) * 100}% - 13px)`, top: `calc(${(d.end[1] / 24) * 100}% - 13px)`, width: 26, height: 26, borderRadius: '50%', boxShadow: '0 0 0 1.5px var(--ct)' }} />
          </div>
        </div>
        <Col g={5} style={{ flex: '1 1 140px' }}>
          <Dial t="Line width" v={w} set={setW} min={1} max={3} step={0.25} />
          <Dial t="Size" v={size} set={setSize} min={24} max={100} unit="%" />
          <Pick v={full ? 'filled' : 'outline'} set={(v) => setFull(v === 'filled')} of={{ outline: 'Lines', filled: 'Filled' }} />
          <Pick v={round ? 'round' : 'flat'} set={(v) => setRound(v === 'round')} of={{ round: 'Round ends', flat: 'Flat' }} />
        </Col>
      </Row>
      <Col g={12} j="space-between" style={{ flex: '2 1 300px' }}>
        <Win bar={false}>
          <Row p="7px 10px 0" style={{ background: 'var(--s2)' }}>
            <Row data-w="favicon" data-at="l" g={7} p="7px 12px" style={{ background: 'var(--s1)', borderRadius: '9px 9px 0 0', fontSize: 13 }}>
              <Mark s={16} /> Leaf and Cup
            </Row>
          </Row>
          <Row j="space-between" p="10px 14px 4px">
            <div data-w="clear" data-at="r" style={{ padding: 11, border: '1.5px dashed var(--line2)', borderRadius: 3 }}>
              <Row data-w="lockup" data-at="tr" g={9}>
                <Mark data-w="mark" data-at="bl" s={32} />
                <span data-w="wordmark" data-at="b" style={{ font: '700 20px/1 var(--display)', letterSpacing: '-.04em' }}>leaf&cup</span>
              </Row>
            </div>
          </Row>
          <Row j="center" g={16} p="6px 14px 12px">
            <svg data-w="illus" data-at="l" width={104} height={78} viewBox="0 0 120 90" aria-hidden style={{ flex: 'none' }}>
              <ellipse cx={60} cy={80} rx={48} ry={6} fill="var(--s3)" />
              <path d="M87 38c18-6 25 16 6 26" fill="none" stroke="color-mix(in oklab, var(--c) 60%, var(--ink))" strokeWidth={6} />
              <path d="M32 46 L12 30 L18 28 L38 38Z" fill="color-mix(in oklab, var(--c) 60%, var(--ink))" />
              <path d="M30 40h60c3 22-6 38-30 38S27 62 30 40z" fill="var(--c)" />
              <path d="M34 58c14 6 38 6 52 0-3 12-11 20-26 20s-23-8-26-20z" fill="color-mix(in oklab, var(--c) 78%, black)" />
              <path d="M38 40c2-12 42-12 44 0z" fill="color-mix(in oklab, var(--c) 55%, white)" />
              <circle cx={60} cy={27} r={5} fill="color-mix(in oklab, var(--c) 60%, var(--ink))" />
              <path d="M54 14q-5-5 0-10M66 15q5-5 0-10" fill="none" stroke="var(--ink3)" strokeWidth={2.5} strokeLinecap="round" />
            </svg>
            <Col g={2} style={{ maxWidth: 150 }}>
              <Tx b>Nothing brewing</Tx>
              <Tx s={13} m>Pick a tea and it will wait here.</Tx>
            </Col>
          </Row>
          <div data-w="iconlib" data-at="tr" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', borderTop: '1px solid var(--line)' }}>
            {ICONS.map((x, i) => (
              <button key={x.t} type="button" aria-pressed={i === at} onClick={() => setAt(i)} style={{ display: 'grid', justifyItems: 'center', gap: 3, padding: '9px 2px 8px', fontSize: 13, color: i === at ? 'var(--ct)' : 'var(--ink2)', fontWeight: 550 }}>
                <Icon d={x} s={24} w={w} round={round} full={i === at} data-w={i === at ? 'filled' : i === (at + 1) % 5 ? 'outline' : undefined} data-at="t" />
                {x.t}
              </button>
            ))}
          </div>
        </Win>
        <Row wrap g="8px 18px" j="space-between">
          <Row data-w="optical" data-at="l" g={13} a="flex-end">
            {[14, 24, 44].map((s) => (
              <Icon key={s} d={d} s={s} full={full} round={round} w={even ? Math.min(3.4, (w * 24) / (s * 0.45 + 13)) : w * 0.62} />
            ))}
          </Row>
          <Tick on={even} set={setEven}>Thicker when small</Tick>
        </Row>
        <div className="tm" style={{ padding: '9px 13px', fontSize: 13, lineHeight: 1.65, overflow: 'hidden' }}>
          {'<svg '}<span className="bl">viewBox</span>{'="0 0 24 24"\n     '}<span className="bl">stroke-width</span>{`="${w}">\n  <path `}<span data-w="path" data-at="r"><span className="bl">d</span>=<span className="y">"{cut}..."</span></span>{' />'}
        </div>
      </Col>
    </Row>
  )
}
