import { useRef, useState } from 'react'
import { Btn, Col, Flow, Row, Tx, useWhen, type Link, type SceneProps } from '../../ui/kit'

type S = { n: Record<string, number>; on: string; list: string[]; say: string }
type Part = [id: string, title: string, sub: (s: S) => string, col: number, row: number]
type Act = [label: string, go: (s: S) => { trip: string[] } & Partial<S>]
type Def = { id: string; plain: string; spot: string | ((s: S) => string); idle: string; parts: Part[]; links: Link[]; acts: Act[]; start?: Partial<S> }
const N = (s: S, k: string) => s.n[k] ?? 0
const plus = (s: S, ...ks: string[]) => ({ ...s.n, ...Object.fromEntries(ks.map((k) => [k, N(s, k) + 1])) })
const text = (t: string) => () => t
const to = (from: string, ...ids: string[]): Link[] => ids.map((k) => [from, k])

const DEFS: Def[] = [
  { id: 'singleton', plain: 'One copy, shared by all', spot: 'one', idle: 'Two pages need the settings. There is only one settings object.', parts: [['a', 'Menu page', text('needs settings'), 1, 1], ['b', 'Cart page', text('needs settings'), 1, 3], ['one', 'Settings', (s) => `made once, used ${N(s, 'u')} times`, 3, 2]], links: [['a', 'one'], ['b', 'one']],
    acts: ['a', 'b'].map((k, i) => [['Menu asks', 'Cart asks'][i], (s) => ({ trip: [k + '>one', 'one>' + k], n: plus(s, 'u'), say: 'It gets the same object the other page uses. Nobody makes a second one.' })] as Act) },
  { id: 'factory', plain: 'Someone else builds it', spot: 'f', idle: 'Say what you need. The factory knows how to build each kind.', parts: [['you', 'Your code', text('just asks'), 1, 2], ['f', 'Factory', text('picks and builds'), 2, 2], ['e', 'Email', (s) => `${N(s, 'e')} made`, 3, 1], ['t', 'Text', (s) => `${N(s, 't')} made`, 3, 2], ['p', 'Alert', (s) => `${N(s, 'p')} made`, 3, 3]], links: [['you', 'f'], ...to('f', 'e', 't', 'p')],
    acts: [['Email', 'e'], ['Text', 't'], ['Alert', 'p']].map(([l, k]) => [l, (s) => ({ trip: ['you>f', 'f>' + k], n: plus(s, k), say: `You asked for "${l.toLowerCase()}". The factory built it, with all its settings.` })] as Act) },
  { id: 'observer', plain: 'Tell me when it changes', spot: 'b', idle: 'Three parts watch the cart. The cart keeps a list of who is watching.', parts: [['c', 'Cart', (s) => `${N(s, 'c')} soups`, 1, 2], ['b', 'Badge', (s) => `shows ${N(s, 'c')}`, 3, 1], ['t', 'Total', (s) => `$${N(s, 'c') * 8}`, 3, 2], ['k', 'Stock', (s) => `${9 - N(s, 'c')} left`, 3, 3]], links: to('c', 'b', 't', 'k'),
    acts: [['Add a soup', (s) => (N(s, 'c') > 8 ? { trip: [], say: 'Sold out.' } : { trip: ['c>b', 'c>t', 'c>k'], n: plus(s, 'c'), say: 'The cart changed, so it told everyone on its list.' })]] },
  { id: 'pubsub', plain: 'Shout into a channel', spot: 'ch', idle: 'Orders posts to a channel. It has no idea who is listening.', parts: [['o', 'Orders', text('posts the news'), 1, 2], ['ch', 'Channel', text('"order paid"'), 2, 2], ['k', 'Kitchen', (s) => `heard ${N(s, 'x')}`, 3, 1], ['e', 'Emails', (s) => `heard ${N(s, 'x')}`, 3, 2], ['r', 'Reports', (s) => `heard ${N(s, 'x')}`, 3, 3]], links: [['o', 'ch'], ...to('ch', 'k', 'e', 'r')],
    acts: [['Order paid', (s) => ({ trip: ['o>ch', 'ch>k', 'ch>e', 'ch>r'], n: plus(s, 'x'), say: 'The channel passed it on. Orders never spoke to the kitchen.' })]] },
  { id: 'adapter', plain: 'Make two things fit', spot: 'ad', idle: 'The new app and the old printer speak different languages.', parts: [['a', 'New app', text('says "leek"'), 1, 2], ['ad', 'Adapter', text('translates'), 2, 2], ['p', 'Old printer', (s) => s.on || 'only knows codes', 3, 2]], links: [['a', 'ad'], ['ad', 'p']],
    acts: [['Leek', '07'], ['Miso', '12']].map(([l, k]) => [`Print ${l}`, () => ({ trip: ['a>ad', 'ad>p'], on: `got SOUP#${k}`, say: `The app said "${l.toLowerCase()}". The adapter turned it into SOUP#${k}. Neither side had to change.` })] as Act) },
  { id: 'strategy', plain: 'Swap the rule', spot: (s) => s.on, start: { on: 'none' }, idle: 'Three soups at $10 each. The checkout does not care which rule does the math.', parts: [['c', 'Checkout', (s) => `to pay: $${{ ten: 30 * 0.9, free: 30 - 10, none: 30 }[s.on]}`, 1, 2], ['none', 'No offer', text('full price'), 3, 1], ['ten', 'Ten percent', text('10% off all'), 3, 2], ['free', 'Buy two', text('third is free'), 3, 3]], links: to('c', 'none', 'ten', 'free'),
    acts: [['No offer', 'none'], ['Ten percent', 'ten'], ['Buy two', 'free']].map(([l, k]) => [l, () => ({ trip: ['c>' + k, k + '>c'], on: k, say: 'Same checkout, different rule plugged in.' })] as Act) },
  { id: 'injection', plain: 'Hand it what it needs', spot: 's', start: { on: 'r' }, idle: 'The order service needs a mailer. It does not make one, it is given one.', parts: [['u', 'Startup', text('decides which'), 1, 2], ['r', 'Real mailer', (s) => `${N(s, 'r')} sent`, 2, 1], ['f', 'Fake mailer', (s) => `${N(s, 'f')} pretended`, 2, 3], ['s', 'Order service', (s) => `was given the ${s.on === 'r' ? 'real' : 'fake'} one`, 3, 2]], links: [['u', 'r'], ['u', 'f'], ['r', 's'], ['f', 's']],
    acts: [['Real run', 'r'], ['Test run', 'f']].map(([l, k]) => [l, (s) => ({ trip: ['u>' + k, k + '>s'], on: k, n: plus(s, k), say: k === 'f' ? 'In a test it gets the fake mailer, so no customer gets an email.' : 'In real life it gets the mailer that sends.' })] as Act) },
  { id: 'repository', plain: 'One door to the data', spot: 'r', start: { on: 'db' }, idle: 'The page asks for soups. It never sees where they are kept.', parts: [['p', 'Menu page', text('"soups, please"'), 1, 2], ['r', 'Soup repository', text('knows where'), 2, 2], ['db', 'Database', (s) => `asked ${N(s, 'db')} times`, 3, 1], ['f', 'Test file', (s) => `asked ${N(s, 'f')} times`, 3, 3]], links: [['p', 'r'], ['r', 'db'], ['r', 'f']],
    acts: [['Database', 'db'], ['Test file', 'f']].map(([l, k]) => [`Use the ${l.toLowerCase()}`, (s) => ({ trip: ['p>r', 'r>' + k, k + '>r', 'r>p'], on: k, n: plus(s, k), say: 'The page got its soups. If the storage moves, only the repository changes.' })] as Act) },
  { id: 'decorator', plain: 'Wrap it with an extra', spot: 'w', idle: 'Get soups is slow. The wrapper adds a memory without touching it.', parts: [['y', 'Your code', text('calls it as usual'), 1, 2], ['w', 'Wrapper', (s) => (N(s, 'c') ? 'remembers it' : 'empty memory'), 2, 2], ['g', 'Get soups', (s) => `slow, ran ${N(s, 'g')} times`, 3, 2]], links: [['y', 'w'], ['w', 'g']],
    acts: [['Get soups', (s) => (N(s, 'c') ? { trip: ['y>w', 'w>y'], say: 'The wrapper remembered. The slow part did not run.' } : { trip: ['y>w', 'w>g', 'g>w', 'w>y'], n: { ...plus(s, 'g'), c: 1 }, say: 'First time, so the slow part had to run. Try again.' })], ['Forget', (s) => ({ trip: [], n: { ...s.n, c: 0 }, say: 'Memory emptied.' })]] },
  { id: 'facade', plain: 'One button for many', spot: 'f', idle: 'Opening the shop takes three systems. You only see one button.', parts: [['y', 'Your code', (s) => (N(s, 'o') ? 'called open()' : 'calls open()'), 1, 2], ['f', 'Shop', text('open() and close()'), 2, 2], ...['Lights', 'Oven', 'Till'].map((t, i) => [t, t, (s: S) => (N(s, 'o') ? 'on' : 'off'), 3, i + 1] as Part)], links: [['y', 'f'], ...to('f', 'Lights', 'Oven', 'Till')],
    acts: [['Open', 1], ['Close', 0]].map(([l, v]) => [l as string, () => ({ trip: ['y>f', 'f>Lights', 'f>Oven', 'f>Till'], n: { o: v as number }, say: `One call, and all three switched ${v ? 'on' : 'off'} in the right order.` })] as Act) },
  { id: 'statemachine', plain: 'Only these steps allowed', spot: (s) => s.on, start: { on: 'wait' }, idle: 'An order is in one state at a time. Try a step that is not allowed.', parts: [['wait', 'Waiting', text('can start'), 1, 1], ['cook', 'Cooking', text('can finish'), 3, 1], ['done', 'Ready', text('can be served'), 2, 3]], links: [['wait', 'cook', undefined, 'start'], ['cook', 'done', undefined, 'finish'], ['done', 'wait', undefined, 'serve']],
    acts: [['Start', 'wait', 'cook'], ['Finish', 'cook', 'done'], ['Serve', 'done', 'wait']].map(([l, a, z]) => [l, (s) => (s.on === a ? { trip: [a + '>' + z], on: z, say: `${l} was allowed, so the order moved on.` } : { trip: [], say: `Refused. You cannot ${l.toLowerCase()} from here.` })] as Act) },
  { id: 'command', plain: 'Actions you can undo', spot: 'l', idle: 'Every action is saved as a small object, so it can be taken back.', parts: [['b', 'Buttons', text('make commands'), 1, 2], ['l', 'History', (s) => s.list.slice(-3).join(', ') || 'empty', 2, 2], ['p', 'The pot', (s) => `${s.list.filter((x) => x === 'salt').length} salt, ${s.list.filter((x) => x === 'leek').length} leek`, 3, 2]], links: [['b', 'l'], ['l', 'p']],
    acts: [...['salt', 'leek'].map((k) => [`Add ${k}`, (s: S) => ({ trip: ['b>l', 'l>p'], list: [...s.list, k].slice(-9), say: `"Add ${k}" is now in the history.` })] as Act), ['Undo', (s) => (s.list.length ? { trip: ['b>l', 'l>p'], list: s.list.slice(0, -1), say: `Took back "add ${s.list.at(-1)}".` } : { trip: [], say: 'Nothing left to undo.' })]] },
]
const fresh = (d: Def): S => ({ n: {}, on: '', list: [], say: d.idle, ...d.start })

export default function Patterns({ sel }: SceneProps) {
  const [d, setD] = useState(DEFS[2])
  const [s, setS] = useState(() => fresh(DEFS[2]))
  const [go, setGo] = useState<{ run: number; trip: string[] }>({ run: 0, trip: [] })
  const menu = useRef<HTMLDivElement>(null)
  const open = (k: Def) => k !== d && (setD(k), setS(fresh(k)), setGo({ run: 0, trip: [] }))
  useWhen(sel, Object.fromEntries(DEFS.map((k) => [k.id, () => void (menu.current?.matches(':hover') || open(k))])))
  const spot = typeof d.spot === 'string' ? d.spot : d.spot(s)
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, width: 'min(100%, 596px)' }}>
      <Col g={14} style={{ order: 2, flex: '99 1 340px' }}>
        <Flow key={d.id} links={d.links} trip={go.trip} run={go.run} speed={340} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gridTemplateRows: 'repeat(3, 84px)', gap: '22px clamp(18px, 6cqw, 34px)' }}>
          {d.parts.map(([id, t, sub, col, row]) => (
            <div key={id} className="node" data-n={id} data-w={id === spot ? d.id : undefined} data-at="t" data-on={id === spot ? '' : undefined} style={{ gridColumn: col, gridRow: row, minWidth: 0, padding: '6px 7px', zIndex: 1 }}>
              <b style={{ fontSize: 14.5 }}>{t}</b>
              <small>{sub(s)}</small>
            </div>
          ))}
        </Flow>
        <Tx s={14.5} role="status" style={{ height: 44 }}>{s.say}</Tx>
        <Row g={8} wrap style={{ height: 40 }}>
          {d.acts.map(([l, act], i) => (
            <Btn key={l} v={i ? 'quiet' : 'main'} style={{ padding: '0 13px' }} onClick={() => { const { trip, ...next } = act(s); setS({ ...s, ...next }); setGo({ run: go.run + 1, trip }) }}>
              {l}
            </Btn>
          ))}
        </Row>
      </Col>
      <div ref={menu} role="group" aria-label="Patterns" style={{ order: 1, flex: '1 1 188px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 2, alignContent: 'start' }}>
        {DEFS.map((k) => (
          <button key={k.id} type="button" data-w={k.id} data-at="r" aria-pressed={k === d} onClick={() => open(k)} style={{ minHeight: 34, padding: '0 10px', borderRadius: 8, textAlign: 'left', fontSize: 14, fontWeight: 550, background: k === d ? 'color-mix(in oklab, var(--c) 14%, var(--s1))' : 'transparent', color: k === d ? 'var(--ct)' : 'var(--ink2)', transition: 'background 180ms' }}>
            {k.plain}
          </button>
        ))}
      </div>
    </div>
  )
}
