import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, ChevronLeft, Paintbrush, Send, Smartphone } from 'lucide-react'
import { calm } from '../../lib'
import { Btn, Col, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'

type Way = { w: string; t: string; rows: [string, string?][]; own?: boolean; air?: boolean; hot: string }
/** Who writes what. A row with one name is written once and used by both phones. */
const WAYS: Way[] = [
  { w: 'nativea', t: 'Two separate apps', rows: [['Swift screens', 'Kotlin screens'], ['Swift rules', 'Kotlin rules'], ['iPhone tools', 'Android tools']], own: true, hot: 'Two projects, so you change it twice. Often the app also starts over.' },
  { w: 'reactnative', t: 'JavaScript, real buttons', rows: [['Screens in JavaScript'], ['Rules in JavaScript'], ['Swift bridge', 'Kotlin bridge']], own: true, air: true, hot: 'Changed while it runs. The plants stay counted.' },
  { w: 'flutter', t: 'Dart, drawn buttons', rows: [['Screens in Dart'], ['Rules in Dart'], ['Swift bridge', 'Kotlin bridge']], hot: 'Changed while it runs. The plants stay counted.' },
  { w: 'webviewx', t: 'A website in an app', rows: [['Your website'], ['Your website'], ['Thin Swift app', 'Thin Kotlin app']], air: true, hot: 'Changed while it runs. The plants stay counted.' },
  { w: 'pwan', t: 'A website, no store', rows: [['Your website'], ['Your website'], ['iPhone browser', 'Android browser']], air: true, hot: 'Changed while it runs. The plants stay counted.' },
]
const TINT = ['var(--c)', '#15803d', '#b4470c']
const PEOPLE = [15, 16, 16, 17, 18, 18, 26, 26]

export default function Native({ sel }: SceneProps) {
  const [k, setK] = useState(0)
  const [tint, setTint] = useState(0)
  const [typo, setTypo] = useState(true)
  const [wait, setWait] = useState(false)
  const [done, setDone] = useState(1)
  const [remind, setRemind] = useState(true)
  const [oldest, setOldest] = useState(17)
  const [say, setSay] = useState('Pick a way. Pieces written once join up.')
  const t = useRef(0)
  useEffect(() => () => clearTimeout(t.current), [])
  const w = WAYS[k]
  const pick = (i: number) => (clearTimeout(t.current), setWait(false), setK(i), setTypo(true), setSay(WAYS[i].rows.filter((r) => !r[1]).length + ' of 3 pieces are written once.'))
  const only = (ok: boolean, i: number) => () => void (ok || pick(i))
  useWhen(sel, { swift: only(k === 0, 0), kotlin: only(k === 0, 0), sharedcode: only(k > 0, 1), crossp: only(k === 1 || k === 2, 1), nativemodule: only(k === 1 || k === 2, 1), ota: only(!!w.air, 1) })
  const paint = () => (setTint((tint + 1) % 3), k === 0 && setDone(0), setSay(w.hot))
  const fix = () => {
    if (w.air) return (setTypo(false), setSay(k === 1 ? 'Sent straight to the phones. No store needed.' : 'The website changed, so every phone has it.'))
    setWait(true)
    setSay('Somebody at the store checks it first...')
    t.current = window.setTimeout(() => (setWait(false), setTypo(false), setSay('The store said yes. Now people have to update.')), calm() ? 0 : 1800)
  }
  const phone = (droid: boolean) => {
    const mat = w.own ? droid : k === 2
    const web = k > 2
    const sw: CSSProperties = mat ? { width: 40, height: 23, borderRadius: 99, background: remind ? TINT[tint] : 'var(--s1)', boxShadow: remind ? 'none' : 'inset 0 0 0 2px var(--ink3)' } : web ? { width: 20, height: 20, borderRadius: 4, background: remind ? TINT[tint] : 'var(--s1)', boxShadow: remind ? 'none' : 'inset 0 0 0 2px var(--ink3)' } : { width: 42, height: 25, borderRadius: 99, background: remind ? TINT[tint] : 'var(--s3)' }
    const knob: CSSProperties = mat ? { width: remind ? 17 : 11, height: remind ? 17 : 11, left: remind ? 20 : 6, background: remind ? '#fff' : 'var(--ink3)' } : web ? { width: 8, height: 8, left: 6, borderRadius: 2, background: remind ? '#fff' : 'transparent' } : { width: 21, height: 21, left: remind ? 19 : 2, background: '#fff' }
    return (
      <div style={{ flex: '0 1 172px', padding: 6, borderRadius: 27, background: '#17191d', boxShadow: '0 0 0 1px var(--line2)' }}>
        <Col g={9} p="10px 11px 12px" style={{ height: 196, borderRadius: 21, background: 'var(--s1)', fontSize: 13.5 }}>
          <Row data-w={droid ? undefined : 'convention'} data-at="t" g={5} style={{ height: 24, position: 'relative' }}>
            {!mat && !web ? <><ChevronLeft size={18} color={TINT[tint]} style={{ marginLeft: -5 }} /><b style={{ position: 'absolute', inset: 0, textAlign: 'center', lineHeight: '24px' }}>Plants</b></> : web ? <u style={{ color: TINT[tint] }}>Back to plants</u> : <><ArrowLeft size={17} /><b style={{ marginLeft: 5, fontSize: 15 }}>Plants</b></>}
          </Row>
          <div style={{ font: '700 20px/1.1 var(--display)' }}>{typo ? 'Watr today' : 'Water today'}</div>
          <Tx s={13} m>{done} of 3 done</Tx>
          <button type="button" role="switch" aria-checked={remind} onClick={() => setRemind(!remind)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 28 }}>Remind me<span style={{ position: 'relative', ...sw }}><i style={{ position: 'absolute', top: '50%', translate: '0 -50%', borderRadius: 99, ...knob }} /></span></button>
          <button type="button" onClick={() => setDone(done === 3 ? 0 : done + 1)} style={{ marginTop: 'auto', height: 36, fontWeight: 650, color: '#fff', background: TINT[tint], borderRadius: mat ? 99 : web ? 4 : 11 }}>Water one</button>
        </Col>
      </div>
    )
  }
  const cell = (t: string, i: number, both: boolean, tag?: string) => (
    <div key={t + i} data-w={tag} data-at={both ? 'r' : 'l'} style={{ flex: 1, minWidth: 0, height: 28, borderRadius: 7, fontSize: 13, fontWeight: 600, lineHeight: '29px', textAlign: 'center', whiteSpace: 'nowrap', background: both ? 'var(--c)' : 'var(--s3)', color: both ? 'var(--ci)' : 'var(--ink)' }}>{t}</div>
  )
  return (
    <Row wrap g="14px 26px" a="stretch" style={{ width: 'min(100%, 600px)' }}>
      <Col f="1 1 200px" g={6}>
        <Col g={3} role="group" aria-label="Way of making it">
          {WAYS.map((x, i) => (
            <button key={x.w} type="button" data-w={x.w} data-at="l" aria-pressed={i === k} onClick={() => pick(i)} style={{ height: 35, padding: '0 13px', textAlign: 'left', borderRadius: 9, fontSize: 14.5, fontWeight: 600, color: i === k ? 'var(--ci)' : 'var(--ink)', background: i === k ? 'var(--c)' : 'var(--s2)', transition: 'background 180ms, color 180ms' }}>{x.t}</button>
          ))}
        </Col>
        <Row g={6} style={{ paddingTop: 10 }}>
          <Btn data-w="hotreload" data-at="t" onClick={paint} style={{ flex: 1, padding: 0 }}><Paintbrush size={15} /> New color</Btn>
          <Btn data-w={w.air ? 'ota' : undefined} data-at="t" onClick={fix} disabled={wait || !typo} style={{ flex: 1, padding: 0 }}><Send size={15} /> Fix "Watr"</Btn>
        </Row>
        <Tx s={14} role="status" style={{ height: 58, color: 'var(--ink2)' }}>{say}</Tx>
      </Col>
      <Col f="1 1 330px" g={12}>
        <Row g={14} j="center">{phone(false)}{phone(true)}</Row>
        <Col g={4}>
          {w.rows.map(([a, b], r) => (
            <Row key={r} g={8} data-w={r === 2 && (k === 1 || k === 2) ? 'nativemodule' : undefined} data-at="r">
              {b ? [cell(a, 0, false, k || r ? undefined : 'swift'), cell(b, 1, false, k || r ? undefined : 'kotlin')] : cell(a, 0, true, r ? undefined : 'sharedcode')}
            </Row>
          ))}
          <Tx s={13} m style={{ textAlign: 'center' }}><span data-w={k === 1 || k === 2 ? 'crossp' : undefined} data-at="r">{k ? 'one project, two phones' : 'two projects, two phones'}</span></Tx>
        </Col>
        <Row wrap j="space-between" g="6px 10px">
          <Row data-w="minos" data-at="l" g={6}><Tx s={13} m>iOS</Tx><div className="pick" role="group">{[16, 17, 18, 26].map((v) => <button key={v} type="button" aria-pressed={v === oldest} onClick={() => setOldest(v)} style={{ padding: '0 9px' }}>{v}</button>)}</div><Tx s={13} m>or newer</Tx></Row>
          <Row g={1} aria-label={`${PEOPLE.filter((p) => p >= oldest).length} of 8 customers can install it`} role="img">{PEOPLE.map((p, i) => <Smartphone key={i} size={18} color={p >= oldest ? 'var(--ct)' : 'var(--ink3)'} fill={p >= oldest ? 'color-mix(in oklab, var(--c) 40%, var(--s1))' : 'none'} opacity={p >= oldest ? 1 : 0.4} style={{ transition: 'opacity 200ms' }} />)}<Tx s={13} m style={{ marginLeft: 5 }}>{PEOPLE.filter((p) => p >= oldest).length} of 8 customers</Tx></Row>
        </Row>
      </Col>
    </Row>
  )
}
