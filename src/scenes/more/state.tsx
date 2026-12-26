import { useState } from 'react'
import { Minus, Plus, RotateCw, Server, ShoppingBag } from 'lucide-react'
import { Btn, Col, Flow, Pick, Row, Tick, Tx, useWhen, type Link, type SceneProps } from '../../ui/kit'

const HOMES = { card: 'In the card', top: 'At the top, handed down', context: 'Shared inside', store: 'In a store' }
type Home = keyof typeof HOMES
const TREE: Link[] = [['app', 'header'], ['app', 'page'], ['header', 'badge'], ['page', 'card']]
const SAY: Record<Home, string> = {
  card: 'Only the card knows the count. The badge still shows its own old number.',
  top: 'The top holds the count. Header and Page do not need it, they only pass it on.',
  context: 'The top shares the count. The badge and the card read it straight from there.',
  store: 'The count sits outside the tree. The badge and the card both listen to the store.',
}

export default function StateBoard({ sel }: SceneProps) {
  const [home, setHome] = useState<Home>('top')
  const [n, setN] = useState(2)
  const [size, setSize] = useState('large')
  const [keep, setKeep] = useState(true)
  const [act, setAct] = useState('add')
  const [was, setWas] = useState(1)
  const [run, setRun] = useState(0)
  const [real, setReal] = useState(5)
  const [copy, setCopy] = useState(5)
  const [note, setNote] = useState('')
  const move = (h: Home) => (setHome(h), setNote(''))
  useWhen(sel, { truth: () => home === 'card' && move('top'), local: () => move('card'), drilling: () => move('top'), contextp: () => move('context'), store: () => move('store'), stale: () => real === copy && setReal(real - 1) })
  const send = (a: string) => (setWas(n), setN(a === 'clear' ? 0 : Math.max(0, n + (a === 'add' ? 1 : -1))), setAct(a), setNote(''), setRun(run + 1))
  const reload = () => (keep || (setWas(0), setN(0)), setCopy(real), setNote(keep ? 'Reloaded. The count was saved, the size came from the address.' : 'Reloaded. The count is gone, but the size was in the address.'))
  const badge = home === 'card' ? 0 : n
  const direct: Link[] = home === 'context' ? [['app', 'badge', undefined, undefined, true], ['app', 'card', undefined, undefined, true]] : home === 'store' ? [['store', 'badge', undefined, undefined, true], ['store', 'card', undefined, undefined, true]] : []
  const trip = home === 'card' ? [] : home === 'top' ? ['app>header', 'header>badge', 'app>page', 'page>card'] : home === 'context' ? ['app>badge', 'app>card'] : ['store>badge', 'store>card']
  const has = <Tx mono s={13} style={{ padding: '1px 7px', borderRadius: 6, background: 'var(--c)', color: 'var(--ci)', fontWeight: 600 }}><span className="hide-s">count </span>{n}</Tx>
  const part = (id: string, on: boolean, area: string, kids: React.ReactNode, w?: string, at?: string) => (
    <div className="node" data-n={id} data-on={on ? '' : undefined} data-w={w} data-at={at} style={{ gridArea: area, minWidth: 0, minHeight: 58, padding: '8px 10px', zIndex: 1 }}>
      {kids}
    </div>
  )
  const passes = home === 'top'
  return (
    <Col g={12} style={{ width: 'min(100%, 590px)' }}>
      <Row g={8} wrap>
        <Row className="fieldbox" g={0} style={{ flex: '1 1 250px', fontFamily: 'var(--mono)', fontSize: 13.5 }}>
          soup.shop/menu
          <button type="button" data-w="urlstate" data-at="b" onClick={() => setSize(size === 'large' ? 'small' : 'large')} style={{ color: 'var(--ct)', fontWeight: 600 }}>
            ?size={size}
          </button>
        </Row>
        <Btn onClick={reload}>
          <RotateCw size={15} /> Reload
        </Btn>
        <Tick on={keep} set={setKeep} data-w="persist" data-at="tr">Save the count</Tick>
      </Row>
      <Pick v={home} set={move} of={HOMES} aria-label="Where the count lives" style={{ alignSelf: 'flex-start' }} />
      <Tx s={14} role="status" style={{ minHeight: 40 }}>{note || SAY[home]}</Tx>
      <Flow links={[...TREE, ...direct]} trip={trip} run={run} speed={260} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.35fr) minmax(0, 1.25fr)', gridTemplateAreas: '"app app store" "header page store" "badge card server"', gap: '24px clamp(12px, 4cqw, 34px)', alignItems: 'stretch' }}>
        {part('app', home === 'top' || home === 'context', 'app', <Row g={8} wrap j="center"><b>App</b>{(home === 'top' || home === 'context') && <span data-w="truth" data-at="r" style={{ display: 'flex' }}>{has}</span>}</Row>, home === 'context' ? 'contextp' : undefined, 'tl')}
        {part('header', passes, 'header', <><b>Header</b><small>{passes ? 'passes it on' : 'no count here'}</small></>)}
        {part('page', passes, 'page', <><b>Page</b><small>{passes ? 'passes it on' : 'no count here'}</small></>, passes ? 'drilling' : undefined, 'r')}
        {part('badge', home !== 'card', 'badge', <><Row g={6}><ShoppingBag size={17} aria-hidden /><b>{badge}</b></Row><span data-w="derived" data-at="b" style={{ fontSize: 14, fontVariantNumeric: 'tabular-nums' }}>${badge * (size === 'large' ? 8 : 6)}</span></>)}
        {part('card', true, 'card', (
          <>
            <b>Leek soup, {size}</b>
            <Row g={8}>
              <button className="b icon" aria-label="One less" onClick={() => send('remove')} style={{ width: 32, height: 32 }}><Minus size={15} /></button>
              <span data-w={home === 'card' ? 'local' : undefined} data-at="t"><b style={{ fontSize: 18, fontVariantNumeric: 'tabular-nums' }}>{n}</b></span>
              <button className="b icon main" aria-label="One more" onClick={() => send('add')} style={{ width: 32, height: 32 }}><Plus size={15} color="var(--ci)" /></button>
            </Row>
            <small data-w="stale" data-at="b" style={{ color: copy === real ? undefined : 'var(--bad)' }}>{copy} left{copy === real ? '' : ', it says'}</small>
          </>
        ))}
        <Col data-n="store" data-w="store" data-at="tr" g={6} p={10} style={{ gridArea: 'store', borderRadius: 14, background: home === 'store' ? 'color-mix(in oklab, var(--c) 9%, var(--s1))' : 'var(--s2)', boxShadow: home === 'store' ? '0 0 0 2.5px var(--c)' : 'none', zIndex: 1, transition: 'background 200ms' }}>
          <Row g={6} wrap style={{ minHeight: 24 }}><b>Store</b>{home === 'store' && <span data-w="truth" data-at="r">{has}</span>}</Row>
          <Tx s={13} m>Last change</Tx>
          <Tx mono s={13.5} data-w="action" data-at="r" style={{ alignSelf: 'flex-start', color: 'var(--ct)', fontWeight: 600 }}>"{act}"</Tx>
          <Tx mono s={13.5} data-w="reducer" data-at="r" style={{ alignSelf: 'flex-start' }}>{was} becomes {n}</Tx>
          <button className="b" onClick={() => send('clear')} style={{ marginTop: 'auto', minHeight: 32, fontSize: 14, background: 'var(--s1)' }}>Clear</button>
        </Col>
        <Col g={6} style={{ gridArea: 'server', zIndex: 1 }}>
          <Row data-w="serverstate" data-at="r" g={6} style={{ padding: '6px 10px', borderRadius: 10, background: 'var(--s2)', fontSize: 14 }}><Server size={16} aria-hidden /> <span><b>{real}</b> left</span></Row>
          <button className="b" disabled={!real} onClick={() => setReal(real - 1)} style={{ minHeight: 32, padding: '0 8px', fontSize: 13.5 }}>Sell one</button>
          <button className="b" data-w="refetch" data-at="b" onClick={() => setCopy(real)} style={{ minHeight: 32, padding: '0 8px', fontSize: 13.5 }}>Ask again</button>
        </Col>
      </Flow>
    </Col>
  )
}
