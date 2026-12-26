import { useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowDown, ArrowRight, Check, Heart, Moon, MousePointer2, Star, Sun, X } from 'lucide-react'
import { Btn, Col, Dial, Ic, Lines, Pic, Pick, Row, Tick, Tx, useWhen, type SceneProps } from '../ui/kit'

const tint = (n: number, over = 'transparent') => `color-mix(in oklab, var(--c) ${n}%, ${over})`
const ease = 'all 260ms var(--out)'

function Spacing({ sel }: SceneProps) {
  const [m, setM] = useState(26)
  const [p, setP] = useState(22)
  const [g, setG] = useState(14)
  const [b, setB] = useState(3)
  return (
    <Row wrap g={24} j="center" style={{ width: 'min(100%, 600px)' }}>
      <Col g={8} f="1 1 330px" style={{ maxWidth: 360 }}>
        <div data-w="margin" data-at="tl" style={{ padding: m, border: '2px dashed var(--c)', background: `repeating-linear-gradient(45deg, ${tint(16)} 0 5px, transparent 5px 11px)`, borderRadius: 6 }}>
          <div data-w="border" data-at="tr" style={{ border: `${b}px solid var(--ink)`, borderRadius: 8, background: 'var(--s1)' }}>
            <div data-w="padding" data-at="l" style={{ padding: p, background: tint(24), position: 'relative' }}>
              <Col data-w="content" data-at="r" p={12} g={8} style={{ background: 'var(--s1)' }}>
                <b>The content</b>
                <Lines n={2} />
              </Col>
              <X size={15} data-w="offcenter" data-at="b" style={{ position: 'absolute', top: 5, right: 5 }} />
            </div>
          </div>
        </div>
        <div data-w="gap" data-at="t" style={{ display: 'flex', gap: g, background: tint(24), borderRadius: 6 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ flex: 1, height: 38, borderRadius: 6, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line2)' }} />
          ))}
        </div>
        <div data-w="bleed" data-at="r" style={{ height: 22, margin: sel === 'bleed' ? '0 -12px' : 0, background: tint(50), transition: ease }} />
      </Col>
      <Col g={8} f="1 1 170px">
        <Dial t="Margin" v={m} set={setM} min={4} max={40} unit="px" />
        <Dial t="Border" v={b} set={setB} min={0} max={10} unit="px" />
        <Dial t="Padding" v={p} set={setP} min={0} max={40} unit="px" />
        <Dial t="Gap" v={g} set={setG} min={0} max={40} unit="px" />
        <Row data-w="scale8" data-at="t" a="flex-end" g={5} style={{ alignSelf: 'flex-start' }}>
          {[4, 8, 16, 24, 32].map((n) => (
            <Col key={n} a="center" g={2}>
              <i style={{ width: n, height: n, background: 'var(--c)', borderRadius: 2 }} />
              <Tx m s={11}>
                {n}
              </Tx>
            </Col>
          ))}
        </Row>
        <Row g={8}>
          <div data-w="maxwidth" data-at="b" style={{ flex: 1, padding: 6, background: 'var(--s2)', borderRadius: 6 }}>
            <div style={{ width: '56%', margin: 'auto' }}>
              <Lines n={3} g={4} />
            </div>
          </div>
          <div data-w="whitespace" data-at="b" style={{ flex: 1, display: 'grid', placeItems: 'center', height: 44, background: 'var(--s2)', borderRadius: 6 }}>
            <i style={{ width: 9, height: 9, borderRadius: 9, background: 'var(--c)' }} />
          </div>
        </Row>
      </Col>
    </Row>
  )
}

function Flexy({ sel }: SceneProps) {
  const [dir, setDir] = useState<'row' | 'column'>('row')
  const [j, setJ] = useState('flex-start')
  const [a, setA] = useState('center')
  const [wrap, setWrap] = useState(false)
  const [grow, setGrow] = useState(false)
  useWhen(sel, { justify: () => setJ('space-between'), align: () => setA('flex-end'), wrap: () => setWrap(true), grow: () => setGrow(true), centered: () => (setJ('center'), setA('center'), setGrow(false)), direction: () => setDir(dir === 'row' ? 'column' : 'row') })
  const row = dir === 'row'
  const main: ReactNode = (
    <Row data-w="mainaxis" data-at={row ? 'r' : 'b'} g={4} style={{ flexDirection: dir, color: 'var(--ct)', fontWeight: 650, fontSize: 13 }}>
      <i style={{ flex: 1, minWidth: 2, minHeight: 2, background: 'var(--c)' }} />
      <span style={{ writingMode: row ? undefined : 'vertical-rl' }}>main</span>
      {row ? <ArrowRight size={15} /> : <ArrowDown size={15} />}
    </Row>
  )
  const cross = (
    <Row data-w="crossaxis" data-at={row ? 'b' : 'r'} g={4} style={{ flexDirection: row ? 'column' : 'row', color: 'var(--ink3)', fontWeight: 650, fontSize: 13 }}>
      <i style={{ flex: 1, minWidth: 2, minHeight: 2, background: 'var(--ink3)' }} />
      <span style={{ writingMode: row ? 'vertical-rl' : undefined }}>cross</span>
      {row ? <ArrowDown size={15} /> : <ArrowRight size={15} />}
    </Row>
  )
  return (
    <Col g={14} style={{ width: 'min(100%, 540px)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '24px 1fr', gridTemplateRows: '20px 236px', gap: 6 }}>
        <span />
        {row ? main : cross}
        {row ? cross : main}
        <div data-w="flexbox" data-at="tr" style={{ display: 'flex', flexDirection: dir, justifyContent: j, alignItems: a, flexWrap: wrap ? 'wrap' : 'nowrap', gap: 10, padding: 12, border: '2px dashed var(--c)', borderRadius: 12, background: tint(7), overflow: 'hidden' }}>
          {['Logo', 'Search', 'Cart', 'Me'].map((t, i) => (
            <div key={t} data-w={i === 1 ? 'grow' : i === 0 ? 'item' : i === 2 ? 'centered' : undefined} data-at={i === 1 ? 't' : 'b'} style={{ display: 'grid', placeItems: 'center', flex: `${i === 1 && grow ? 1 : 0} 1 auto`, width: wrap && row ? 150 : undefined, minWidth: 54, padding: row ? `${[18, 12, 26, 12][i]}px 14px` : `7px ${[30, 18, 44, 18][i]}px`, borderRadius: 9, background: 'var(--c)', color: 'var(--ci)', fontWeight: 650 }}>
              {t}
            </div>
          ))}
        </div>
      </div>
      <Row wrap g="8px 10px" j="center">
        <Pick v={dir} set={setDir} of={{ row: 'Row', column: 'Column' }} data-w="direction" data-at="tl" />
        <Pick v={j} set={setJ} of={{ 'flex-start': 'Start', center: 'Center', 'space-between': 'Space between' }} data-w="justify" data-at="t" />
        <Pick v={a} set={setA} of={{ 'flex-start': 'Top', center: 'Middle', 'flex-end': 'Bottom', stretch: 'Stretch' }} data-w="align" data-at="b" />
        <Row g={14}>
          <Tick on={wrap} set={setWrap} data-w="wrap" data-at="b">
            Wrap
          </Tick>
          <Tick on={grow} set={setGrow}>
            Grow
          </Tick>
        </Row>
      </Row>
    </Col>
  )
}

function Grid({ sel }: SceneProps) {
  const [w, setW] = useState(960)
  const [over, setOver] = useState(false)
  useWhen(sel, { mobilefirst: () => setW(390), overflow: () => (setW(390), setOver(true)), span: () => setW(960), responsive: () => setW(720), columns: () => setW(1100), gutter: () => setW(1100) })
  const n = w < 600 ? 1 : w < 900 ? 2 : 3
  return (
    <Col g={14} style={{ width: 'min(100%, 560px)' }}>
      <Row j="space-between">
        <Tx b data-w="viewport" data-at="r">
          {w}px wide
        </Tx>
        <Tx data-w="responsive" data-at="l" style={{ color: 'var(--ct)', fontWeight: 650 }}>
          {['', 'Phone: one column', 'Tablet: two columns', 'Laptop: three columns'][n]}
        </Tx>
      </Row>
      <div style={{ height: 282, display: 'flex', justifyContent: 'center' }}>
        <div data-w="container" data-at="tl" style={{ position: 'relative', width: `${(w / 1200) * 100}%`, minWidth: 136, padding: 12, borderRadius: 12, background: 'var(--s1)', boxShadow: '0 0 0 2px var(--ink), var(--lift)', transition: 'width 120ms linear' }}>
          <div style={{ position: 'absolute', inset: 12, display: 'grid', gridTemplateColumns: `repeat(${n}, 1fr)`, gap: 12, pointerEvents: 'none' }}>
            {Array.from({ length: n }, (_, i) => (
              <i key={i} data-w={i === 0 ? 'columns' : undefined} data-at="b" style={{ background: tint(10) }} />
            ))}
          </div>
          {n > 1 && <i data-w="gutter" data-at="b" style={{ position: 'absolute', bottom: 12, height: 40, width: 12, left: `calc(12px + (100% - 24px - ${(n - 1) * 12}px) / ${n})` }} />}
          <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: `repeat(${n}, 1fr)`, gap: 12 }}>
            <div data-w="span" data-at="tr" style={{ gridColumn: n > 1 ? 'span 2' : undefined, height: 78, borderRadius: 8, background: 'var(--c)', display: 'grid', placeItems: 'center', color: 'var(--ci)', fontWeight: 650 }}>{n > 1 ? 'Two columns wide' : 'One'}</div>
            <div data-w="ratio" data-at="r" style={{ height: n === 1 ? 50 : 78 }}>
              <Pic k={2} style={{ height: '100%', borderRadius: 8 }} />
            </div>
            {[0, 1, 2].slice(0, n === 1 ? 1 : 3).map((i) => (
              <div key={i} data-w={i === 0 ? 'fluid' : undefined} data-at="l" style={{ height: n === 1 ? 46 : 70, borderRadius: 8, background: tint(34, 'var(--s1)') }} />
            ))}
          </div>
          {over && (
            <div data-w="overflow" data-at="r" style={{ position: 'absolute', left: 12, bottom: 14, width: 204, padding: '6px 10px', borderRadius: 7, background: 'var(--bad)', color: '#fff', fontWeight: 650, fontSize: 13, whiteSpace: 'nowrap' }}>
              A table too wide for it
            </div>
          )}
        </div>
      </div>
      <div style={{ position: 'relative' }}>
        <input type="range" min={320} max={1200} step={10} value={w} aria-label="Screen width" onChange={(e) => setW(+e.target.value)} style={{ '--f': ((w - 320) / 880) * 100 + '%' } as CSSProperties} />
        {[600, 900].map((x, i) => (
          <span key={x} data-w={i ? 'breakpoint' : 'mobilefirst'} data-at="b" style={{ position: 'absolute', top: 27, left: `calc(${((x - 320) / 880) * 100}% + ${10 - ((x - 320) / 880) * 20}px)`, translate: '-50% 0', fontSize: 12.5, color: 'var(--ink3)', borderTop: '7px solid var(--c)', lineHeight: 1.5 }}>
            {x}px
          </span>
        ))}
      </div>
      <Tick on={over} set={setOver} style={{ alignSelf: 'center', marginTop: 20 }}>
        Put something too wide in it
      </Tick>
    </Col>
  )
}

function Type() {
  const [size, setSize] = useState(76)
  const [wt, setWt] = useState(700)
  const [ls, setLs] = useState(-2)
  const [lh, setLh] = useState(1.5)
  const [f, setF] = useState<'sans' | 'serif' | 'mono'>('sans')
  const fam = { sans: 'var(--display)', serif: 'Georgia, "Times New Roman", serif', mono: 'var(--mono)' }[f]
  // Where the baseline and the top of a small letter fall, as a share of the font size, for these three faces.
  const [base, xh] = { sans: [0.86, 0.5], serif: [0.9, 0.48], mono: [0.9, 0.55] }[f]
  return (
    <Col g={18} style={{ width: 'min(100%, 580px)' }}>
      <div style={{ position: 'relative', height: 128, display: 'grid', placeItems: 'center' }}>
        <div data-w="typeface" data-at="tl" style={{ position: 'relative', font: `${wt} ${size}px/1 ${fam}`, letterSpacing: ls / 100 + 'em', whiteSpace: 'nowrap' }}>
          <span data-w="kerning" data-at="t">
            Av
          </span>
          <span data-w="tracking" data-at="r">
            ocado
          </span>
          <i data-w="baseline" data-at="r" style={{ position: 'absolute', left: -14, right: -14, top: size * base, height: 2, background: 'var(--c)' }} />
          <i data-w="xheight" data-at="l" style={{ position: 'absolute', left: -14, right: -14, top: size * (base - xh), borderTop: '2px dashed var(--ink3)' }} />
        </div>
      </div>
      <Row wrap g="10px 22px">
        <Pick v={f} set={setF} of={{ sans: 'Sans', serif: 'Serif', mono: 'Mono' }} />
        <Dial t="Size" w="size" at="r" v={size} set={setSize} min={30} max={86} unit="px" />
        <Dial t="Weight" w="weight" at="r" v={wt} set={setWt} min={300} max={800} step={100} />
        <Dial t="Spacing" v={ls} set={setLs} min={-6} max={20} unit="%" />
        <Dial t="Line height" v={lh} set={setLh} min={1} max={2.2} step={0.1} />
      </Row>
      <Row a="stretch" g={20} wrap>
        <div data-w="measure" data-at="b" style={{ flex: '1 1 250px', lineHeight: lh, fontSize: 15.5, alignSelf: 'flex-start' }}>
          <span data-w="lineheight" data-at="l">
            Good text disappears. You notice the idea, not the letters, and you never lose your place at the end of a line.
          </span>
        </div>
        <Col g={5} f="1 1 170px">
          <Row j="space-between" data-w="serif" data-at="l" style={{ fontFamily: 'Georgia, serif', fontSize: 19 }}>
            Serif <span>Rag 1</span>
          </Row>
          <Row j="space-between" data-w="sans" data-at="l" style={{ fontFamily: 'var(--sans)', fontSize: 19 }}>
            Sans serif <span>Rag 1</span>
          </Row>
          <Row j="space-between" data-w="mono" data-at="l" style={{ fontFamily: 'var(--mono)', fontSize: 16.5 }}>
            Monospace <span>Rag 1</span>
          </Row>
          <Col data-w="tabular" data-at="r" g={0} style={{ fontVariantNumeric: 'tabular-nums', alignSelf: 'flex-end', fontSize: 15, textAlign: 'right' }}>
            <span>1,111.10</span>
            <span>8,888.80</span>
          </Col>
        </Col>
      </Row>
    </Col>
  )
}

const rgb = (h: number, s: number, l: number) => {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100)
  return [0, 8, 4].map((n) => {
    const k = (n + h / 30) % 12
    return l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  })
}
const lum = (c: number[]) => c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
function Color({ sel }: SceneProps) {
  const [h, setH] = useState(330)
  const [s, setS] = useState(76)
  const [l, setL] = useState(50)
  const [o, setO] = useState(70)
  useWhen(sel, { contrast: () => setL(72) })
  const css = `hsl(${h} ${s}% ${l}%)`
  const c = rgb(h, s, l)
  const ratio = 1.05 / (lum(c) + 0.05)
  const ok = ratio >= 4.5
  return (
    <Row wrap g={22} a="stretch" j="center" style={{ width: 'min(100%, 600px)' }}>
      <Col f="1 1 270px" g={12}>
        <div style={{ height: 132, borderRadius: 16, background: css, display: 'flex', alignItems: 'flex-end', padding: 14 }}>
          <span data-w="hex" data-at="r" style={{ padding: '4px 11px', borderRadius: 7, background: 'var(--s1)', fontFamily: 'var(--mono)', fontSize: 15 }}>
            #{c.map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('').toUpperCase()}
          </span>
        </div>
        <Dial t="Hue" w="hue" at="r" v={h} set={setH} min={0} max={360} unit="°" />
        <Dial t="Saturation" w="saturation" at="r" v={s} set={setS} min={0} max={100} unit="%" />
        <Dial t="Lightness" w="lightness" at="r" v={l} set={setL} min={0} max={100} unit="%" />
      </Col>
      <Col f="1 1 250px" g={13} j="space-between">
        <Row g={0} data-w="palette" data-at="tl" style={{ borderRadius: 10, overflow: 'hidden' }}>
          {[93, 80, 66, 52, 38, 25, 13].map((x, i) => (
            <i key={x} data-w={i === 1 ? 'tint' : i === 5 ? 'shade' : undefined} data-at="b" style={{ flex: 1, height: 46, background: `hsl(${h} ${s}% ${x}%)` }} />
          ))}
        </Row>
        <Row g={0} data-w="neutral" data-at="r" style={{ borderRadius: 10, overflow: 'hidden' }}>
          {[96, 86, 68, 46, 28, 12].map((x) => (
            <i key={x} style={{ flex: 1, height: 26, background: `hsl(${h} 8% ${x}%)` }} />
          ))}
        </Row>
        <Row>
          <button type="button" className="b" data-w="accent" data-at="t" style={{ background: css, color: '#fff' }}>
            Buy now
          </button>
          <Col data-w="contrast" data-at="r" g={0}>
            <b style={{ fontVariantNumeric: 'tabular-nums' }}>{(Math.floor(ratio * 10) / 10).toFixed(1)} to 1</b>
            <span style={{ fontSize: 13.5, fontWeight: 600, color: ok ? 'var(--ok)' : 'var(--bad)' }}>{ok ? 'Easy to read' : 'Too faint for text'}</span>
          </Col>
        </Row>
        <Row data-w="semantic" data-at="t" g={8}>
          {[
            ['#15803d', 'Saved'],
            ['#b45309', 'Careful'],
            ['#dc2626', 'Failed'],
          ].map(([x, t]) => (
            <span key={t} style={{ padding: '3px 10px', borderRadius: 7, background: x, color: '#fff', fontWeight: 650, fontSize: 13.5 }}>
              {t}
            </span>
          ))}
        </Row>
        <Row>
          <div style={{ width: 74, height: 40, borderRadius: 9, overflow: 'hidden', background: 'repeating-conic-gradient(var(--s3) 0 25%, var(--s1) 0 50%) 0 0 / 14px 14px' }}>
            <div style={{ height: '100%', background: css, opacity: o / 100 }} />
          </div>
          <Dial t="Opacity" w="opacity" at="r" v={o} set={setO} min={0} max={100} unit="%" />
        </Row>
        <div data-w="gradient" data-at="r" style={{ height: 30, borderRadius: 9, background: `linear-gradient(90deg, ${css}, hsl(${h + 70} ${s}% ${l + 14}%))` }} />
      </Col>
    </Row>
  )
}

function Depth({ sel }: SceneProps) {
  const [e, setE] = useState(14)
  const [b, setB] = useState(34)
  const [r, setR] = useState(18)
  const [style, setStyle] = useState<'soft' | 'glass' | 'flat' | 'glow' | 'skeuo'>('soft')
  useWhen(sel, { glass: () => setStyle('glass'), flat: () => setStyle('flat'), glow: () => setStyle('glow'), skeuo: () => setStyle('skeuo'), shadow: () => setStyle('soft'), elevation: () => (setStyle('soft'), setE(30)) })
  const look: Record<string, CSSProperties> = {
    soft: { background: 'var(--s1)', boxShadow: `0 ${e}px ${b}px -${Math.round(e / 3)}px rgba(10,12,20,.42)` },
    glass: { background: 'color-mix(in oklab, var(--s1) 45%, transparent)', backdropFilter: 'blur(14px)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.4)' },
    flat: { background: 'var(--s1)' },
    glow: { background: 'var(--s1)', boxShadow: `0 0 ${b}px ${e / 2}px var(--c)` },
    skeuo: { background: 'linear-gradient(#fdfdfd, #cfd3da)', color: '#22262e', boxShadow: `inset 0 1px 0 #fff, inset 0 -3px 5px rgba(0,0,0,.18), 0 ${e / 2 + 2}px ${b / 2}px rgba(0,0,0,.4)` },
  }
  return (
    <Col g={16} style={{ width: 'min(100%, 540px)' }}>
      <div style={{ position: 'relative', height: 244, borderRadius: 18, overflow: 'hidden', display: 'grid', placeItems: 'center', background: 'var(--s2)' }}>
        <Pic k={0} style={{ position: 'absolute', inset: 0, borderRadius: 0 }} />
        <Col data-w={style === 'soft' ? 'shadow' : style} data-at={style === 'soft' ? 'b' : 't'} j="space-between" p={18} style={{ position: 'relative', width: 230, height: 138, borderRadius: r, transition: 'box-shadow 200ms, background 200ms', ...look[style] }}>
          <i data-w="radius" data-at="tl" style={{ position: 'absolute', left: 0, top: 0, width: 42, height: 42 }} />
          <b>One box</b>
          <i data-w="hairline" data-at="l" style={{ height: 1, background: 'currentColor', opacity: 0.35 }} />
          <div data-w="inner" data-at="r" style={{ height: 34, borderRadius: 9, background: 'var(--s2)', boxShadow: 'inset 0 2px 6px rgba(0,0,0,.28)' }} />
        </Col>
        <Row data-w="layer" data-at="l" g={0} style={{ position: 'absolute', right: 18, bottom: 16 }}>
          {[3, 2, 1].map((n, i) => (
            <b key={n} style={{ display: 'grid', placeItems: 'center', width: 32, height: 32, borderRadius: 8, marginLeft: i ? -12 : 0, zIndex: 3 - i, background: ['var(--c)', 'var(--s1)', 'var(--s3)'][i], color: i ? 'var(--ink)' : 'var(--ci)', boxShadow: '0 3px 8px rgba(0,0,0,.25)', fontSize: 13 }}>
              {n}
            </b>
          ))}
        </Row>
      </div>
      <Pick v={style} set={setStyle} of={{ soft: 'Soft shadow', glass: 'Glass', flat: 'Flat', glow: 'Glow', skeuo: 'Realistic' }} style={{ alignSelf: 'center', justifyContent: 'center' }} />
      <Row wrap g="8px 22px">
        <Dial t="Height" w="elevation" at="r" v={e} set={setE} min={0} max={44} unit="px" />
        <Dial t="Shadow blur" w="spread" at="r" v={b} set={setB} min={0} max={80} unit="px" />
        <Dial t="Corners" v={r} set={setR} min={0} max={69} unit="px" />
      </Row>
    </Col>
  )
}

const FIX = { alignment: 'Line it up', scalec: 'Use real size differences', proximity: 'Group what belongs together', clutter: 'Remove the clutter', density2: 'Calm the small print', focal: 'Pick one focal point' } as const
type FixId = keyof typeof FIX
function Hierarchy({ sel }: SceneProps) {
  const [on, setOn] = useState<FixId[]>([])
  const has = (k: FixId) => on.includes(k)
  useWhen(sel, Object.fromEntries([...(Object.keys(FIX) as FixId[]).map((k) => [k, () => setOn((o) => (o.includes(k) ? o : [...o, k]))]), ['clutter', () => setOn((o) => o.filter((x) => x !== 'clutter'))], ['hier', () => setOn(Object.keys(FIX) as FixId[])], ['balance', () => setOn(Object.keys(FIX) as FixId[])]]))
  const all = on.length === 6
  const A = has('alignment')
  return (
    <Row wrap g={26} j="center" style={{ width: 'min(100%, 600px)' }}>
      <Col data-w="hier" data-at="tl" g={0} style={{ position: 'relative', width: 290, height: 372, padding: 24, borderRadius: 14, background: 'var(--s1)', boxShadow: 'var(--lift), 0 0 0 1px var(--line)', overflow: 'hidden', border: has('clutter') ? '0 solid transparent' : '6px double var(--c)' }}>
        {!has('clutter') && (
          <Row data-w="clutter" data-at="r" j="space-between" style={{ marginBottom: 6, color: 'var(--c)' }}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Star key={i} size={17} fill="currentColor" />
            ))}
          </Row>
        )}
        <div data-w="focal" data-at="tr" style={{ transition: ease, height: has('focal') ? 124 : 66, marginLeft: A ? 0 : 26, width: A ? '100%' : '70%' }}>
          <Pic k={2} style={{ height: '100%', borderRadius: 10 }} />
        </div>
        <div data-w="scalec" data-at="r" style={{ transition: ease, marginTop: 14, font: `700 ${has('scalec') ? 34 : 18}px/1 var(--display)`, letterSpacing: '-.03em', textAlign: 'left', transform: `translateX(${A ? 0 : 38}px)` }}>
          Night Market
        </div>
        <div data-w="alignment" data-at="l" style={{ transition: ease, transform: `translateX(${A ? 0 : 8}px)`, marginTop: has('proximity') ? 5 : 20, fontWeight: 600, width: 'max-content' }}>
          Friday 14 June
        </div>
        <div data-w="proximity" data-at="r" style={{ transition: ease, transform: `translateX(${A ? 0 : 62}px)`, marginTop: has('proximity') ? 1 : 18, width: 'max-content' }}>
          Pier 9, from 6pm
        </div>
        <div data-w="density2" data-at="b" style={{ transition: ease, transform: `translateX(${A ? 0 : 18}px)`, marginTop: 'auto', fontSize: has('density2') ? 13 : 15.5, fontWeight: has('density2') ? 400 : 700, color: has('density2') ? 'var(--ink3)' : undefined, lineHeight: 1.3 }}>
          Free entry. Cash and cards. Dogs welcome on a lead.
        </div>
      </Col>
      <Col g={2} f="1 1 220px" style={{ maxWidth: 260 }}>
        <Tx b s={17} data-w="scan" data-at="r">
          {all ? 'Now you can read it at a glance' : on.length ? `${on.length} of 6 fixed` : 'Something is off. What?'}
        </Tx>
        {(Object.keys(FIX) as FixId[]).map((k) => (
          <Tick key={k} on={has(k)} set={(v) => setOn(v ? [...on, k] : on.filter((x) => x !== k))}>
            {FIX[k]}
          </Tick>
        ))}
        <Btn data-w="consistency" data-at="b" onClick={() => setOn(all ? [] : (Object.keys(FIX) as FixId[]))} style={{ marginTop: 8 }}>
          {all ? 'Break it again' : 'Fix everything'}
        </Btn>
        <i data-w="balance" data-at="r" style={{ marginTop: 14, height: 4, width: 90, borderRadius: 9, background: 'var(--ink3)', rotate: all ? '0deg' : '-7deg', transition: ease }} />
      </Col>
    </Row>
  )
}

function System({ sel }: SceneProps) {
  const [hue, setHue] = useState(0)
  const [r, setR] = useState(10)
  const [stage, setStage] = useState<'wireframe' | 'mockup' | 'prototype'>('mockup')
  const [dark, setDark] = useState(false)
  const [ok, setOk] = useState(false)
  useWhen(sel, { wireframe: () => setStage('wireframe'), mockup: () => setStage('mockup'), prototype: () => setStage('prototype'), theme: () => setDark(!dark) })
  const C = ['var(--c)', '#0f766e', '#ea580c', '#4f46e5'][hue]
  const wire = stage === 'wireframe'
  const bg = dark ? '#1d2026' : '#fff'
  const btn = (kind: 'main' | 'soft', small?: boolean): CSSProperties => ({ padding: small ? '4px 10px' : '9px 16px', borderRadius: r, fontWeight: 650, fontSize: small ? 13 : 15, textAlign: 'center', transition: ease, background: wire ? 'none' : kind === 'main' ? C : `color-mix(in oklab, ${C} 18%, ${bg})`, border: wire ? '2px solid currentColor' : '2px solid transparent', color: wire ? 'inherit' : kind === 'main' ? '#fff' : 'inherit' })
  return (
    <Row wrap g={24} j="center" a="flex-start" style={{ width: 'min(100%, 600px)' }}>
      <Col g={12} f="1 1 190px" style={{ maxWidth: 260 }}>
        <Col data-w="styleguide" data-at="tl" g={10} p={14} className="bx">
          <Row data-w="token" data-at="r" g={8}>
            <Tx mono s={13}>
              color.primary
            </Tx>
            {[0, 1, 2, 3].map((i) => (
              <button key={i} type="button" aria-label={'Color ' + (i + 1)} onClick={() => setHue(i)} style={{ width: 22, height: 22, borderRadius: 7, background: ['var(--c)', '#0f766e', '#ea580c', '#4f46e5'][i], outline: hue === i ? '2px solid var(--ink)' : 0, outlineOffset: 2 }} />
            ))}
          </Row>
          <Dial t="radius.button" v={r} set={setR} min={0} max={22} unit="px" />
        </Col>
        <Row g={10} wrap>
          <div data-w="component" data-at="t" style={{ ...btn('main'), border: 0 }}>
            Button
          </div>
          <div data-w="variant" data-at="t" style={{ ...btn('soft', true), border: 0 }}>
            Small
          </div>
        </Row>
        <Row data-w="iconset" data-at="r" g={12} style={{ alignSelf: 'flex-start' }}>
          {[Heart, Star, Check, Sun].map((I, i) => (
            <Ic key={i} i={I} s={21} color={C} />
          ))}
        </Row>
        <Pick v={stage} set={setStage} of={{ wireframe: 'Sketch', mockup: 'Picture', prototype: 'Clickable' }} />
        <Row j="space-between">
          <button type="button" data-w="theme" data-at="r" className="chip" onClick={() => setDark(!dark)}>
            {dark ? <Sun size={15} /> : <Moon size={15} />} {dark ? 'Light' : 'Dark'}
          </button>
          <Tx m s={13} data-w="handoff" data-at="t">
            390 wide, gap 12
          </Tx>
        </Row>
      </Col>
      <Col g={4}>
        <Tx s={13} style={{ color: 'var(--ct)', fontWeight: 600 }} data-w="frame" data-at="r">
          Welcome screen
        </Tx>
        <div data-w={stage} data-at="tl" style={{ width: 224, height: 340, background: bg, color: dark ? '#f1f2f4' : '#15171c', outline: '2px solid var(--c)', transition: ease, position: 'relative' }}>
          <Col data-w="autolayout" data-at="b" p={18} g={12} style={{ height: '100%', outline: sel === 'autolayout' ? '2px dashed var(--c)' : 0, outlineOffset: -9 }}>
            {wire ? (
              <div style={{ height: 120, border: '2px solid currentColor', background: 'linear-gradient(to top right, transparent 49.5%, currentColor 49.5% 50.5%, transparent 50.5%), linear-gradient(to bottom right, transparent 49.5%, currentColor 49.5% 50.5%, transparent 50.5%)' }} />
            ) : (
              <div style={(hue ? { '--c': C } : {}) as CSSProperties}>
                <Pic k={1} style={{ height: 120, borderRadius: r }} />
              </div>
            )}
            <b style={{ fontSize: 20, lineHeight: 1.1 }}>{ok ? 'You are in' : 'Welcome back'}</b>
            {wire ? <Lines n={2} /> : <span style={{ opacity: 0.7, fontSize: 14 }}>{ok ? 'Tap below to start again.' : 'Your plants missed you.'}</span>}
            <Col g={8} style={{ marginTop: 'auto' }}>
              <button type="button" style={btn('main')} onClick={() => stage === 'prototype' && setOk(!ok)}>
                {ok ? 'Start again' : 'Sign in'}
              </button>
              <div style={btn('soft')}>Create account</div>
            </Col>
          </Col>
          {stage === 'prototype' && <MousePointer2 size={22} fill="var(--ink)" color="var(--s1)" style={{ position: 'absolute', right: 50, bottom: 68, pointerEvents: 'none' }} />}
        </div>
      </Col>
    </Row>
  )
}
export default { spacing: Spacing, flex: Flexy, grid: Grid, type: Type, color: Color, depth: Depth, hierarchy: Hierarchy, system: System }
