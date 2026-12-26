import { useState } from 'react'
import { Check, Plus, Tag, TriangleAlert, Wrench, X } from 'lucide-react'
import { Bx, Col, Row, Tx } from '../../ui/kit'

type V = [number, number, number]
type Stage = '' | 'beta' | 'rc'
const up = ([a, b, c]: V, k: number): V => (k === 0 ? [a + 1, 0, 0] : k === 1 ? [a, b + 1, 0] : [a, b, c + 1])
const KINDS = [
  { t: 'Break the old way', i: TriangleAlert, says: 'Careful. Old code may stop working.', log: ['Removed: total(). Use sum().', 'Changed: price is now amount.', 'Removed: old login.'] },
  { t: 'Add something', i: Plus, says: 'New things came. Old code still works.', log: ['Added: gift cards.', 'Added: pay in euros.', 'Added: order notes.'] },
  { t: 'Fix a mistake', i: Wrench, says: 'Only repairs. Safe to update.', log: ['Fixed: total was a cent off.', 'Fixed: empty cart crash.', 'Fixed: dates in Canada.'] },
]
type Entry = { v: string; t: string; old?: boolean }
const START: Entry[] = [{ v: '2.4.1', t: 'Fixed: slow checkout.' }, { v: '2.4.0', t: 'Added: sum().', old: true }, { v: '2.3.0', t: 'Added: discounts.' }]
const write = (cur: V, pre: Stage, n: number) => cur.join('.') + (pre && `-${pre}.${n}`)

export default function Versions() {
  // final is the last version for everyone, two is the newest finished 2.x, size is the biggest change waiting in a test version.
  const [s, setS] = useState({ cur: [2, 4, 1] as V, final: [2, 4, 1] as V, two: '2.4.1', pre: '' as Stage, n: 0, size: 2, last: 2, log: START, count: [0, 0, 0] })
  const [rule, setRule] = useState<'range' | 'pin' | 'any'>('range')
  const make = (k: number) => {
    const size = s.pre ? Math.min(s.size, k) : k
    const cur = up(s.final, size)
    const n = s.pre ? (cur.join() === s.cur.join() ? s.n + 1 : 1) : 0
    const count = s.count.map((x, i) => x + +(i === k))
    const log = [{ v: write(cur, s.pre, n), t: KINDS[k].log[s.count[k] % 3] }, ...s.log].slice(0, 40)
    setS({ ...s, cur, n, size, last: k, count, log, ...(s.pre ? {} : { final: cur, two: cur[0] === 2 ? cur.join('.') : s.two }) })
  }
  const stage = (pre: Stage) => {
    if (pre === s.pre) return
    if (!pre) return setS({ ...s, pre, n: 0, last: s.size, final: s.cur, two: s.cur[0] === 2 ? s.cur.join('.') : s.two, log: [{ v: s.cur.join('.'), t: 'Finished. Out for everyone.' }, ...s.log] })
    const cur = s.pre ? s.cur : up(s.final, 1)
    setS({ ...s, cur, pre, n: 1, ...(s.pre ? {} : { size: 1, last: 1 }), log: [{ v: write(cur, pre, 1), t: pre === 'beta' ? 'Added: a new cart, to try out.' : 'Ready, unless you find a problem.' }, ...s.log] })
  }
  const gets = { range: s.two, pin: '2.4.1', any: s.final.join('.') }[rule]
  const broken = +gets.split('.')[0] > 2
  const digit = (i: number, w: string) => (
    <span data-w={w} data-at="b" style={{ display: 'inline-block', minWidth: '.62em', textAlign: 'center' }}>
      <span key={s.cur[i]} className="fadein" style={{ display: 'inline-block', color: i === (s.pre ? s.size : s.last) ? 'var(--ct)' : undefined }}>{s.cur[i]}</span>
    </span>
  )
  const step = (k: Stage, t: string, w?: string) => (
    <button type="button" aria-pressed={s.pre === k} disabled={k === 'beta' && s.pre === 'rc'} data-w={s.pre === k ? undefined : w} data-at="t" onClick={() => stage(k)} style={{ opacity: k === 'beta' && s.pre === 'rc' ? 0.45 : 1 }}>{t}</button>
  )
  return (
    <Col g={14} style={{ width: 'min(100%, 600px)' }}>
      <Row wrap j="space-between" a="flex-end" g="6px 16px">
        <Col g={4} style={{ flex: '1 1 300px' }}>
          <Tx m s={13}>shop-kit, a package other people use</Tx>
          <div style={{ font: '700 clamp(52px, 12cqw, 76px)/1 var(--display)', letterSpacing: '-.02em', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', height: 80, display: 'flex', alignItems: 'center' }}>
            <span data-w="semver" data-at="tl">{digit(0, 'major')}.{digit(1, 'minor')}.{digit(2, 'patchv')}</span>
            {s.pre && <span key={s.pre + s.n} className="fadein" data-w={s.pre === 'beta' ? 'betav' : 'rc'} data-at="t" style={{ font: '600 clamp(17px, 4.4cqw, 26px)/1 var(--mono)', color: 'var(--ct)', marginLeft: 6 }}>-{s.pre}.{s.n}</span>}
          </div>
        </Col>
        <Col g={6} a="flex-start" style={{ paddingBottom: 8 }}>
          <Tx m s={13}>Who gets it?</Tx>
          <div className="pick" role="group">
            {step('beta', 'Testers', 'betav')}
            {step('rc', 'Last check', 'rc')}
            {step('', 'Everyone')}
          </div>
        </Col>
      </Row>
      <Tx b s={15} role="status" style={{ height: 21, color: s.last === 0 && !s.pre ? 'var(--bad)' : undefined }}>{s.pre ? 'Not final. Only people who ask for it get it.' : KINDS[s.last].says}</Tx>
      <Row g={8}>
        {[2, 1, 0].map((k) => {
          const { t, i: I } = KINDS[k]
          return (
            <button key={k} type="button" data-w={k ? undefined : 'breaking'} data-at="tr" className={'b ' + (k === 2 ? 'main' : 'quiet')} disabled={s.pre === 'rc' && k < 2} onClick={() => make(k)} style={{ flex: 1, minHeight: 50, padding: '4px 8px', whiteSpace: 'normal', lineHeight: 1.15, fontSize: 'clamp(14px, 2.6cqw, 15px)' }}>
              <I size={16} className="hide-s" style={{ flex: 'none' }} /> {t}
            </button>
          )
        })}
      </Row>
      <Row wrap g={12} a="stretch">
        <Bx data-w="changelog" data-at="tl" f="1 1 300px" p="10px 14px 4px" g={4} style={{ height: 190 }}>
          <b>What changed</b>
          <Col g={0} style={{ overflow: 'auto', flex: 1, scrollbarWidth: 'thin' }}>
            {s.log.map((e, i) => (
              <Row key={s.log.length - i} g={10} a="flex-start" style={{ padding: '6px 0', borderBottom: '1px solid var(--line)', fontSize: 14, flex: 'none' }}>
                <Row data-w={i ? undefined : 'releasetag'} data-at="r" g={4} style={{ font: '600 13px/1.5 var(--mono)', flex: 'none' }}><Tag size={13} color="var(--ct)" />v{e.v}</Row>
                <span>{e.t}{e.old && <span data-w="deprecated" data-at="b"> <s>total()</s> goes away in 3.0.</span>}</span>
              </Row>
            ))}
          </Col>
        </Bx>
        <Bx f="1 1 250px" p="10px 14px" g={8} style={{ height: 190 }}>
          <b>Mina's shop uses it</b>
          <div className="pick" role="group" style={{ alignSelf: 'flex-start' }}>
            <button type="button" aria-pressed={rule === 'pin'} data-w="pinned" data-at="b" onClick={() => setRule('pin')}>2.4.1</button>
            <button type="button" aria-pressed={rule === 'range'} data-w="versionrange" data-at="b" onClick={() => setRule('range')}>^2.4.0</button>
            <button type="button" aria-pressed={rule === 'any'} onClick={() => setRule('any')}>newest</button>
          </div>
          <Tx s={14} style={{ height: 38 }}>{{ pin: 'This one and nothing else.', range: 'Anything newer, but below 3.0.0.', any: 'Whatever is newest, ready or not.' }[rule]}<br />Installed now: <b>{gets}</b></Tx>
          <Row g={6} role="status" style={{ fontSize: 14, fontWeight: 650, color: broken ? 'var(--bad)' : 'var(--ok)' }}>{broken ? <X size={17} strokeWidth={3} /> : <Check size={17} strokeWidth={3} />}{broken ? 'Broken. Old code needs a change.' : 'The shop works'}</Row>
          <span style={{ marginTop: 'auto' }}><Tx s={13} m data-w="lts" data-at="r">Version 2 gets repairs until 2029</Tx></span>
        </Bx>
      </Row>
    </Col>
  )
}
