import { useEffect, useRef, useState } from 'react'
import { ChevronRight, Ear, Plus } from 'lucide-react'
import { Btn, Bx, Col, Row, Tick, Tx } from '../../ui/kit'
import { calm } from '../../lib'

const PATH = ['button', 'row', 'list', 'page'] as const
type Info = [string, string][]

export default function Events() {
  const [soups, setSoups] = useState(['Tomato', 'Leek'])
  const [text, setText] = useState('Miso')
  const [at, setAt] = useState(-1)
  const [end, setEnd] = useState(-1)
  const [last, setLast] = useState(0)
  const [stop, setStop] = useState(false)
  const [prevent, setPrevent] = useState(true)
  const [info, setInfo] = useState<Info>([['type', '"click"'], ['target', 'nothing yet'], ['x, y', '0, 0']])
  const [cart, setCart] = useState(0)
  const [joined, setJoined] = useState(true)
  const [drawer, setDrawer] = useState(false)
  const [ears, setEars] = useState(0)
  const [heard, setHeard] = useState(0)
  const [tidy, setTidy] = useState(false)
  const [blank, setBlank] = useState(false)
  const [said, setSaid] = useState(false)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const later = (ms: number, f: () => void) => void timers.current.push(window.setTimeout(f, calm() ? 0 : ms))

  /** The list is the one that reacts, so its work waits until the event has climbed that far. */
  const press = (e: React.MouseEvent, i: number) => {
    const box = e.currentTarget.closest('[data-page]')!.getBoundingClientRect()
    timers.current.forEach(clearTimeout)
    timers.current = []
    const top = stop ? 2 : 3
    setLast(i)
    setInfo([['type', '"click"'], ['target', `"add ${soups[i]}"`], ['x, y', `${Math.max(0, Math.round(e.clientX - box.left))}, ${Math.max(0, Math.round(e.clientY - box.top))}`]])
    setAt(0)
    setEnd(top)
    setSaid(false)
    for (let k = 1; k <= top; k++) later(k * 260, () => setAt(k))
    later(560, () => (setSaid(true), joined && setCart((c) => c + 1), setHeard(ears)))
    later(1700, () => (setAt(-1), setSaid(false)))
  }
  const send = (e: React.FormEvent) => {
    e.preventDefault()
    setInfo([['type', '"submit"'], ['target', 'the form'], ['default', prevent ? 'prevented' : 'reload the page']])
    if (prevent) return void (text.trim() && (setSoups([...soups.slice(0, 2), text.trim()]), setText('')))
    setBlank(true)
    later(500, () => (setBlank(false), setSoups(['Tomato', 'Leek']), setText(''), setCart(0), setEars(0), setHeard(0), setDrawer(false)))
  }
  const lit = (k: number) => ({ boxShadow: at === k ? '0 0 0 2.5px var(--c)' : '0 0 0 1px var(--line2)', background: at === k ? 'color-mix(in oklab, var(--c) 12%, var(--s1))' : 'var(--s1)', transition: 'background 160ms, box-shadow 160ms' })
  const tag = (t: string, says: string, w?: string) => (
    <Row g={6} style={{ height: 24 }}>
      <Tx b s={13.5}>{t}</Tx>
      <Row g={4} data-w={w} data-at="r"><Ear size={14} color="var(--ct)" aria-hidden /><Tx s={13} m>{says}</Tx></Row>
    </Row>
  )
  return (
    <Row wrap g={16} a="stretch" style={{ width: 'min(100%, 590px)' }}>
      <Col f="1 1 310px" g={10}>
        <Col data-page g={8} p={12} style={{ borderRadius: 14, position: 'relative', ...lit(3) }}>
          {tag('Page', 'listens for clicks', 'listener')}
          <Col g={7} p={10} style={{ borderRadius: 11, minHeight: 190, ...lit(2) }}>
            {tag('List', `one listener, ${soups.length} rows`, 'delegation')}
            {soups.map((s, i) => (
              <Row key={s + i} j="space-between" p="3px 4px 3px 12px" style={{ borderRadius: 9, ...lit(last === i ? 1 : 9) }}>
                <Tx s={14.5}>{s}</Tx>
                <button type="button" aria-label={`Add ${s}`} data-w={last === i ? 'target' : undefined} data-at="l" onClick={(e) => press(e, i)} className="b icon main" style={{ width: 34, height: 34, outline: at === 0 && last === i ? '2.5px solid var(--ink)' : 'none', outlineOffset: 2 }}>
                  <Plus size={17} color="var(--ci)" />
                </button>
              </Row>
            ))}
          </Col>
          <form onSubmit={send} style={{ display: 'flex', gap: 8 }}>
            <div className="fieldbox" data-w="keyevent" data-at="bl" style={{ flex: 1, minWidth: 0 }}>
              <input aria-label="A new soup" placeholder="A new soup" maxLength={14} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => setInfo([['type', '"keydown"'], ['target', 'the text box'], ['key', `"${e.key}"`]])} />
            </div>
            <button type="submit" className="b" data-w="submit" data-at="br">Save</button>
          </form>
          <i aria-hidden style={{ position: 'absolute', inset: 0, borderRadius: 14, background: 'var(--stage)', opacity: blank ? 1 : 0, pointerEvents: 'none', transition: 'opacity 150ms' }} />
        </Col>
        <Row data-w="bubble" data-at="tr" g={3} j="center" style={{ alignSelf: 'center', height: 28 }}>
          {PATH.map((k, i) => (
            <Row key={k} g={3}>
              {i > 0 && <ChevronRight size={14} color="var(--ink3)" aria-hidden />}
              <Tx s={14} style={{ padding: '2px 7px', borderRadius: 6, fontWeight: 600, background: at === i ? 'var(--c)' : 'transparent', color: at === i ? 'var(--ci)' : at > i ? 'var(--ct)' : end >= 0 && i > end ? 'var(--line2)' : 'var(--ink3)', transition: 'background 160ms' }}>{k}</Tx>
            </Row>
          ))}
        </Row>
        <Row wrap g={14} j="space-between">
          <Tick on={stop} set={setStop} data-w="stopprop" data-at="t">Stop at the list</Tick>
          <Tick on={prevent} set={setPrevent} data-w="prevent" data-at="t">Save without a reload</Tick>
        </Row>
      </Col>
      <Col f="1 1 220px" g={12}>
        <Bx data-w="payload" data-at="tr" p="12px 14px" g={5}>
          <Tx b s={14}>What happened</Tx>
          {info.map(([k, v]) => (
            <Row key={k} j="space-between" g={8}>
              <Tx mono s={13} m>{k}</Tx>
              <Tx mono s={13} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{v}</Tx>
            </Row>
          ))}
        </Bx>
        <Bx p={14} g={10} style={{ flex: 1 }}>
          <Tx mono s={13.5} data-w="emit" data-at="tl" style={{ alignSelf: 'flex-start', padding: '5px 9px', borderRadius: 7, background: said ? 'var(--c)' : 'var(--s2)', color: said ? 'var(--ci)' : 'var(--ink)', transition: 'background 160ms' }}>
            emit(<span data-w="custom" data-at="br">"soup added"</span>)
          </Tx>
          <Tx s={13} m>Who hears it</Tx>
          <Row j="space-between" g={8}>
            <Tx s={14.5}>Badge: <b>{cart}</b></Tx>
            <Tick on={joined} set={setJoined} data-w="subscribe" data-at="t">Listening</Tick>
          </Row>
          <i style={{ height: 1, background: 'var(--line)' }} />
          <Row j="space-between" g={8}>
            <Tx s={14.5}>Drawer, <b>{ears}</b> listening</Tx>
            <Btn style={{ minHeight: 32, padding: '0 10px', fontSize: 14, minWidth: 62 }} onClick={() => (setHeard(0), drawer ? tidy && setEars(0) : setEars(ears + 1), setDrawer(!drawer))}>{drawer ? 'Close' : 'Open'}</Btn>
          </Row>
          <Tx s={13} m style={{ minHeight: 36, color: heard > 1 ? 'var(--bad)' : undefined }}>{heard > 1 ? `Reacted ${heard} times to one press.` : heard ? 'Reacted once. Good.' : ears && !drawer ? 'Closed, but it still listens.' : 'Open and close it a few times, then add a soup.'}</Tx>
          <Tick on={tidy} set={(v) => (setTidy(v), v && setEars(drawer ? 1 : 0), setHeard(0))} data-w="cleanup" data-at="r">Stop when closed</Tick>
        </Bx>
      </Col>
    </Row>
  )
}
