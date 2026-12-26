import { useRef, useState } from 'react'
import { Btn, Col, Dial, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

const MAX = 70
const LATE = 12
// Kilometers and minutes for each delivery. The last one is the very late one.
const ALL: [number, number][] = [[2.6, 24], [0.8, 14], [4.5, 31], [1.9, 21], [3.3, 27], [1.2, 18], [5.2, 33], [2.2, 20], [4.1, 29], [1.5, 17], [2.9, 22], [3.6, 25], [2.4, 66]]
const T95 = [0, 12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179]
const LAST_WEEK = 25
const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length
const at = (a: number[], q: number) => {
  const s = [...a].sort((x, y) => x - y)
  const i = (s.length - 1) * q
  return s[Math.floor(i)] + (s[Math.ceil(i)] - s[Math.floor(i)]) * (i % 1)
}
const pc = (v: number) => `${(Math.max(0, Math.min(MAX, v)) / MAX) * 100}%`
const f1 = (n: number) => String(+n.toFixed(1))

const SIDE = 'clamp(128px, 26cqw, 156px)'
/** One line under the dots: a mark or a band. Its value sits in the column on the right. */
const Track = ({ w, lo, hi, dot, t, thin }: { w: string; lo: number; hi: number; dot?: number; t: string; thin?: boolean }) => (
  <div style={{ position: 'relative', height: 24, marginRight: SIDE }}>
    <i data-w={w} data-at="l" style={{ position: 'absolute', left: pc(lo), width: hi > lo ? `calc(${pc(hi)} - ${pc(lo)})` : 4, marginLeft: hi > lo ? 0 : -2, top: thin ? 8 : 4, height: thin ? 9 : 16, borderRadius: thin ? 0 : 3, background: thin ? 'linear-gradient(var(--c), var(--c)) center / 100% 2.5px no-repeat' : hi > lo ? 'color-mix(in oklab, var(--c) 26%, var(--s1))' : 'var(--c)', borderInline: thin ? '2.5px solid var(--c)' : 0 }} />
    {dot !== undefined && <i style={{ position: 'absolute', left: pc(dot), top: 4, width: 4, height: 16, marginLeft: -2, borderRadius: 3, background: 'var(--c)' }} />}
    <Tx s={13.5} style={{ position: 'absolute', left: '100%', paddingLeft: 12, top: 3, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{t}</Tx>
  </div>
)

export default function Stats({ sel }: SceneProps) {
  const [data, setData] = useState(ALL)
  const [late, setLate] = useState(false)
  const [n, setN] = useState(12)
  const [happy, setHappy] = useState(false)
  const [cut, setCut] = useState(true)
  const plot = useRef<HTMLDivElement>(null)
  useWhen(sel, { outlier: () => setLate(true), truncated: () => setCut(true) })
  const shown = data.map((d, i) => ({ i, km: d[0], min: d[1] })).filter((d) => (d.i === LATE ? late : d.i < n))
  const used = shown.filter((d) => !happy || d.min <= 25)
  const list = used.length > 1 ? used : shown
  const mins = list.map((d) => d.min)
  const m = mean(mins)
  const sd = Math.sqrt(mins.reduce((s, x) => s + (x - m) ** 2, 0) / (mins.length - 1))
  const ci = (T95[mins.length - 1] * sd) / Math.sqrt(mins.length)
  const km = list.map((d) => d.km)
  const mk = mean(km)
  const cov = list.reduce((s, d) => s + (d.km - mk) * (d.min - m), 0)
  const kk = km.reduce((s, x) => s + (x - mk) ** 2, 0)
  const slope = cov / kk
  const r = cov / Math.sqrt(kk * mins.reduce((s, x) => s + (x - m) ** 2, 0))
  const y = (x: number) => 100 - ((m + slope * (x - mk)) / MAX) * 100
  // Dots pile up where many deliveries took about the same time.
  const level: Record<number, number> = {}
  const tops: number[] = []
  for (const d of [...shown].sort((a, b) => a.min - b.min)) {
    let k = tops.findIndex((x) => d.min - x >= 4.7)
    if (k < 0) k = tops.length
    ;(tops[k] = d.min), (level[d.i] = k)
  }
  const set = (i: number, v: number) => setData((a) => a.map((d, k) => (k === i ? [d[0], Math.max(1, Math.min(69, Math.round(v)))] : d)))
  const drag = (e: React.PointerEvent, i: number) => {
    const el = e.currentTarget as HTMLElement
    el.setPointerCapture(e.pointerId)
    const R = plot.current!.getBoundingClientRect()
    const move = (q: PointerEvent) => set(i, ((q.clientX - R.left) / R.width) * MAX)
    const up = () => (el.removeEventListener('pointermove', move), el.removeEventListener('pointerup', up), el.removeEventListener('pointercancel', up))
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
  }
  const low = Math.min(LAST_WEEK, m)
  const top = Math.ceil(Math.max(LAST_WEEK, m)) + 1
  const from = cut ? Math.max(0, Math.ceil(low / 5) * 5 - 5) : 0
  const tall = (v: number) => Math.max(0, Math.min(1, (v - from) / (top - from)))
  return (
    <Col g={10} style={{ width: 'min(100%, 590px)' }}>
      <Row wrap g={14} j="space-between">
        <Btn v="main" onClick={() => setLate(!late)} style={{ minWidth: 176 }}>{late ? 'Take it away' : 'Add one very late one'}</Btn>
        <Tick on={happy} set={setHappy} data-w="sampbias" data-at="t">Only ask happy customers</Tick>
        <Dial t="Deliveries counted" v={n} set={setN} min={4} max={12} w="samplesize" at="tr" />
      </Row>
      <div data-keys>
        <div ref={plot} style={{ position: 'relative', height: 92, marginRight: SIDE, borderBottom: '2px solid var(--line2)' }}>
          <Tx s={13} m style={{ position: 'absolute', left: '100%', bottom: 4, width: SIDE, paddingLeft: 12 }}>Each dot is one delivery. Drag one.</Tx>
          <i data-w="distribution" data-at="tl" style={{ position: 'absolute', left: pc(Math.min(...shown.filter((d) => d.i !== LATE).map((d) => d.min)) - 1.5), right: `calc(100% - ${pc(Math.max(...shown.filter((d) => d.i !== LATE).map((d) => d.min)) + 1.5)})`, bottom: 0, height: Math.min(100, tops.length * 16 + 4) }} />
          {shown.map((d) => (
            <button key={d.i} type="button" data-w={d.i === LATE ? 'outlier' : undefined} data-at="t" aria-label={`Delivery that took ${d.min} minutes. Drag to change it.`} onPointerDown={(e) => drag(e, d.i)} onKeyDown={(e) => (e.key === 'ArrowRight' ? set(d.i, d.min + 1) : e.key === 'ArrowLeft' && set(d.i, d.min - 1))}
              style={{ position: 'absolute', left: pc(d.min), bottom: 2 + level[d.i] * 16, width: 15, height: 15, marginLeft: -7.5, borderRadius: 99, background: d.i === LATE ? 'var(--bad)' : 'var(--c)', opacity: used.includes(d) ? 1 : 0.22, cursor: 'grab', touchAction: 'pan-y', transition: 'opacity 200ms' }} />
          ))}
        </div>
        <div style={{ position: 'relative', height: 22, marginRight: SIDE }}>
          {[0, 10, 20, 30, 40, 50, 60].map((v) => <Tx key={v} s={13} m style={{ position: 'absolute', left: pc(v), top: 2, transform: v ? 'translateX(-50%)' : undefined }}>{v}</Tx>)}
          <Tx s={13} m style={{ position: 'absolute', left: '100%', paddingLeft: 12, top: 2 }}>minutes</Tx>
        </div>
        <Track w="mean" lo={m} hi={m} t={`Average ${f1(m)}`} />
        <Track w="median" lo={at(mins, 0.5)} hi={at(mins, 0.5)} t={`Middle one ${f1(at(mins, 0.5))}`} />
        <Track w="sd" lo={m - sd} hi={m + sd} t={`Spread ${f1(sd)}`} />
        <Track w="ci" lo={m - ci} hi={m + ci} dot={m} thin t={`Likely ${f1(Math.max(0, m - ci))} to ${f1(m + ci)}`} />
        <Track w="percentile" lo={at(mins, 0.95)} hi={at(mins, 0.95)} t={`95% under ${f1(at(mins, 0.95))}`} />
      </div>
      <Row g={24} a="stretch">
        <Col f={1.25} g={4}>
          <Row j="space-between" g={6} wrap><Tx b s={13.5}>Farther means later?</Tx><Tx s={13.5} data-w="correlation" data-at="r" style={{ fontVariantNumeric: 'tabular-nums' }}><b>{r.toFixed(2)}</b> of 1</Tx></Row>
          <div style={{ position: 'relative', height: 92, borderLeft: '2px solid var(--line2)', borderBottom: '2px solid var(--line2)' }}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
              <path data-w="trendline" data-at="c" d={`M5 ${y(0.3)} L95 ${y(5.7)}`} fill="none" stroke="var(--c)" strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
            </svg>
            {shown.map((d) => <i key={d.i} style={{ position: 'absolute', left: `${(d.km / 6) * 100}%`, bottom: `${(d.min / MAX) * 100}%`, width: 8, height: 8, margin: '0 0 -4px -4px', borderRadius: 9, background: d.i === LATE ? 'var(--bad)' : 'var(--ink2)', opacity: used.includes(d) ? 1 : 0.22 }} />)}
          </div>
          <Tx s={13} m>Minutes up, distance across</Tx>
        </Col>
        <Col f={1} g={4}>
          <Tx b s={13.5}>Average by week</Tx>
          <Row g={10} a="stretch" style={{ height: 92 }}>
            <Col j="space-between" a="flex-end" style={{ width: 26 }}><Tx s={13} m>{top}</Tx><Tx s={13} data-w="truncated" data-at="b" style={{ fontWeight: 650, color: cut ? 'var(--bad)' : undefined }}>{from}</Tx></Col>
            {[LAST_WEEK, m].map((v, i) => (
              <div key={i} style={{ position: 'relative', flex: 1, borderBottom: '2px solid var(--line2)' }}>
                <i style={{ position: 'absolute', inset: 0, transformOrigin: '50% 100%', transform: `scaleY(${tall(v)})`, background: i ? 'var(--c)' : 'var(--s3)', transition: 'transform 300ms var(--out)' }} />
                <Tx s={13} style={{ position: 'absolute', left: 0, right: 0, bottom: 4, textAlign: 'center', fontWeight: 650, color: i && tall(v) > 0.2 ? 'var(--ci)' : 'var(--ink)' }}>{f1(v)}</Tx>
              </div>
            ))}
          </Row>
          <Tick on={!cut} set={(v) => setCut(!v)}>Start at zero</Tick>
        </Col>
      </Row>
    </Col>
  )
}
