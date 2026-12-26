import { useState } from 'react'
import { Bell, Check, Repeat, TriangleAlert } from 'lucide-react'
import { Btn, Col, Pick, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'

type View = 'monthview' | 'weekview' | 'agenda'
type Ev = { d: number; from: number; len: number; t: string; weekly?: boolean; own?: boolean; lane?: 0 | 1 }
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const ZONES = { Lisbon: 0, 'New York': -5, Tokyo: 8 }
const PX = 42 / 60
const TOP = 9 * 60
const BASE: Ev[] = [
  { d: 0, from: 540, len: 45, t: 'Theo', weekly: true },
  { d: 0, from: 660, len: 45, t: 'Priya' },
  { d: 1, from: 540, len: 45, t: 'Mira' },
  { d: 2, from: 780, len: 45, t: 'Noor' },
  { d: 4, from: 660, len: 45, t: 'Leo' },
]
const SLOTS: [number, number][] = [[0, 780], [1, 600], [1, 660], [1, 840], [4, 540], [4, 600], [4, 780]]
const CSS = `.bk{padding:14px 16px 0}
.bk-m{height:314px}
.bk-g{display:grid;grid-template-columns:42px repeat(5,minmax(0,1fr))}
.bk-g>*{min-width:0}
.bk-d{position:relative;height:252px;border-left:1px solid var(--line);background:repeating-linear-gradient(var(--line) 0 1px,transparent 1px 42px),var(--s2)}
.bk-e{position:absolute;overflow:hidden;padding:3px 6px;border-radius:7px;background:color-mix(in oklab,var(--c) 22%,var(--s1));color:var(--ct);font-size:13px;font-weight:650;line-height:1.2;text-align:left;white-space:nowrap}
.bk-s{position:absolute;left:3px;right:3px;border-radius:7px;border:1.5px dashed color-mix(in oklab,var(--c) 60%,var(--s1));font-size:13px;font-weight:600;color:var(--ct);background:var(--s1)}
.bk-s:hover{background:color-mix(in oklab,var(--c) 10%,var(--s1))}
.bk-s[aria-pressed=true]{background:var(--c);color:var(--ci);border-style:solid;border-color:var(--c)}
.bk-c{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));grid-template-rows:24px repeat(5,1fr);height:100%}
.bk-c button{display:flex;flex-direction:column;align-items:flex-start;gap:3px;padding:5px 6px;border-top:1px solid var(--line);font-size:13.5px;text-align:left}
.bk-c button:hover{background:var(--s2)}
.bk-c i{width:100%;height:5px;border-radius:5px;background:var(--c)}
.bk select{border:0;height:34px;padding:0 6px;border-radius:9px;background:var(--s2);font-size:14px;font-weight:600}
@container stage (max-width:520px){.bk{padding:12px 10px 0}.bk-g{grid-template-columns:36px repeat(5,minmax(0,1fr))}.bk-e,.bk-s{padding:2px 3px}.bk-s{left:2px;right:2px}}`

export default function Booking({ sel }: SceneProps) {
  const [view, setView] = useState<View>('weekview')
  const [zone, setZone] = useState<keyof typeof ZONES>('Lisbon')
  const [slot, setSlot] = useState<[number, number] | null>(null)
  const [mine, setMine] = useState<[number, number] | null>(null)
  const [fixed, setFixed] = useState(false)
  const [note, setNote] = useState('')
  const [ring, setRing] = useState('1 hour before')
  const clock = (m: number) => { const x = (m / 60 + ZONES[zone] + 24) % 24; return `${Math.floor(x)}:${String(Math.round((x % 1) * 60)).padStart(2, '0')}` }
  const same = (a: [number, number] | null, b: [number, number]) => !!a && a[0] === b[0] && a[1] === b[1]
  const book = (s: [number, number]) => (setMine(s), setSlot(null), setNote(''))
  const week = () => setView('weekview')
  useWhen(sel, { monthview: () => setView('monthview'), weekview: week, agenda: () => setView('agenda'), slot: week, availability: week, eventblk: week, recurring: week, buffer: week, allday: week, conflict: () => (week(), setFixed(false)), nowline: week, reminder: () => mine || book([1, 600]) }, true)
  const clash: Ev[] = [{ d: 2, from: 600, len: 45, t: 'Ana', lane: fixed ? undefined : 0 }, { d: 2, from: fixed ? 870 : 615, len: fixed ? 30 : 60, t: 'Vet', own: true, lane: fixed ? undefined : 1 }]
  const all: Ev[] = [...BASE, ...clash, ...(mine ? [{ d: mine[0], from: mine[1], len: 45, t: 'You' } as Ev] : [])]
  const box = (e: Ev) => {
    const bad = e.lane !== undefined
    return (
      <button key={e.t} type="button" className="bk-e" data-w={e.t === 'Theo' ? 'recurring' : e.t === 'Priya' ? 'eventblk' : undefined} data-at={e.t === 'Theo' ? 'r' : 'l'} onClick={() => (setSlot(null), setNote(bad ? 'clash' : `${e.t}, ${DAYS[e.d]} ${clock(e.from)} to ${clock(e.from + e.len)}${e.weekly ? ', every week' : ''}`))}
        style={{ top: (e.from - TOP) * PX + 1, height: e.len * PX - 2, left: e.lane === 1 ? '50%' : 3, right: e.lane === 0 ? '50%' : 3, zIndex: 1, ...(e.t === 'You' ? { background: 'var(--c)', color: 'var(--ci)' } : {}), ...(e.own ? { background: 'var(--s3)', color: 'var(--ink)' } : {}), ...(bad ? { boxShadow: 'inset 0 0 0 2px var(--bad)', color: 'var(--bad)', padding: '3px 4px' } : {}) }}>
        {e.t}{e.weekly && <Repeat size={13} strokeWidth={2.5} aria-label="Every week" style={{ marginLeft: 4, verticalAlign: -2 }} />}
      </button>
    )
  }
  return (
    <div className="bx bk" style={{ width: 'min(100%, 590px)' }}>
      <style>{CSS}</style>
      <Row j="space-between" wrap g={8} style={{ marginBottom: 10 }}>
        <Tx b s={17}>Piano with Ines</Tx>
        <Pick v={view} set={(v) => (setView(v), setNote(''))} of={{ monthview: 'Month', weekview: 'Week', agenda: 'Agenda' } as Record<View, string>} />
        <select data-w="timezone" data-at="b" aria-label="Whose clock" value={zone} onChange={(e) => setZone(e.target.value as keyof typeof ZONES)}>{Object.keys(ZONES).map((z) => <option key={z} value={z}>{z} time</option>)}</select>
      </Row>
      <div className="bk-m">
        {view === 'weekview' && (
          <div data-w="weekview" data-at="tl">
            <div className="bk-g" style={{ height: 30, alignItems: 'center' }}><span />{DAYS.map((d, i) => <Tx key={d} s={14} style={{ textAlign: 'center', fontWeight: i === 2 ? 700 : 500, color: i === 2 ? 'var(--ct)' : 'var(--ink2)' }}>{d} {14 + i}</Tx>)}</div>
            <div className="bk-g" style={{ height: 30 }}><span /><span style={{ gridColumn: '5', margin: '2px 3px', padding: '0 7px', borderRadius: 7, background: 'var(--ink)', color: 'var(--bg)', font: '600 13px/25px var(--sans)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} data-w="allday" data-at="l"><span className="hide-s">Music fair</span><span className="only-s">Fair</span></span></div>
            <div className="bk-g">
              <div style={{ position: 'relative' }}>{[0, 1, 2, 3, 4, 5].map((h) => <Tx key={h} m s={13} style={{ position: 'absolute', right: 6, top: h * 42 - (h ? 9 : 3), fontVariantNumeric: 'tabular-nums' }}>{clock(TOP + h * 60)}</Tx>)}</div>
              {DAYS.map((d, i) => (
                <div key={d} className="bk-d">
                  {i !== 3 && [[540, 180], [780, 120]].map(([a, n]) => <div key={a} data-w={i === 0 && a === 780 ? 'availability' : undefined} data-at="b" style={{ position: 'absolute', left: 0, right: 0, top: (a - TOP) * PX, height: n * PX, background: 'repeating-linear-gradient(var(--line) 0 1px, transparent 1px 42px), var(--s1)' }} />)}
                  {all.filter((e) => e.d === i && !e.own).map((e) => <span key={e.t + 'b'} data-w={e.t === 'Mira' ? 'buffer' : undefined} data-at="r" title="15 minutes kept free" style={{ position: 'absolute', left: 3, right: e.lane === 0 ? '50%' : 3, top: (e.from + e.len - TOP) * PX, height: 15 * PX - 1, borderRadius: 4, background: 'repeating-linear-gradient(135deg, var(--ink3) 0 1.5px, transparent 1.5px 6px)', opacity: 0.6 }} />)}
                  {SLOTS.filter((s) => s[0] === i && !same(mine, s)).map((s, k) => <button key={s[1]} type="button" className="bk-s" data-w={i === 4 && !k ? 'slot' : undefined} data-at="t" aria-label={`Free, ${d} ${clock(s[1])}`} aria-pressed={same(slot, s)} onClick={() => (setSlot(same(slot, s) ? null : s), setNote(''))} style={{ top: (s[1] - TOP) * PX + 1, height: 45 * PX - 2 }}>{clock(s[1])}</button>)}
                  {i === 2 && !fixed && <i data-w="conflict" data-at="l" style={{ position: 'absolute', left: 1, right: 1, top: 60 * PX - 1, height: 77 * PX, pointerEvents: 'none' }} />}
                  {all.filter((e) => e.d === i).map(box)}
                  {i === 2 && <i data-w="nowline" data-at="r" style={{ position: 'absolute', zIndex: 2, left: -4, right: 0, top: 160 * PX, height: 2.5, background: 'var(--bad)' }}><i style={{ position: 'absolute', left: -1, top: -3.5, width: 9, height: 9, borderRadius: 9, background: 'var(--bad)' }} /></i>}
                </div>
              ))}
            </div>
          </div>
        )}
        {view === 'monthview' && (
          <div className="bk-c" data-w="monthview" data-at="tl">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <Tx key={i} m s={13.5} style={{ paddingLeft: 7 }}>{d}</Tx>)}
            {Array.from({ length: 35 }, (_, i) => {
              const day = i
              const n = day < 1 || day > 30 ? 0 : day >= 14 && day <= 18 ? (day === 17 ? 1 : all.filter((e) => e.d === day - 14).length) : i % 7 === 0 ? 1 : 0
              return <button key={i} type="button" disabled={day < 1 || day > 30} aria-label={`${day} June`} onClick={() => (day >= 14 && day <= 18 ? week() : setNote(n ? `Mon ${day} June: Theo, ${clock(540)}` : `Nothing on ${day} June`))} style={{ background: day === 16 ? 'color-mix(in oklab, var(--c) 14%, var(--s1))' : undefined, fontWeight: day === 16 ? 700 : 450 }}>{day >= 1 && day <= 30 ? day : ''}{Array.from({ length: Math.min(3, n) }, (_, k) => <i key={k} style={{ background: day === 17 ? 'var(--ink)' : undefined, opacity: 1 - k * 0.22 }} />)}</button>
            })}
          </div>
        )}
        {view === 'agenda' && (
          <Col g={0} data-w="agenda" data-at="tl" style={{ height: '100%', overflow: 'auto', scrollbarWidth: 'thin' }}>
            {[...all, { d: 3, from: 0, len: 0, t: 'Music fair' } as Ev].sort((a, b) => a.d - b.d || a.from - b.from).map((e, i, l) => (
              <div key={e.t} style={{ display: 'grid', gridTemplateColumns: '74px 112px 1fr', alignItems: 'center', flex: 'none', height: 34, borderTop: i && l[i - 1].d !== e.d ? '1px solid var(--line2)' : 0, fontSize: 14.5 }}>
                <b style={{ fontWeight: 650, color: e.d === 2 ? 'var(--ct)' : undefined }}>{!i || l[i - 1].d !== e.d ? `${DAYS[e.d]} ${14 + e.d}` : ''}</b>
                <span style={{ color: 'var(--ink2)', fontVariantNumeric: 'tabular-nums' }}>{e.len ? `${clock(e.from)} to ${clock(e.from + e.len)}` : 'All day'}</span>
                <span style={{ fontWeight: 550, color: e.lane !== undefined ? 'var(--bad)' : undefined }}>{e.t}{e.weekly ? ', every week' : e.lane !== undefined ? ', clash' : ''}</span>
              </div>
            ))}
          </Col>
        )}
      </div>
      <Row j="space-between" g={10} style={{ height: 58, margin: '10px -10px 0', padding: '0 10px', borderTop: '1px solid var(--line)', fontSize: 14.5 }}>
        {slot ? <><span role="status"><b style={{ fontWeight: 650 }}>{DAYS[slot[0]]} {14 + slot[0]} June</b>, {clock(slot[1])} to {clock(slot[1] + 45)}</span><Btn v="main" onClick={() => book(slot)}>Book it</Btn></>
          : note === 'clash' && !fixed ? <><Row g={8}><TriangleAlert size={18} color="var(--bad)" style={{ flex: 'none' }} /><span role="status">Ana and the vet, both at {clock(615)}</span></Row><Btn onClick={() => (setFixed(true), setNote(''))}>Move the vet</Btn></>
          : note && note !== 'clash' ? <span role="status">{note}</span>
          : mine ? <><Row g={8}><Check size={18} strokeWidth={3} color="var(--ok)" style={{ flex: 'none' }} /><span role="status">Booked, {DAYS[mine[0]]} {clock(mine[1])}</span><button type="button" onClick={() => setMine(null)} style={{ minHeight: 32, textDecoration: 'underline', textUnderlineOffset: 3 }}>Undo</button></Row><Row g={6} data-w="reminder" data-at="t"><Bell size={17} /><select aria-label="Remind me" value={ring} onChange={(e) => setRing(e.target.value)}>{['1 hour before', '1 day before', 'No reminder'].map((x) => <option key={x}>{x}</option>)}</select></Row></>
          : <Tx m s={14.5}>Press a dashed time to book it.</Tx>}
      </Row>
    </div>
  )
}
