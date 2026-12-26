import { useEffect, useRef, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, FileText, ImageIcon, Star, Upload, X } from 'lucide-react'
import { Btn, Bx, Col, Pic, Pick, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'
import { calm } from '../../lib'

const MONTHS = [new Date(2027, 5, 1), new Date(2027, 6, 1)]
const BRANDS = ['Alder', 'Birch', 'Corvid', 'Dune', 'Harrow', 'Kestrel', 'Linden', 'Oakline']
const CODE = '482913'
const hex = (h: number) => '#' + [0, 8, 4].map((n) => { const k = (n + h / 30) % 12; return Math.round(255 * (0.46 - 0.32 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0') }).join('')
const key = (m: number, d: number) => m * 100 + d
const say = (k: number) => `${k % 100} ${['June', 'July'][Math.floor(k / 100)]}`
const CSS = `.pk{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 26px}
.pk-d{position:relative;height:29px;border-radius:8px;font-size:14px;font-variant-numeric:tabular-nums}
.pk-d:hover{background:var(--s2)}
.pk-d[aria-disabled]{color:var(--ink3);text-decoration:line-through;opacity:.7;cursor:not-allowed}
.pk-d[aria-pressed=true],.pk-d[aria-pressed=true]:hover{background:var(--c);color:var(--ci);font-weight:650}
.pk-l{display:grid;grid-template-columns:72px minmax(0,1fr);align-items:center;gap:8px;min-height:40px;font-size:14px;font-weight:600}
.pk select{border:0;height:36px;padding:0 6px;border-radius:9px;background:var(--s2);font-weight:600}
@container stage (max-width:520px){.pk{grid-template-columns:minmax(0,1fr);align-content:start;min-height:424px}.pk-off{display:none!important}}`

export default function Pickers({ sel }: SceneProps) {
  const [pane, setPane] = useState<'when' | 'bike'>('when')
  const [m, setM] = useState(0)
  const [many, setMany] = useState(true)
  const [days, setDays] = useState<[number, number]>([15, 18])
  const [half, setHalf] = useState(false)
  const [note, setNote] = useState('')
  const [time, setTime] = useState(['10', '30'])
  const [code, setCode] = useState('')
  const [file, setFile] = useState<{ n: string; size: string; url?: string } | null>(null)
  const [sent, setSent] = useState(0)
  const [over, setOver] = useState(false)
  const [bad, setBad] = useState('')
  const [brand, setBrand] = useState('Linden')
  const [list, setList] = useState(false)
  const [tags, setTags] = useState(['basket', 'lights'])
  const [tag, setTag] = useState('')
  const [hue, setHue] = useState(165)
  const [star, setStar] = useState(4)
  const [peek, setPeek] = useState(0)
  const boxes = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  useEffect(() => () => clearInterval(timer.current), [])
  const day = (k: number) => {
    if (!many || !half) (setDays([k, k]), setHalf(many), setNote(many ? 'Now press the last day.' : ''))
    else (setDays((d) => (k < d[0] ? [k, d[0]] : [d[0], k])), setHalf(false), setNote(''))
  }
  const send = (f?: File) => {
    const name = f?.name ?? 'bike.jpg'
    if (f ? !/jpeg|png/.test(f.type) || f.size > 5e6 : false) return refuse(f!.size > 5e6 ? 'That file is over 5 MB.' : 'JPG or PNG only, please.')
    ;(setBad(''), setFile({ n: name, size: f ? (f.size / 1e6).toFixed(1) + ' MB' : '2.4 MB', url: f && URL.createObjectURL(f) }), setSent(calm() ? 100 : 6), clearInterval(timer.current))
    if (!calm()) timer.current = window.setInterval(() => setSent((s) => (s >= 100 ? (clearInterval(timer.current), 100) : s + 7)), 90)
  }
  const refuse = (t: string) => (setBad(t), setFile(null), clearInterval(timer.current))
  const bike = () => setPane('bike')
  const need = () => (bike(), file || send())
  useWhen(sel, { datepicker: () => setPane('when'), daterange: () => (setPane('when'), setMany(true), days[0] === days[1] && (setM(0), setDays([15, 18]))), blocked: () => setPane('when'), timepicker: () => setPane('when'), otp: () => setPane('when'), dropzone: bike, filelimit: bike, uploadbar: need, filepreview: need, combobox: bike, taginput: bike, colorpicker: bike, stars: bike }, true)
  const first = (MONTHS[m].getDay() + 6) % 7
  const last = new Date(2027, 6 + m, 0).getDate()
  const weeks = [0, 1, 2, 3, 4].map((w) => [0, 1, 2, 3, 4, 5, 6].map((d) => w * 7 + d - first + 1))
  const shut = (d: number, col: number) => col === 6 || (m === 0 && d < 8)
  const inside = (d: number) => d > 0 && d <= last && key(m, d) >= days[0] && key(m, d) <= days[1]
  const band = weeks.findIndex((w) => w.filter(inside).length > 1)
  const hits = BRANDS.filter((b) => b.toLowerCase().includes(BRANDS.includes(brand) ? '' : brand.toLowerCase())).slice(0, 4)
  const digit = (i: number, v: string) => {
    const n = v.replace(/\D/g, '')
    if (!n) return
    const next = (code.slice(0, i) + n).slice(0, 6)
    setCode(next)
    boxes.current?.querySelectorAll('input')[Math.min(5, next.length)]?.focus()
  }
  return (
    <Col g={12} style={{ width: 'min(100%, 590px)' }}>
      <style>{CSS}</style>
      <div className="only-s" style={{ alignSelf: 'center' }}><Pick v={pane} set={setPane} of={{ when: 'When to visit', bike: 'About the bike' }} /></div>
      <div className="bx pk" style={{ padding: 18 }}>
        <Col g={10} className={pane === 'when' ? '' : 'pk-off'}>
          <Row j="space-between"><Tx b s={16}>When to visit</Tx><Tick on={many} set={(v) => (setMany(v), setHalf(false), setNote(''), v || setDays((d) => [d[0], d[0]]))}>Several days</Tick></Row>
          <div data-w="datepicker" data-at="tl" style={{ padding: 8, borderRadius: 12, boxShadow: 'inset 0 0 0 1px var(--line2)' }}>
            <Row j="space-between">
              <Btn v="icon" className="ghost" aria-label="Month before" disabled={!m} onClick={() => setM(0)} style={{ width: 30, height: 30 }}><ChevronLeft size={17} /></Btn>
              <Tx b s={15}>{['June', 'July'][m]} 2027</Tx>
              <Btn v="icon" className="ghost" aria-label="Month after" disabled={!!m} onClick={() => setM(1)} style={{ width: 30, height: 30 }}><ChevronRight size={17} /></Btn>
            </Row>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', fontSize: 13, color: 'var(--ink3)' }}>{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}</div>
            {weeks.map((w, wi) => {
              const [a, b] = [w.findIndex(inside), w.findLastIndex(inside)]
              return (
                <div key={wi} style={{ position: 'relative', display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
                  {a >= 0 && b > a && <i data-w={wi === band ? 'daterange' : undefined} data-at="b" style={{ position: 'absolute', top: 1, bottom: 1, left: `${(a / 7) * 100}%`, width: `${((b - a + 1) / 7) * 100}%`, borderRadius: 8, background: 'color-mix(in oklab, var(--c) 20%, var(--s1))' }} />}
                  {w.map((d, c) => d < 1 || d > last ? <span key={c} style={{ height: 29 }} /> : (
                    <button key={c} type="button" className="pk-d" data-w={d === 6 && !m ? 'blocked' : m && d === 4 ? 'blocked' : a >= 0 && b > a && c >= a && c <= b ? 'daterange' : undefined} data-at="r" aria-label={say(key(m, d))} aria-disabled={shut(d, c) || undefined} aria-pressed={key(m, d) === days[0] || key(m, d) === days[1]} onClick={() => (shut(d, c) ? setNote(c === 6 ? 'Closed on Sundays.' : 'That day is past.') : day(key(m, d)))}>{d}</button>
                  ))}
                </div>
              )
            })}
          </div>
          <Row j="space-between" style={{ minHeight: 36 }}>
            <Tx s={14} role="status" style={{ color: note ? 'var(--ct)' : 'var(--ink2)', fontWeight: 550 }}>{note || (days[0] === days[1] ? say(days[0]) : `${say(days[0])} to ${say(days[1])}`)}</Tx>
            <Row g={4} data-w="timepicker" data-at="r" style={{ fontWeight: 650 }}>
              <select aria-label="Hour" value={time[0]} onChange={(e) => setTime([e.target.value, time[1]])}>{['09', '10', '11', '12', '13', '14', '15', '16', '17'].map((h) => <option key={h}>{h}</option>)}</select>:
              <select aria-label="Minutes" value={time[1]} onChange={(e) => setTime([time[0], e.target.value])}>{['00', '15', '30', '45'].map((h) => <option key={h}>{h}</option>)}</select>
            </Row>
          </Row>
          <Col g={6}>
            <Tx s={14} role="status">{code === CODE ? <b style={{ color: 'var(--ok)' }}>That is the one. Thank you.</b> : code.length === 6 ? <b style={{ color: 'var(--bad)' }}>Not that code. Try 482913.</b> : <>We texted you a code: <b>482913</b></>}</Tx>
            <div ref={boxes} data-w="otp" data-at="r" style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>
              {[0, 1, 2, 3, 4, 5].map((i) => <input key={i} aria-label={`Digit ${i + 1}`} inputMode="numeric" value={code[i] ?? ''} onChange={(e) => digit(i, e.target.value)} onFocus={(e) => e.target.select()} onPaste={(e) => (e.preventDefault(), digit(0, e.clipboardData.getData('text')))} onKeyDown={(e) => { if (e.key === 'Backspace') (e.preventDefault(), setCode(code.slice(0, code[i] ? i : Math.max(0, i - 1))), boxes.current?.querySelectorAll('input')[Math.max(0, code[i] ? i : i - 1)]?.focus()) }} style={{ width: '100%', height: 40, border: 0, borderRadius: 9, textAlign: 'center', fontSize: 18, fontWeight: 650, background: 'var(--s1)', boxShadow: `inset 0 0 0 1.5px ${code === CODE ? 'var(--ok)' : code.length === 6 ? 'var(--bad)' : 'var(--line2)'}` }} />)}
            </div>
          </Col>
        </Col>
        <Col g={12} className={pane === 'bike' ? '' : 'pk-off'}>
          <Row g={7} wrap style={{ fontSize: 14 }}>
            <Tx b s={16} style={{ marginRight: 'auto' }}>The bike</Tx>
            {([['bike.jpg', ImageIcon], ['bill.pdf', FileText]] as const).map(([n, I]) => <button key={n} type="button" draggable onDragStart={(e) => e.dataTransfer.setData('text', n)} onClick={() => (n === 'bike.jpg' ? send() : refuse('JPG or PNG only, please.'))} style={{ display: 'flex', alignItems: 'center', gap: 5, height: 30, padding: '0 9px', borderRadius: 7, background: 'var(--s2)', cursor: 'grab' }}><I size={15} /> {n}</button>)}
          </Row>
          <Col data-w="dropzone" data-at="tl" j="center" g={5} p="0 12px" onDragOver={(e) => (e.preventDefault(), setOver(true))} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) send(f); else if (e.dataTransfer.getData('text') === 'bill.pdf') refuse('JPG or PNG only, please.'); else send() }} style={{ height: 112, borderRadius: 12, border: `2px dashed ${bad ? 'var(--bad)' : over ? 'var(--c)' : 'var(--line2)'}`, background: over ? 'color-mix(in oklab, var(--c) 14%, var(--s1))' : 'none', transition: 'background 160ms' }}>
            {file ? (
              <Row g={11}>
                <Row g={10} f={1} data-w="filepreview" data-at="t">
                  {file.url ? <img src={file.url} alt="" style={{ width: 56, height: 46, borderRadius: 8, objectFit: 'cover' }} /> : <Pic k={2} style={{ width: 56, height: 46, flex: 'none' }} />}
                  <Col g={0} f={1}><Tx b s={14} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.n}</Tx><Tx m s={13}>{file.size}</Tx></Col>
                  <Btn v="icon" aria-label="Remove the photo" onClick={() => (setFile(null), clearInterval(timer.current))} style={{ width: 30, height: 30 }}><X size={15} /></Btn>
                </Row>
              </Row>
            ) : (
              <label style={{ display: 'flex', alignItems: 'center', gap: 11, minHeight: 50, cursor: 'pointer', fontSize: 14.5, lineHeight: 1.3 }}>
                <Upload size={22} color="var(--ct)" style={{ flex: 'none' }} />
                <span>Drag <b>bike.jpg</b> here, or press to choose your own</span>
                <input type="file" accept="image/png,image/jpeg" onChange={(e) => e.target.files?.[0] && send(e.target.files[0])} style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }} />
              </label>
            )}
            <Row g={8} style={{ height: 22 }}>
              {file ? <Row f={1} g={8} data-w="uploadbar" data-at="r"><div style={{ flex: 1, height: 6, borderRadius: 9, background: 'var(--s3)', overflow: 'hidden' }}><i style={{ display: 'block', height: '100%', background: sent < 100 ? 'var(--c)' : 'var(--ok)', transformOrigin: '0 0', transform: `scaleX(${Math.min(1, sent / 100)})`, transition: 'transform 120ms linear' }} /></div><Tx s={13} style={{ width: 36, textAlign: 'right' }}>{Math.min(100, sent)}%</Tx></Row> : null}
              <span data-w="filelimit" data-at={file ? 'b' : 'r'} style={{ flex: 'none', fontSize: 13, color: bad ? 'var(--bad)' : 'var(--ink3)', fontWeight: bad ? 650 : 400 }}>{bad || (file ? '5 MB max' : 'JPG or PNG, 5 MB at most')}</span>
            </Row>
          </Col>
          <div className="pk-l">Brand
            <div style={{ position: 'relative' }}>
              <div className="fieldbox" data-w="combobox" data-at="r"><input role="combobox" aria-expanded={list} aria-label="Brand" value={brand} onFocus={(e) => (setList(true), e.target.select())} onBlur={() => setList(false)} onChange={(e) => (setBrand(e.target.value), setList(true))} onKeyDown={(e) => e.key === 'Enter' && hits[0] && (setBrand(hits[0]), setList(false))} style={{ fontWeight: 400 }} /><ChevronRight size={15} style={{ rotate: '90deg' }} /></div>
              {list && <Bx p={5} g={0} style={{ position: 'absolute', zIndex: 3, top: 44, left: 0, right: 0, boxShadow: '0 0 0 1px var(--line2), 0 18px 36px -14px rgba(0,0,0,.4)' }} onPointerDown={(e) => e.preventDefault()}>{hits.map((b) => <Btn key={b} v="ghost" onClick={() => (setBrand(b), setList(false))} style={{ justifyContent: 'space-between', minHeight: 32, padding: '0 9px', fontWeight: 500 }}>{b}{b === brand && <Check size={15} />}</Btn>)}{!hits.length && <Tx m style={{ padding: 8, fontWeight: 400 }}>Keep “{brand}” as a new brand</Tx>}</Bx>}
            </div>
          </div>
          <div className="pk-l">Extras
            <div className="fieldbox" data-w="taginput" data-at="r" style={{ gap: 5, padding: '0 6px' }}>
              {tags.map((t) => <button key={t} type="button" aria-label={'Remove ' + t} onClick={() => setTags(tags.filter((x) => x !== t))} className="chip" style={{ minHeight: 27, padding: '0 7px 0 9px', gap: 3, flex: 'none', borderRadius: 7 }}>{t}<X size={12} /></button>)}
              <input aria-label="Add an extra" value={tag} placeholder={tags.length < 3 ? 'Add' : ''} readOnly={tags.length > 2} onChange={(e) => setTag(e.target.value.replace(',', ''))} onKeyDown={(e) => { const v = tag.trim().slice(0, 9); if ((e.key === 'Enter' || e.key === ',') && v) (e.preventDefault(), setTags([...new Set([...tags, v])]), setTag('')); else if (e.key === 'Backspace' && !tag) setTags(tags.slice(0, -1)) }} style={{ fontSize: 14, fontWeight: 400 }} />
            </div>
          </div>
          <div className="pk-l">Color
            <Row g={9} data-w="colorpicker" data-at="r">
              <div style={{ position: 'relative', flex: 1, minWidth: 0, height: 28 }}><i style={{ position: 'absolute', inset: '9px 0', borderRadius: 9, background: 'linear-gradient(90deg,' + [0, 60, 120, 180, 240, 300, 359].map(hex) + ')' }} /><input type="range" aria-label="Hue" min={0} max={359} value={hue} onChange={(e) => setHue(+e.target.value)} style={{ position: 'relative', '--c': 'transparent', '--s3': 'transparent' } as never} /></div>
              <i style={{ width: 28, height: 28, borderRadius: 8, background: hex(hue) }} /><Tx mono s={13} style={{ width: 60, fontWeight: 400 }}>{hex(hue)}</Tx>
            </Row>
          </div>
          <div className="pk-l">Condition
            <Row g={0} data-w="stars" data-at="r" style={{ justifySelf: 'start' }} onPointerLeave={() => setPeek(0)}>{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" aria-label={`${n} of 5`} aria-pressed={star === n} onPointerEnter={(e) => e.pointerType === 'mouse' && setPeek(n)} onClick={() => setStar(n)} style={{ padding: 4 }}><Star size={22} color="var(--c)" fill={n <= (peek || star) ? 'var(--c)' : 'none'} /></button>)}</Row>
          </div>
        </Col>
      </div>
    </Col>
  )
}
