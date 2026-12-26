import { useRef, useState, type ReactNode } from 'react'
import { Btn, Bx, Col, Dial, Pick, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'

const CITIES = { Toronto: 'America/Toronto', London: 'Europe/London', Mumbai: 'Asia/Kolkata', Tokyo: 'Asia/Tokyo' }
type City = keyof typeof CITIES
const BOXES = { '8 bits': Int8Array, '16 bits': Int16Array, '32 bits': Int32Array }
type Size = keyof typeof BOXES
const TOP = { '8 bits': 127, '16 bits': 32767, '32 bits': 2147483647 }
const NOTES = { 'Empty text': '', 'One space': ' ', Nothing: null }
type Note = keyof typeof NOTES
type Field = 'order' | 'bowls' | 'price' | 'points' | 'name' | 'note' | 'time'
const START = Date.UTC(2026, 2, 20, 13, 30)
const clock = (ms: number, zone: string) => new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(ms)
const hex = (n: number) => n.toString(16).toUpperCase()

const Out = ({ t, children, w, at = 'r', bad }: { t: string; children: ReactNode; w?: string; at?: string; bad?: boolean }) => (
  <Col g={1} style={{ padding: '8px 0', borderTop: '1px solid var(--line)' }}>
    <Tx s={13} m>{t}</Tx>
    <Tx mono s={15} data-w={w} data-at={at} style={{ alignSelf: 'flex-start', minHeight: 21, fontWeight: 600, overflowWrap: 'anywhere', color: bad ? 'var(--bad)' : undefined, fontVariantNumeric: 'tabular-nums' }}>
      {children}
    </Tx>
  </Col>
)

export default function Values({ sel }: SceneProps) {
  const [f, setF] = useState<Field>('price')
  const [order, setOrder] = useState('00742')
  const [bowls, setBowls] = useState('3')
  const [dimes, setDimes] = useState(3)
  const [size, setSize] = useState<Size>('8 bits')
  const [pts, setPts] = useState(127)
  const [name, setName] = useState('Zoë')
  const [note, setNote] = useState<Note>('Empty text')
  const [mins, setMins] = useState(0)
  const [city, setCity] = useState<City>('Toronto')
  const ticket = useRef<HTMLDivElement>(null)
  const pick = (k: Field) => () => void (ticket.current?.matches(':hover') || setF(k))
  useWhen(sel, { leadingzero: pick('order'), integer: pick('bowls'), float: pick('price'), overflow: pick('points'), unicode: pick('name'), emptystr: pick('note'), timezone: pick('time'), nan: () => (setF('bowls'), Number.isNaN(Number(bowls)) || setBowls('three')), rounding: () => setF('price'), encodingx: () => setF('name'), trim: () => setF('note'), utc: () => setF('time'), iso: () => setF('time'), timestamp: () => setF('time') })
  let sum = 0
  for (let i = 0; i < dimes; i++) sum += 0.1
  const num = Number(bowls)
  const held = NOTES[note]
  const when = START + mins * 60000
  const bytes = new TextEncoder().encode(name)
  const bits = size === '8 bits' ? (pts & 255).toString(2).padStart(8, '0') : size === '16 bits' ? (pts & 65535).toString(2).padStart(16, '0') : (pts >>> 0).toString(2).padStart(32, '0')
  const box = (v: string, set: (v: string) => void, label: string, max: number) => (
    <div className="fieldbox" style={{ marginBottom: 12, fontFamily: 'var(--mono)' }}>
      <input aria-label={label} value={v} maxLength={max} onChange={(e) => set(e.target.value)} />
    </div>
  )
  const rows: [Field, string, string, string][] = [
    ['order', 'Order number', order, 'leadingzero'],
    ['bowls', 'Bowls', bowls || 'blank', 'integer'],
    ['price', 'Extras', `${dimes} × $0.10`, 'float'],
    ['points', 'Points', pts.toLocaleString('en-US'), 'overflow'],
    ['name', 'Name', name || 'blank', 'unicode'],
    ['note', 'Note', { 'Empty text': '""', 'One space': '" "', Nothing: 'null' }[note], 'emptystr'],
    ['time', 'Ordered at', clock(when, CITIES[city]), 'timezone'],
  ]
  const lens: Record<Field, ReactNode> = {
    order: <>{box(order, setOrder, 'Order number', 8)}<Out t="Kept as text">"{order}"</Out><Out t="Turned into a number" bad={String(Number(order)) !== order}>{String(Number(order))}</Out><Out t="Do they still match?">{String(Number(order)) === order ? 'Yes' : 'No, so the order is not found'}</Out></>,
    bowls: <>{box(bowls, setBowls, 'Bowls', 8)}<Out t="Turned into a number" w={Number.isNaN(num) ? 'nan' : undefined} bad={Number.isNaN(num)}>{String(num)}</Out><Out t="Is it a whole number?">{Number.isInteger(num) ? (bowls.trim() ? 'Yes' : 'Yes. Blank became 0') : 'No'}</Out><Out t="Times $8 a bowl" bad={Number.isNaN(num)}>{String(num * 8)}</Out></>,
    price: <><Dial t="Add 10 cents, this many times" v={dimes} set={setDimes} min={1} max={12} /><div style={{ height: 8 }} /><Out t="What the computer gets" bad={sum !== dimes / 10}>{String(sum)}</Out><Out t={`Is that exactly ${dimes / 10}?`}>{sum === dimes / 10 ? 'Yes' : 'No'}</Out><Out t="Cleaned up to two decimals" w="rounding">{sum.toFixed(2)}</Out></>,
    points: <><Row g={8} wrap style={{ marginBottom: 12 }}><Pick v={size} set={(k) => (setSize(k), setPts(TOP[k]))} of={Object.keys(BOXES) as Size[]} /><Btn v="main" onClick={() => setPts(new BOXES[size]([pts + 1])[0])}>Add 1</Btn></Row><Out t="The number" bad={pts < 0}>{pts.toLocaleString('en-US')}</Out><Out t="The switches that hold it"><span style={{ fontSize: 13.5 }}>{bits.match(/.{8}/g)!.join(' ')}</span></Out><Out t="Room left">{pts < 0 ? 'It ran out and jumped to the bottom' : TOP[size] - pts}</Out></>,
    name: <>{box(name, setName, 'Name', 6)}<Out t="The number of each letter"><span style={{ fontSize: 13.5 }}>{[...name].map((c) => `${c} ${c.codePointAt(0)}`).join(', ')}</span></Out><Out t="Saved as bytes (UTF-8)"><span style={{ fontSize: 13.5 }}>{[...bytes].map(hex).join(' ')}</span></Out><Out t="Opened as Windows-1252 by mistake" w="encodingx" bad={bytes.length > name.length}>{new TextDecoder('windows-1252').decode(bytes)}</Out></>,
    note: <><Pick v={note} set={setNote} of={Object.keys(NOTES) as Note[]} style={{ marginBottom: 12 }} /><Out t="Length">{held === null ? 'None. There is no text to measure' : held.length}</Out><Out t="Does code see a note?" bad={note === 'One space'}>{held ? 'Yes, though it looks blank' : 'No'}</Out><Out t="With the spaces cut off" w="trim">{held === null ? 'null' : `"${held.trim()}"`}</Out></>,
    time: <><Dial t="Move the moment, in minutes" v={mins} set={setMins} min={-720} max={720} step={30} /><div style={{ margin: '4px 0 8px' }}><Pick v={city} set={setCity} of={Object.keys(CITIES) as City[]} /></div><Out t="The world's shared clock" w="utc">{clock(when, 'UTC')}</Out><Out t="Written so nobody can misread it" w="iso">{new Date(when).toISOString().replace('.000', '')}</Out><Out t="Seconds since 1 January 1970" w="timestamp">{when / 1000}</Out></>,
  }
  return (
    <Row wrap g={18} a="stretch" style={{ width: 'min(100%, 590px)' }}>
      <Bx p="14px 10px" g={0} style={{ flex: '1 1 250px' }}>
        <Tx b s={16} style={{ padding: '0 8px 8px' }}>Soup order</Tx>
        <div ref={ticket}>
          {rows.map(([k, t, v, w]) => (
            <button key={k} type="button" aria-pressed={f === k} onClick={() => setF(k)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, width: '100%', height: 41, padding: '0 8px', borderTop: '1px solid var(--line)', borderRadius: f === k ? 8 : 0, background: f === k ? 'color-mix(in oklab, var(--c) 13%, var(--s1))' : 'transparent', transition: 'background 180ms' }}>
              <Tx s={14} m>{t}</Tx>
              <Tx mono s={14} data-w={w} data-at="l" style={{ fontWeight: 600, whiteSpace: 'pre', color: f === k ? 'var(--ct)' : undefined }}>{v}</Tx>
            </button>
          ))}
        </div>
      </Bx>
      <Col f="1 1 290px" g={10}>
        <Tx b s={16}>What the computer does with it</Tx>
        <Col g={0} style={{ height: 284 }}>{lens[f]}</Col>
      </Col>
    </Row>
  )
}
