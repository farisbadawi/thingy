import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowUp, ChevronRight, GripVertical, Plus, RefreshCw } from 'lucide-react'
import { Btn, Col, Pick, Row, Tx, type SceneProps } from '../../ui/kit'
import { calm } from '../../lib'

type Span = 'Today' | '7 days' | '30 days'
type K = 'Sales' | 'Orders' | 'Wait'
const DISH = ['Tomato', 'Pea and mint', 'Onion', 'Bread', 'Other']
const PART = [0.34, 0.26, 0.18, 0.13, 0.09]
const SLOW = [6, 5, 9, 2, 4]
const DATA: Record<Span, { n: Record<K, number>; d: Record<K, number>; goal: number; before: string; at: string[] }> = {
  Today: { n: { Sales: 1040, Orders: 86, Wait: 5 }, d: { Sales: 6, Orders: 4, Wait: -9 }, goal: 1300, before: 'yesterday', at: ['9 am', '10 am', '11 am', '12 pm', '1 pm', '2 pm', '3 pm'] },
  '7 days': { n: { Sales: 7460, Orders: 612, Wait: 6 }, d: { Sales: 12, Orders: 8, Wait: 20 }, goal: 9000, before: 'the 7 days before', at: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
  '30 days': { n: { Sales: 31200, Orders: 2540, Wait: 6 }, d: { Sales: -3, Orders: -5, Wait: 0 }, goal: 36000, before: 'the 30 days before', at: ['1 Jun', '5 Jun', '10 Jun', '15 Jun', '20 Jun', '25 Jun', '30 Jun'] },
}
const SHAPE: Record<K, number[]> = { Sales: [0.09, 0.11, 0.12, 0.13, 0.18, 0.22, 0.15], Orders: [0.1, 0.1, 0.13, 0.14, 0.17, 0.21, 0.15], Wait: [0.8, 0.7, 0.9, 1, 1.3, 1.5, 0.8] }
const show = (k: K, v: number) => (k === 'Sales' ? '$' + Math.round(v).toLocaleString('en-US') : k === 'Wait' ? Math.max(1, Math.round(v)) + ' min' : Math.round(v).toLocaleString('en-US'))
const SOLD = ['Tomato and bread, $11', 'Onion soup, $9', 'Two pea and mint, $17', 'Bread to go, $4', 'Tomato soup, $8', 'Onion and bread, $12']
const CSS = `.da-t{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.da-k{display:grid;gap:1px;padding:11px 13px 9px;text-align:left;border-radius:13px;background:var(--s1);box-shadow:0 0 0 1px var(--line),var(--lift);transition:box-shadow 180ms}
.da-k[aria-pressed=true]{box-shadow:0 0 0 2px var(--c),var(--lift)}
.da-k>b{font:700 25px/1.15 var(--display);letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.da-s{display:flex;align-items:flex-end;gap:3px;height:26px;margin-top:5px}
.da-s i{flex:1;border-radius:2px;background:color-mix(in oklab,var(--c) 34%,var(--s1))}
.da-s i[data-on]{background:var(--c)}
.da-w{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.da-w>div{height:206px;padding:9px 12px;border-radius:13px;background:var(--s1);box-shadow:0 0 0 1px var(--line),var(--lift)}
.da-r{display:grid;grid-template-columns:88px 1fr 48px 14px;align-items:center;gap:7px;width:100%;height:31px;border-radius:7px;font-size:14px;text-align:left;white-space:nowrap}
.da-r:hover{background:var(--s2)}
@container stage (max-width:520px){.da-w{grid-template-columns:minmax(0,1fr)}.da-w>div{height:192px;overflow:hidden}.da-w>div[data-id=b]{height:132px}.da-k{padding:9px 10px}.da-k>b{font-size:20px}}`

export default function Dashboard(_: SceneProps) {
  const [span, setSpan] = useState<Span>('7 days')
  const [k, setK] = useState<K>('Sales')
  const [dish, setDish] = useState<number | null>(null)
  const [peek, setPeek] = useState<[K, number] | null>(null)
  const [log, setLog] = useState<{ t: string; ago: string }[]>(SOLD.slice(1).map((t, i) => ({ t, ago: ['4 min', '9 min', '15 min', '21 min', '26 min'][i] })))
  const [sold, setSold] = useState(0)
  const [fresh, setFresh] = useState(false)
  const [swap, setSwap] = useState(false)
  const pair = useRef<HTMLDivElement>(null)
  const was = useRef<Record<string, DOMRect>>({})
  const D = DATA[span]
  const val = (q: K) => D.n[q] + (q === 'Sales' ? sold * 11 : q === 'Orders' ? sold : 0)
  const cut = (q: K, i: number) => (q === 'Wait' ? val(q) * SHAPE[q][i] : val(q) * SHAPE[q][i])
  // The two boxes glide to their new places instead of jumping.
  useLayoutEffect(() => {
    for (const el of pair.current!.children as unknown as HTMLElement[]) {
      const [a, b] = [was.current[el.dataset.id!], el.getBoundingClientRect()]
      const z = b.width / el.offsetWidth
      if (a && !calm()) el.animate([{ transform: `translate(${(a.x - b.x) / z}px, ${(a.y - b.y) / z}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' })
    }
  }, [swap])
  const turn = () => {
    for (const el of pair.current!.children as unknown as HTMLElement[]) was.current[el.dataset.id!] = el.getBoundingClientRect()
    setSwap(!swap)
  }
  const sell = () => (setSold(sold + 1), setFresh(true), setLog((l) => [{ t: SOLD[sold % 6], ago: 'now' }, ...l].slice(0, 5)))
  const grip = (w?: string) => <button type="button" draggable data-w={w} data-at="tl" aria-label="Move this box" onClick={turn} onDragStart={(e) => e.dataTransfer.setData('text', 'box')} style={{ display: 'grid', placeItems: 'center', width: 22, height: 26, marginLeft: -6, color: 'var(--ink3)', cursor: 'grab' }}><GripVertical size={16} /></button>
  const land = { onDragOver: (e: React.DragEvent) => e.preventDefault(), onDrop: (e: React.DragEvent) => (e.preventDefault(), turn()) }
  const parts = DISH.map((n, i) => ({ n, v: k === 'Wait' ? (SLOW[i] * D.n.Wait) / 6 : val(k) * PART[i] }))
  const top = Math.max(...parts.map((p) => p.v))
  const boxes = [
    <div key="a" data-id="a" {...land}>
      <Row g={3} style={{ height: 28 }}>
        {grip('rearrange')}
        {dish === null ? <Tx b>{k} by dish</Tx> : <button type="button" data-w="drilldown" data-at="r" onClick={() => setDish(null)} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 14, fontWeight: 650 }}><ArrowLeft size={15} /> {DISH[dish]}, {k.toLowerCase()}</button>}
      </Row>
      {dish === null ? (
        <Col g={0} data-w="breakdown" data-at="b">
          {parts.map((p, i) => (
            <button key={p.n} type="button" className="da-r" data-w={i ? undefined : 'drilldown'} data-at="r" onClick={() => setDish(i)}>
              <span>{p.n}</span>
              <span style={{ height: 9, borderRadius: 3, background: 'var(--s2)', overflow: 'hidden' }}><i style={{ display: 'block', height: '100%', borderRadius: 3, background: 'var(--c)', transformOrigin: '0 0', transform: `scaleX(${p.v / top})`, transition: 'transform 320ms var(--out)' }} /></span>
              <b style={{ textAlign: 'right', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{show(k, p.v)}</b>
              <ChevronRight size={14} color="var(--ink3)" />
            </button>
          ))}
        </Col>
      ) : (
        <Row g={7} a="flex-end" data-w="breakdown" data-at="b" style={{ height: 156 }}>
          {SHAPE[k].map((s, i) => (
            <Col key={i} f={1} g={5} a="center">
              <Tx s={13}>{show(k, k === 'Wait' ? parts[dish].v * s : parts[dish].v * s).replace(' min', '')}</Tx>
              <i style={{ width: '100%', height: (s / Math.max(...SHAPE[k])) * 98, borderRadius: 4, background: 'var(--c)' }} />
              <Tx m s={13} style={{ whiteSpace: 'nowrap' }}>{D.at[i].split(' ')[0]}</Tx>
            </Col>
          ))}
        </Row>
      )}
    </div>,
    <div key="b" data-id="b" data-w="widget" data-at="br" {...land}>
      <Row g={3} style={{ height: 28 }}>{grip()}<Tx b>Just now</Tx></Row>
      <Col g={0} data-w="activity" data-at="r">
        {log.map((x, i) => (
          <Row key={x.t + (log.length - i) + sold} j="space-between" g={8} style={{ height: 31, borderTop: i ? '1px solid var(--line)' : 0, fontSize: 14, whiteSpace: 'nowrap' }}>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{x.t}</span>
            <Tx m s={13}>{x.ago}</Tx>
          </Row>
        ))}
      </Col>
    </div>,
  ]
  return (
    <Col g={11} style={{ width: 'min(100%, 590px)' }}>
      <style>{CSS}</style>
      <Row j="space-between" wrap g={8}>
        <Col g={1}>
          <b style={{ font: '700 21px/1.2 var(--display)', letterSpacing: '-.02em' }}>Ladle, soup on Mill Road</b>
          <button type="button" data-w="updated" data-at="r" onClick={() => setFresh(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, minHeight: 24, alignSelf: 'flex-start', fontSize: 13.5, color: 'var(--ink3)' }}><RefreshCw size={14} aria-label="Load new numbers" />{fresh ? 'Updated just now' : 'Updated 4 minutes ago'}</button>
        </Col>
        <Col g={3} a="flex-end">
          <Pick data-w="daterange" data-at="tl" v={span} set={setSpan} of={['Today', '7 days', '30 days'] as const} />
          <span data-w="period" data-at="l" style={{ fontSize: 13.5, color: 'var(--ink3)' }}>compared with {D.before}</span>
        </Col>
      </Row>
      <div className="da-t">
        {(['Sales', 'Orders', 'Wait'] as const).map((q, n) => {
          const p = peek?.[0] === q ? peek[1] : null
          const [d, good] = [D.d[q], q === 'Wait' ? D.d[q] <= 0 : D.d[q] >= 0]
          return (
            <button key={q} type="button" className="da-k" aria-pressed={k === q} data-w={n ? undefined : 'kpi'} data-at="tl" onClick={() => (setK(q), setDish(null))} onPointerLeave={() => setPeek(null)}
              onPointerMove={(e) => { const R = e.currentTarget.getBoundingClientRect(); setPeek([q, Math.max(0, Math.min(6, Math.floor(((e.clientX - R.left - 12) / (R.width - 24)) * 7)))]) }}>
              <Tx s={14} style={{ color: 'var(--ink2)', whiteSpace: 'nowrap' }}>{q}{p === null ? '' : ', ' + D.at[p]}</Tx>
              <b>{show(q, p === null ? val(q) : cut(q, p))}</b>
              <span data-w={n === 1 ? 'delta' : undefined} data-at="r" style={{ display: 'inline-flex', alignItems: 'center', gap: 3, justifySelf: 'start', fontSize: 13.5, fontWeight: 650, color: d === 0 ? 'var(--ink3)' : good ? 'var(--ok)' : 'var(--bad)' }}>{d > 0 ? <ArrowUp size={14} strokeWidth={3} /> : d < 0 ? <ArrowDown size={14} strokeWidth={3} /> : null}{d ? Math.abs(d) + '%' : 'No change'}</span>
              <span className="da-s" aria-hidden>{SHAPE[q].map((s, i) => <i key={i} data-on={p === i ? '' : undefined} style={{ height: `${(s / Math.max(...SHAPE[q])) * 100}%` }} />)}</span>
            </button>
          )
        })}
      </div>
      <Row g={12} wrap>
        <Col g={5} f="1 1 200px" data-w="goal" data-at="bl">
          <Row j="space-between" style={{ fontSize: 14 }}><b style={{ fontWeight: 650 }}>{Math.round((val('Sales') / D.goal) * 100)}% of the goal</b><span style={{ color: 'var(--ink3)' }}>{show('Sales', D.goal)}</span></Row>
          <div style={{ height: 7, borderRadius: 9, background: 'var(--s3)', overflow: 'hidden' }}><i style={{ display: 'block', height: '100%', borderRadius: 9, background: 'var(--c)', transformOrigin: '0 0', transform: `scaleX(${val('Sales') / D.goal})`, transition: 'transform 320ms var(--out)' }} /></div>
        </Col>
        <Btn v="main" data-w="quickaction" data-at="r" onClick={sell} style={{ minHeight: 36, padding: '0 14px' }}><Plus size={17} /> Log a sale</Btn>
      </Row>
      <div className="da-w" ref={pair}>{swap ? [boxes[1], boxes[0]] : boxes}</div>
    </Col>
  )
}
