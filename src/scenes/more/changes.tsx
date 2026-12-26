import { useEffect, useRef, useState } from 'react'
import { Check, Lock, LockOpen, RotateCcw, Trash2, Undo2 } from 'lucide-react'
import { Btn, Bx, Col, Row, Src, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'
import { calm } from '../../lib'

type Person = { name: string; spent: number; points: number; gone?: boolean }
const PEOPLE: Person[] = [{ name: 'Mina', spent: 120, points: 0 }, { name: 'Omar', spent: 45, points: 0 }, { name: 'Priya', spent: 80, points: 0 }, { name: 'Tess', spent: 210, points: 0 }]
const SQL = `
BEGIN;
ALTER TABLE customers
  ADD points int <<defaultv@r|DEFAULT 0>>;
<<commitx@r|COMMIT;>>

<<down@tr|-- to undo it
ALTER TABLE customers
  DROP points;>>`
const COLS = '30px minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, .8fr) 34px'

export default function Changes({ sel }: SceneProps) {
  const [rows, setRows] = useState(PEOPLE)
  const [added, setAdded] = useState(false)
  const [byHand, setByHand] = useState(false)
  const [busy, setBusy] = useState(false)
  const [night, setNight] = useState(false)
  const [say, setSay] = useState('Live has files 6 and 7. File 8 is waiting to run.')
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const later = (ms: number, f: () => void) => void timers.current.push(window.setTimeout(f, calm() ? 0 : ms))
  useWhen(sel, { drift: () => byHand || hand() })

  const hand = () => (setByHand(!byHand), setSay(byHand ? 'The extra column is gone. Live matches the files again.' : 'Someone added "vip" straight on live. No file knows about it.'))
  const dry = () => setSay(byHand ? 'Practice run: stopped. Live has a column "vip" that is in no file.' : added ? 'Practice run: file 8 has run already. Nothing to do.' : `Practice run: would add 1 column to ${rows.length} rows. Nothing was changed.`)
  const change = (up: boolean) => {
    if (busy || added === up) return
    setBusy(true)
    setSay(night ? 'Visitors see "Back at 3:10". Nobody is in the way.' : 'The table is locked. Anyone who saves now has to wait.')
    later(1300, () => {
      setBusy(false)
      setAdded(up)
      setRows((r) => r.map((p) => ({ ...p, points: 0 })))
      setSay(up ? 'File 8 is done. Every customer starts with 0 points.' : 'Undone. The column is gone, and so are the points in it.')
    })
  }
  const fill = () => {
    setSay('Going through the old customers: one point for every $10 spent.')
    rows.forEach((_, i) => later(i * 280, () => (setRows((r) => r.map((p, k) => (k === i ? { ...p, points: Math.floor(p.spent / 10) } : p))), i === rows.length - 1 && setSay('Done. The old customers have their points too.'))))
  }
  const back = () => {
    timers.current.forEach(clearTimeout)
    ;(setBusy(false), setAdded(false), setByHand(false), setRows(PEOPLE.slice(0, 3)))
    setSay('Live is a copy of 9:40 again. Tess joined at 9:55, so that row is lost.')
  }
  const hide = (i: number) => (setRows(rows.map((p, k) => (k === i ? { ...p, gone: !p.gone } : p))), setSay(rows[i].gone ? `${rows[i].name} is back. Nothing was lost.` : `${rows[i].name} is only marked as deleted. The row is still there.`))
  const cell = (t: React.ReactNode, on = true, more?: React.CSSProperties) => <span style={{ opacity: on ? 1 : 0, transition: 'opacity 260ms', fontVariantNumeric: 'tabular-nums', ...more }}>{t}</span>
  const small = { minHeight: 34, padding: '0 11px', fontSize: 14 }
  return (
    <Row wrap g={16} a="stretch" style={{ width: 'min(100%, 596px)' }}>
      <Col f="1 1 250px" g={10}>
        <Col g={5} data-w="history" data-at="tr">
          {[['6', 'add email', true], ['7', 'add spent', true], ['8', 'add points', added]].map(([n, t, ok]) => (
            <Row key={n as string} g={8} style={{ height: 22 }}>
              <span style={{ display: 'grid', placeItems: 'center', width: 18, height: 18, borderRadius: 5, background: ok ? 'var(--c)' : 'var(--s3)', color: 'var(--ci)' }}>{ok && <Check size={13} aria-hidden />}</span>
              <Tx s={14} m={!ok}>File {n}: {t}</Tx>
            </Row>
          ))}
        </Col>
        <Bx data-w="migration" data-at="tl" g={0} style={{ overflow: 'hidden' }}>
          <Tx mono s={13} style={{ padding: '7px 14px', background: 'var(--s2)' }}>8_add_points.sql</Tx>
          <Src t={SQL} style={{ boxShadow: 'none', background: 'none', padding: '10px 14px', fontSize: 13, lineHeight: 1.55 }} />
        </Bx>
        <Row g={8} wrap>
          <Btn data-w="dryrun" data-at="bl" style={small} onClick={dry}>Practice run</Btn>
          <Btn v="main" style={small} disabled={busy || added} onClick={() => change(true)}>Run it</Btn>
          <Btn style={small} disabled={busy || !added} onClick={() => change(false)}>Undo</Btn>
        </Row>
        <Tick on={night} set={setNight} data-w="maintenance" data-at="r">Close the shop first</Tick>
      </Col>
      <Col f="1 1 310px" g={10}>
        <Bx g={0} style={{ overflow: 'hidden' }}>
          <Row j="space-between" p="0 12px" style={{ height: 40, background: 'var(--s2)' }}>
            <Tx b s={14.5}>Live: customers</Tx>
            <Row data-w="lock" data-at="l" g={6} style={{ padding: '3px 9px', borderRadius: 7, background: busy ? 'var(--bad)' : 'transparent', color: busy ? 'var(--bg)' : 'var(--ink2)', transition: 'background 160ms' }}>
              {busy ? <Lock size={14} aria-hidden /> : <LockOpen size={14} aria-hidden />}
              <Tx s={13.5}>{busy ? 'locked' : 'open'}</Tx>
            </Row>
          </Row>
          <div style={{ display: 'grid', gridTemplateColumns: COLS, alignItems: 'center', height: 32, padding: '0 6px 0 12px', fontSize: 13, color: 'var(--ink2)', borderBottom: '1px solid var(--line)' }}>
            <span>id</span><span>name</span><span>spent</span>
            {cell('points', added, { color: 'var(--ct)', fontWeight: 650 })}
            <span data-w={byHand ? 'drift' : undefined} data-at="t" style={{ justifySelf: 'start' }}>{cell('vip', byHand, { color: 'var(--bad)', fontWeight: 650 })}</span>
          </div>
          <div style={{ height: 140, opacity: busy ? 0.5 : 1, transition: 'opacity 160ms' }}>
            {rows.map((p, i) => (
              <div key={p.name} style={{ display: 'grid', gridTemplateColumns: COLS, alignItems: 'center', height: 35, padding: '0 6px 0 12px', fontSize: 14.5, color: p.gone ? 'var(--ink3)' : undefined, textDecoration: p.gone ? 'line-through' : undefined }}>
                <span>{i + 1}</span><span>{p.name}</span><span>${p.spent}</span>
                {cell(p.points, added, { fontWeight: 650 })}
                {cell('no', byHand)}
                <button type="button" className="b icon ghost" data-w={i === 1 ? 'softdelete' : undefined} data-at="r" aria-label={p.gone ? `Bring ${p.name} back` : `Delete ${p.name}`} disabled={busy} onClick={() => hide(i)} style={{ width: 32, height: 32 }}>
                  {p.gone ? <Undo2 size={15} /> : <Trash2 size={15} />}
                </button>
              </div>
            ))}
          </div>
        </Bx>
        <Tx s={14.5} role="status" style={{ minHeight: 42 }}>{say}</Tx>
        <Row g={8} wrap>
          <Btn data-w="backfill" data-at="tl" style={small} disabled={!added || busy} onClick={fill}>Fill in old rows</Btn>
          <Btn style={small} disabled={busy} onClick={hand}>{byHand ? 'Undo the hand edit' : 'Edit live by hand'}</Btn>
        </Row>
        <Row g={10} j="space-between" style={{ borderTop: '1px solid var(--line)', paddingTop: 10 }}>
          <Tx s={14}>Copy saved at 9:40</Tx>
          <Row g={6}>
            <Btn data-w="restore" data-at="t" style={small} onClick={back}>Go back to it</Btn>
            <Btn v="icon" aria-label="Start over" style={{ width: 34, height: 34 }} onClick={() => (timers.current.forEach(clearTimeout), setBusy(false), setRows(PEOPLE), setAdded(false), setByHand(false), setSay('Live has files 6 and 7. File 8 is waiting to run.'))}><RotateCcw size={15} /></Btn>
          </Row>
        </Row>
      </Col>
    </Row>
  )
}
