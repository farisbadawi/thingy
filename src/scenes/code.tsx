import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ChevronRight, Play, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { calm } from '../lib'
import { Btn, Bx, Col, Dial, Pick, Row, Src, Tick, Tx, Win, parse, useFlash, useWhen, type SceneProps } from '../ui/kit'

const wide = (n: number): CSSProperties => ({ width: `min(100%, ${n}px)` })
const mono: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 14 }

function Program() {
  const [price, setPrice] = useState(40)
  const [member, setMember] = useState(true)
  const [out, setOut] = useState<string[]>([])
  const run = () => setOut((o) => [...o.slice(-2), `Total: $${(member ? price * 0.9 : price) * 3}`])
  return (
    <Row wrap g={16} a="stretch" style={wide(620)}>
      <Src
        style={{ flex: '1 1 360px' }}
        t={`
<<comment|// Members pay 10% less>>
const <<constant@t|DISCOUNT>> = <<number@t|0.1>>

<<function@l|function>> finalPrice(<<parameter@t|price>>) {
  <<conditional@l|if>> (<<boolean@t|isMember>>) {
    price = price <<operator@t|*>> (1 - DISCOUNT)
  }
  <<returnv@l|return>> price
}

let <<variable@r|total>> = 0
<<loop@l|for>> (const item of cart) {
  total += <<call@r|finalPrice(item)>>
}
<<print@l|console.log>>(<<string@r|"Total: $">> + total)`}
      />
      <Col f="1 1 180px" g={10}>
        <Dial t="price" v={price} set={setPrice} min={10} max={100} step={10} />
        <Tick on={member} set={setMember}>
          <span style={mono}>isMember</span>
        </Tick>
        <Btn v="main" onClick={run}>
          <Play size={15} fill="currentColor" /> Run it
        </Btn>
        <div className="tm" style={{ flex: 1, minHeight: 96 }}>
          <span className="d">3 items in the cart{'\n'}</span>
          {out.map((o, i) => (
            <div key={i} className="g">
              {o}
            </div>
          ))}
        </div>
      </Col>
    </Row>
  )
}

const Cell = ({ children, w, at, on, ...r }: { children: ReactNode; w?: string; at?: string; on?: boolean; onClick?: () => void; style?: CSSProperties }) => (
  <button type="button" data-w={w} data-at={at} {...r} style={{ minWidth: 44, height: 40, padding: '0 10px', borderRadius: 9, fontWeight: 650, background: on ? 'var(--c)' : 'color-mix(in oklab, var(--c) 16%, var(--s1))', color: on ? 'var(--ci)' : undefined, ...r.style }}>
    {children}
  </button>
)
function Structures() {
  const [a, setA] = useState(['fig', 'pear', 'kiwi'])
  const [s, setS] = useState(['A', 'B', 'C'])
  const [q, setQ] = useState(['1', '2', '3'])
  const [t, setT] = useState(['red', 'blue'])
  const dot = (x: number, y: number, k?: string) => <circle key={x + '-' + y} cx={x} cy={y} r="9" fill={k ?? 'var(--c)'} />
  const Bt = ({ add, cut, n }: { add: () => void; cut: () => void; n: string }) => (
    <Row g={4} style={{ marginLeft: 'auto' }}>
      <Btn v="icon" aria-label={`Add to the ${n}`} onClick={add} style={{ width: 32, height: 32 }}>
        <Plus size={15} />
      </Btn>
      <Btn v="icon" aria-label={`Take from the ${n}`} onClick={cut} style={{ width: 32, height: 32 }}>
        <Trash2 size={14} />
      </Btn>
    </Row>
  )
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '10px 34px', ...wide(600) }}>
      <Col g={8}>
        <Row>
          <b>List</b>
          <Bt n="list" add={() => a.length < 4 && setA([...a, ['plum', 'lime', 'date'][a.length % 3]])} cut={() => setA(a.slice(0, -1))} />
        </Row>
        <Row data-w="array" data-at="tl" g={5} a="flex-start" style={{ minHeight: 58, alignSelf: 'flex-start' }}>
          {a.map((x, i) => (
            <Col key={i} a="center" g={2} className="fadein">
              <Cell w={i === 1 ? 'element' : undefined} at="t">
                {x}
              </Cell>
              <Tx m s={13} data-w={i === 0 ? 'index' : undefined} data-at="b">
                {i}
              </Tx>
            </Col>
          ))}
        </Row>
      </Col>
      <Src
        t={`<<object@tr|{
  <<key@l|name>>: <<valuek@r|"Mina">>,
  age: 31,
  address: <<nested@r|{ city: "Lyon" }>>
}>>`}
      />
      <Col g={8}>
        <Row>
          <b>Pile</b>
          <Bt n="pile" add={() => s.length < 4 && setS([...s, 'DEFG'[s.length % 4]])} cut={() => setS(s.slice(0, -1))} />
        </Row>
        <Col data-w="stack" data-at="r" g={4} j="flex-end" style={{ height: 120, width: 110, flexDirection: 'column-reverse', justifyContent: 'flex-start', borderBottom: '3px solid var(--ink3)' }}>
          {s.map((x, i) => (
            <Cell key={i} on={i === s.length - 1} style={{ height: 26 }}>
              {x}
            </Cell>
          ))}
        </Col>
      </Col>
      <Col g={8}>
        <Row>
          <b>Line</b>
          <Bt n="line" add={() => q.length < 4 && setQ([...q, String(Number(q.at(-1) ?? 0) + 1)])} cut={() => setQ(q.slice(1))} />
        </Row>
        <Row data-w="queue" data-at="tl" g={5} style={{ minHeight: 42 }}>
          <Tx m s={13}>
            out
          </Tx>
          {q.map((x, i) => (
            <Cell key={x} on={i === 0} style={{ minWidth: 38, padding: 0 }}>
              {x}
            </Cell>
          ))}
          <Tx m s={13}>
            in
          </Tx>
        </Row>
        <Row g={6} data-w="set" data-at="tl" style={{ marginTop: 6 }}>
          {t.map((x) => (
            <span key={x} className="chip">
              {x}
            </span>
          ))}
          <button type="button" className="chip" onClick={() => setT(t.includes('green') ? ['red', 'blue'] : [...new Set([...t, 'red', 'green'])])}>
            {t.includes('green') ? 'reset' : 'add red, green'}
          </button>
        </Row>
      </Col>
      <svg data-w="tree" data-at="t" viewBox="0 0 220 110" style={{ height: 96, justifySelf: 'center' }} aria-hidden>
        <path d="M110 16 L60 55 M110 16 L160 55 M60 55 L30 94 M60 55 L90 94 M160 55 L190 94" stroke="var(--line2)" strokeWidth="2.5" />
        {[[110, 16], [60, 55], [160, 55], [30, 94], [90, 94], [190, 94]].map(([x, y]) => dot(x, y))}
      </svg>
      <svg data-w="graph" data-at="t" viewBox="0 0 220 110" style={{ height: 96, justifySelf: 'center' }} aria-hidden>
        <path d="M40 24 L120 14 L190 50 L140 96 L56 84 Z M40 24 L140 96 M120 14 L56 84" stroke="var(--line2)" strokeWidth="2.5" fill="none" />
        {[[40, 24], [120, 14], [190, 50], [140, 96], [56, 84]].map(([x, y]) => dot(x, y))}
      </svg>
    </div>
  )
}

function Objects() {
  const [bots, setBots] = useState([{ n: 'Rex', e: 80, x: 0, fly: false }])
  const make = (fly: boolean) => bots.length < 3 && setBots([...bots, { n: ['Zed', 'Ada', 'Bolt'][bots.length], e: 100, x: 0, fly }])
  return (
    <Row wrap g={20} a="stretch" j="center" style={wide(620)}>
      <Src
        style={{ flex: '1 1 340px' }}
        t={`
<<importx@l|import>> { beep } from <<module@r|"./sounds">>

<<exportx@l|export>> class <<class@r|Robot>> {
  <<encapsulation@l|#battery>> = 100
  <<constructor@r|constructor>>(name) {
    this.<<property@t|name>> = name
  }
  <<method@l|walk>>() { this.#battery -= 10 }
}

class Drone <<inheritance@t|extends Robot>> {
  fly() { beep() }
}`}
      />
      <Col f="1 1 200px" g={10}>
        <Row g={8}>
          <Btn v="main" onClick={() => make(false)}>
            new Robot
          </Btn>
          <Btn onClick={() => make(true)}>new Drone</Btn>
        </Row>
        {bots.map((b, i) => (
          <Bx key={b.n} data-w={i === 0 ? 'instance' : undefined} data-at="tr" p={12} g={7} className="fadein">
            <Row j="space-between">
              <b style={{ transform: `translate(${b.x}px, 0)`, transition: 'transform 300ms var(--out)' }}>
                {b.fly ? '✈' : '◉'} {b.n}
              </b>
              <Btn onClick={() => setBots(bots.map((q, k) => (k === i ? { ...q, x: q.e > 10 ? (q.x + 14) % 56 : q.x, e: Math.max(0, q.e - 10) } : q)))} style={{ minHeight: 30, padding: '0 11px' }}>
                {b.fly ? 'fly()' : 'walk()'}
              </Btn>
            </Row>
            <div style={{ height: 7, borderRadius: 9, background: 'var(--s3)' }}>
              <div style={{ width: b.e + '%', height: '100%', borderRadius: 9, background: b.e > 20 ? 'var(--c)' : 'var(--bad)', transition: 'width 300ms' }} />
            </div>
          </Bx>
        ))}
        {bots.length > 1 && (
          <button type="button" onClick={() => setBots(bots.slice(0, 1))} style={{ color: 'var(--ink3)', alignSelf: 'flex-start' }}>
            Clear
          </button>
        )}
      </Col>
    </Row>
  )
}

const JOBS = [
  ['Load user', 700],
  ['Load orders', 1300],
  ['Load photos', 950],
] as const
function Async({ sel }: SceneProps) {
  const [mode, setMode] = useState<'sequential' | 'parallel'>('sequential')
  const [t, setT] = useState(9999)
  const [q, setQ] = useState('')
  const [hits, setHits] = useState({ raw: 0, deb: 0, thr: 0 })
  const raf = useRef(0)
  const timer = useRef(0)
  const last = useRef(0)
  useWhen(sel, { sequential: () => setMode('sequential'), parallel: () => setMode('parallel') })
  const go = () => {
    cancelAnimationFrame(raf.current)
    if (calm()) return
    const t0 = performance.now()
    const f = (n: number) => (setT(n - t0), n - t0 < 3200 && (raf.current = requestAnimationFrame(f)))
    raf.current = requestAnimationFrame(f)
  }
  useEffect(() => (go(), () => cancelAnimationFrame(raf.current)), [mode])
  const type = (v: string) => {
    setQ(v)
    setHits((h) => ({ ...h, raw: h.raw + 1 }))
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setHits((h) => ({ ...h, deb: h.deb + 1 })), 400)
    if (performance.now() - last.current > 500) ((last.current = performance.now()), setHits((h) => ({ ...h, thr: h.thr + 1 })))
  }
  let at = 0
  const end = mode === 'sequential' ? 2950 : 1300
  return (
    <Col g={16} style={wide(600)}>
      <Row wrap g={16} a="stretch">
        <Src
          style={{ flex: '1 1 270px' }}
          t={
            mode === 'sequential'
              ? `
<<async@l|async>> function load() {
  user   = <<await@t|await>> <<promise@r|getUser()>>
  orders = await getOrders()
  photos = await getPhotos()
}`
              : `
<<async@l|async>> function load() {
  <<await@l|await>> Promise.all([
    <<promise@r|getUser()>>,
    getOrders(), getPhotos()
  ])
}`
          }
        />
        <Col f="1 1 230px" g={9}>
          <Row j="space-between">
            <Pick v={mode} set={setMode} of={{ sequential: 'In a row', parallel: 'Together' }} />
            <Btn v="icon" aria-label="Run again" onClick={go}>
              <RotateCcw size={16} />
            </Btn>
          </Row>
          <Col data-w={mode} data-at="tr" g={7}>
            {JOBS.map(([n, ms]) => {
              const s = mode === 'sequential' ? at : 0
              at += ms
              const p = Math.max(0, Math.min(1, (t - s) / ms))
              return (
                <div key={n} style={{ position: 'relative', height: 29, borderRadius: 8, background: 'var(--s2)', overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', top: 0, bottom: 0, left: (s / 2950) * 100 + '%', width: ((ms * p) / 2950) * 100 + '%', background: 'var(--c)', borderRadius: 8 }} />
                  <span style={{ position: 'absolute', left: 10, top: 4, fontWeight: 600, fontSize: 14, color: p > 0.4 && s === 0 ? 'var(--ci)' : undefined }}>{n}</span>
                </div>
              )
            })}
          </Col>
          <Row j="space-between">
            <Tx data-w="blocking" data-at="b" m>
              {t < end ? 'Waiting' : 'Ready'}
            </Tx>
            <Tx b style={{ fontVariantNumeric: 'tabular-nums' }}>
              {(Math.min(t, end) / 1000).toFixed(1)} s
            </Tx>
          </Row>
        </Col>
      </Row>
      <Row wrap g={16} a="stretch">
        <Col f="1 1 230px" g={7}>
          <div className="fieldbox">
            <input aria-label="Type fast" placeholder="Type fast in here" value={q} onChange={(e) => type(e.target.value)} />
          </div>
          {(
            [
              ['raw', 'Every key', undefined],
              ['throttle', 'Throttled', 'thr'],
              ['debounce', 'Debounced', 'deb'],
            ] as const
          ).map(([w, n, k]) => (
            <Row key={w} data-w={w} data-at="r" j="space-between">
              <span>{n}</span>
              <b style={{ fontVariantNumeric: 'tabular-nums' }}>{hits[k ?? 'raw']} searches</b>
            </Row>
          ))}
        </Col>
        <Src
          style={{ flex: '1 1 270px' }}
          t={`
<<eventloop@l|setTimeout>>(<<callback@r|() => show()>>, 0)
search("cat", { <<timeout@t|timeout: 5000>> })

<<race@l|// "ca" answers after "cat"
// and replaces it. Oops.>>`}
        />
      </Row>
    </Col>
  )
}

function Component() {
  const [n, setN] = useState(0)
  const [name, setName] = useState('Mina')
  const [draws, setDraws] = useState(1)
  const [flash, on] = useFlash(420)
  const bump = (f: () => void) => (f(), setDraws((d) => d + 1), on())
  return (
    <Row wrap g={18} a="stretch" style={wide(620)}>
      <Src
        style={{ flex: '1 1 350px' }}
        t={`
function <<componentx@t|Counter>>(<<props@t|{ name, children }>>) {
  const [<<state@t|count>>, setCount] = <<usestate@r|useState(0)>>

  <<effect@l|useEffect>>(() => {
    document.title = count
  }, [count])

  return (
    <<jsx@l|<button <<handler@r|onClick={() => setCount(count + 1)}>>>
      {name}: {count}
      <<condrender@r|{count > 4 && "Wow"}>>
      <<children@r|{children}>>
    </button>>>
  )
}
<<keyprop@l|{people.map(p => <Counter key={p.id} />)}>>`}
      />
      <Col f="1 1 180px" g={14} j="center">
        <Bx data-w="render" data-at="tr" p={18} g={12} a="center" style={{ outline: `3px solid ${flash ? 'var(--c)' : 'transparent'}`, outlineOffset: 3, transition: 'outline-color 300ms' }}>
          <Btn v="main" onClick={() => bump(() => setN(n + 1))} style={{ minHeight: 52, fontSize: 18 }}>
            {name}: {n}
          </Btn>
          <span style={{ height: 20 }}>{n > 4 && 'Wow'}</span>
          <Tx m>drawn {draws} times</Tx>
        </Bx>
        <Row data-w="lifting" data-at="r" className="fieldbox">
          <input aria-label="name" value={name} onChange={(e) => bump(() => setName(e.target.value))} />
        </Row>
        <Tx m>The name lives in the parent and comes in as a prop.</Tx>
      </Col>
    </Row>
  )
}

function Browser() {
  const [css, setCss] = useState(true)
  const [saved, setSaved] = useState(false)
  const [log, setLog] = useState<string[]>([])
  const say = (s: string) => setLog((l) => [...l.slice(-2), s])
  const [hov, setHov] = useState('')
  const line = (id: string, d: number, t: ReactNode) => (
    <div onPointerEnter={() => setHov(id)} onPointerLeave={() => setHov('')} style={{ paddingLeft: d * 14, borderRadius: 5, background: hov === id ? 'color-mix(in oklab, var(--c) 22%, transparent)' : undefined, whiteSpace: 'nowrap' }}>
      {t}
    </div>
  )
  const lit = (id: string): CSSProperties => ({ outline: hov === id ? '3px solid var(--c)' : '3px solid transparent', outlineOffset: 2 })
  return (
    <Win url="plants.shop" style={{ maxWidth: 620 }}>
      <Row g={0} a="stretch" wrap>
        <Col f="1 1 210px" p={20} g={12}>
          <div onPointerEnter={() => setHov('card')} onPointerLeave={() => setHov('')} onClick={() => say('the card heard it too')} style={{ ...lit('card'), padding: css ? 16 : 0, borderRadius: css ? 14 : 0, boxShadow: css ? '0 0 0 1px var(--line), var(--lift)' : undefined, display: 'grid', gap: 9, fontFamily: css ? undefined : 'Times, serif' }}>
            <b data-w="elementx" data-at="r" style={{ fontSize: css ? 21 : 26, justifySelf: 'start' }}>
              Desk fern
            </b>
            <span className={css ? 'price' : ''} style={{ color: css ? 'var(--ct)' : undefined, fontWeight: css ? 700 : 400 }}>
              $12
            </span>
            <button type="button" data-w="bubbling" data-at="r" className={css ? 'b main' : ''} onClick={() => (setSaved(!saved), say('click on the button'))} style={css ? {} : { border: '1px solid #888', padding: '1px 6px', justifySelf: 'start', background: '#ddd', color: '#000' }}>
              {saved ? 'Saved' : 'Save'}
            </button>
          </div>
          <Tick on={css} set={setCss} data-w="css" data-at="r">
            CSS
          </Tick>
        </Col>
        <Col data-w="devtools" data-at="tl" f="1 1 330px" g={0} style={{ borderLeft: '1px solid var(--line)', background: 'var(--s2)', ...mono, fontSize: 13.5 }}>
          <div data-w="dom" data-at="tr" style={{ padding: '12px 14px', lineHeight: 1.75, overflow: 'hidden' }}>
            {line('', 0, <span data-w="html" data-at="r">{'<main>'}</span>)}
            {line('card', 1, <>{'<div '}<span data-w="classname" data-at="t">class="card"</span>{'>'}</>)}
            {line('t', 2, <><span data-w="tag" data-at="l">{'<h2>'}</span>Desk fern{'</h2>'}</>)}
            {line('p', 2, <>{'<p class="price">'}$12{'</p>'}</>)}
            {line('b', 2, <>{'<button '}<span data-w="attribute" data-at="t">type="button"</span>{'>'}</>)}
          </div>
          <div style={{ padding: '10px 14px', borderTop: '1px solid var(--line)', lineHeight: 1.7 }}>
            <span data-w="selector" data-at="r">.card .price</span> {'{ color: violet }'}
            <br />
            <span data-w="js" data-at="l">button.on</span>(<span data-w="event" data-at="t">"click"</span>, save)
          </div>
          <div style={{ padding: '9px 14px', borderTop: '1px solid var(--line)', minHeight: 58 }}>
            {log.length ? log.map((l, i) => <div key={i}>{l}</div>) : <span style={{ color: 'var(--ink3)' }}>press Save and look here</span>}
          </div>
          <Row p="9px 14px" g={18} style={{ borderTop: '1px solid var(--line)' }}>
            <span data-w="cookie" data-at="b">session=8f2</span>
            <span data-w="localstorage" data-at="b">saved={String(saved)}</span>
          </Row>
        </Col>
      </Row>
    </Win>
  )
}

function Errors({ sel }: SceneProps) {
  const [st, setSt] = useState<'idle' | 'crash' | 'pause' | 'ok'>('crash')
  const [fix, setFix] = useState(false)
  const [ln, setLn] = useState(1)
  useWhen(sel, { stepover: () => (setSt('pause'), setFix(false)), breakpointx: () => setSt('pause'), trycatch: () => setFix(true), throw: () => setFix(true), edgecase: () => setFix(true), ...Object.fromEntries(['error', 'message', 'type', 'trace', 'linenum', 'undefinedx', 'crash', 'rootcause', 'repro'].map((k) => [k, () => (setFix(false), setSt('crash'))])) })
  const code = fix
    ? ['function greet(user) {', '  if (<<edgecase@r|!user>>) <<throw@r|throw>> new Error("Sign in first")', '  return "Hi " + user.name', '}', '<<trycatch@l|try>> { greet(user) }', 'catch (e) { show(e.message) }']
    : ['function greet(user) {', '  return "Hi " + <<rootcause@r|user.name>>', '}', 'const user = <<undefinedx@r|findUser("mina")>>', 'greet(user)', '']
  return (
    <Col g={12} style={wide(580)}>
      <Bx g={0} p="12px 0">
        {code.map((c, i) => (
          <Row key={i + String(fix)} g={0} style={{ ...mono, lineHeight: 1.9, background: st === 'pause' && i === ln ? 'color-mix(in oklab, #facc15 34%, transparent)' : st === 'crash' && !fix && i === 1 ? 'color-mix(in oklab, var(--bad) 16%, transparent)' : undefined }}>
            <button type="button" data-w={i === 1 ? 'breakpointx' : undefined} data-at="l" aria-label={`Pause at line ${i + 1}`} onClick={() => (setLn(i), setSt('pause'))} style={{ width: 44, color: 'var(--ink3)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
              {(i === 1 || (st === 'pause' && i === ln)) && <i style={{ width: 10, height: 10, borderRadius: 9, background: 'var(--bad)' }} />}
              {i + 1}
            </button>
            <pre className="src" style={{ background: 'none', boxShadow: 'none', padding: '0 14px', lineHeight: 1.9, minHeight: 27 }}>{code[i] ? <Inline t={c} /> : ''}</pre>
          </Row>
        ))}
      </Bx>
      <Row wrap g={8}>
        <Btn v="main" onClick={() => setSt(fix ? 'ok' : 'crash')}>
          <Play size={15} fill="currentColor" /> Run
        </Btn>
        <Btn data-w="stepover" data-at="b" onClick={() => (setSt('pause'), setLn((l) => (l + 1) % 5))}>
          <ChevronRight size={16} /> Next line
        </Btn>
        <Tick on={fix} set={(v) => (setFix(v), setSt(v ? 'ok' : 'crash'))}>
          Fix it
        </Tick>
        <Tx m data-w="repro" data-at="r" s={13.5}>
          1. Sign out 2. Press Run
        </Tx>
      </Row>
      <div data-w="crash" data-at="tr" className="tm" style={{ minHeight: 128, whiteSpace: 'pre-wrap' }}>
        {st === 'pause' ? (
          <span className="y">
            Paused on line {ln + 1}
            {'\n'}user = {fix ? 'null' : 'undefined'}
          </span>
        ) : fix ? (
          <span className="g">Sign in first{'\n'}(the page is still working)</span>
        ) : (
          <>
            <span data-w="error" data-at="tl" className="rd">
              <span data-w="type" data-at="t">TypeError</span>: <span data-w="message" data-at="b">Cannot read properties of undefined (reading 'name')</span>
            </span>
            {'\n'}
            <span data-w="trace" data-at="r" className="d" style={{ display: 'inline-block' }}>
              {'  '}at greet (<span data-w="linenum" data-at="b">hello.js:2</span>){'\n'}
              {'  '}at main (hello.js:5)
            </span>
          </>
        )}
      </div>
    </Col>
  )
}
const Inline = ({ t }: { t: string }) => <>{parse(t)}</>

const BAD = `<<deadcode@l|// function old() { ... }>>

function <<naming@t|calc>>(<<types@t|x>>) {
  if (x) {
    if (x.items) {
      let t = 0
      for (const i of x.items) t += i.p
      fetch(<<hardcoded@r|"https://shop.test/log">>)
      return t * <<magic@t|1.05>>
    }
  }
}
function calcUS(x) {
  <<dry@r|let t = 0
  for (const i of x.items) t += i.p>>
  return t * 1.08
}`
const GOOD = `const <<magic@t|TAX>> = { CA: 0.05, US: 0.08 }

<<separation@r|const subtotal = (cart: Cart) =>
  sum(cart.items.map(i => i.price))>>

function <<naming@t|totalWithTax>>(
  <<types@t|cart: Cart>>, country: Country
) {
  <<early@r|if (!cart) return 0>>
  return subtotal(cart) * (1 + TAX[country])
}

log(<<hardcoded@r|settings.logUrl>>)`
function Quality({ sel }: SceneProps) {
  const [good, setGood] = useState(false)
  useWhen(sel, { deadcode: () => setGood(false), dry: () => setGood(false), early: () => setGood(true), separation: () => setGood(true), abstraction: () => setGood(true) })
  const n = good ? 0 : 7
  return (
    <Col g={14} style={wide(560)}>
      <Row wrap j="space-between" g={10}>
        <Pick v={good ? 'after' : 'before'} set={(v) => setGood(v === 'after')} of={{ before: 'Before', after: 'After' }} data-w="refactor" data-at="r" />
        <Row g={14}>
          <Tx data-w="lint" data-at="b" b style={{ color: n ? 'var(--bad)' : 'var(--ok)' }}>
            {n ? `${n} warnings` : 'No warnings'}
          </Tx>
          <Tx data-w="debt" data-at="b" m>
            {good ? '14 lines' : '21 lines'}
          </Tx>
        </Row>
      </Row>
      <div key={String(good)} className="fadein" data-w="format" data-at="tr">
        <Src t={good ? GOOD : BAD} style={{ minHeight: 340, fontSize: 12.5, lineHeight: 1.55, padding: '12px 18px' }} />
      </div>
      {good && (
        <Tx m data-w="abstraction" data-at="l" style={{ alignSelf: 'center' }}>
          One small helper is enough. Do not build a tax framework.
        </Tx>
      )}
    </Col>
  )
}

function Algorithms({ sel }: SceneProps) {
  const START = [7, 3, 9, 5, 1, 8, 4, 6, 2]
  const [a, setA] = useState(START)
  const [at, setAt] = useState<[number, string]>([-1, ''])
  const [n, setN] = useState(40)
  const [passes, setP] = useState(0)
  const [go, setGo] = useState(false)
  const [find, setFind] = useState<{ k: 'search' | 'binary'; lo: number; hi: number; at: number; n: number } | null>(null)
  useEffect(() => {
    if (!go) return
    let b = [...a]
    let i = 0
    let end = b.length - 1
    const t = setInterval(() => {
      if (end <= 0) return (setGo(false), setAt([-1, '']))
      const sw = b[i] > b[i + 1]
      if (sw) ((b = [...b]), ([b[i], b[i + 1]] = [b[i + 1], b[i]]), setA(b))
      setAt([i, sw ? 'swap' : 'compare'])
      if (++i >= end) ((i = 0), end--, setP((p) => p + 1))
    }, 190)
    return () => clearInterval(t)
  }, [go]) // eslint-disable-line react-hooks/exhaustive-deps
  const look = (k: 'search' | 'binary') => {
    setGo(false)
    setA([1, 2, 3, 4, 5, 6, 7, 8, 9])
    setAt([-1, ''])
    let [lo, hi, c] = [0, 8, 0]
    const step = () => {
      const m = k === 'search' ? lo : (lo + hi) >> 1
      c++
      setFind({ k, lo, hi, at: m, n: c })
      if (m === 6) return
      if (k === 'search') lo++
      else if (m < 6) lo = m + 1
      else hi = m - 1
      setTimeout(step, 420)
    }
    step()
  }
  useWhen(sel, { swap: () => setAt([0, 'swap']), compare: () => setAt([1, 'compare']) })
  const X = (v: number) => 30 + (v / 100) * 190
  const Y = (v: number) => 118 - Math.min(1, v) * 104
  const line = (f: (x: number) => number) => Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${X(i * 2.5)} ${Y(f(i * 2.5))}`).join(' ')
  return (
    <Col g={18} style={wide(590)}>
      <Row wrap g={8} j="center">
        <Btn v="main" data-w="sorting" data-at="t" onClick={() => (setFind(null), setA(a.join() === '1,2,3,4,5,6,7,8,9' ? START : a), setP(0), setGo(!go))}>
          {go ? 'Stop' : 'Sort the bars'}
        </Btn>
        <Btn data-w="search" data-at="t" onClick={() => look('search')}>
          Find 7, one by one
        </Btn>
        <Btn data-w="binary" data-at="t" onClick={() => look('binary')}>
          Find 7, by halves
        </Btn>
      </Row>
      <Row data-w="algorithm" data-at="tl" g={8} a="flex-end" j="center" style={{ height: 150 }}>
        {a.map((v, i) => {
          const hot = at[0] >= 0 && (i === at[0] || i === at[0] + 1)
          const out = find && (i < find.lo || i > find.hi)
          return (
            <div key={v} data-w={hot && i === at[0] ? at[1] : undefined} data-at="t" style={{ order: i, width: 36, height: 26 + v * 13, borderRadius: 7, display: 'grid', placeItems: 'end center', paddingBottom: 4, fontWeight: 700, background: (find ? find.at === i : hot) ? 'var(--c)' : 'color-mix(in oklab, var(--c) 26%, var(--s1))', color: (find ? find.at === i : hot) ? 'var(--ci)' : undefined, opacity: out ? 0.25 : 1, transition: 'background 140ms, opacity 200ms' }}>
              {v}
            </div>
          )
        })}
      </Row>
      <Row wrap g={24} a="center">
        <Col f="1 1 230px" g={8}>
          <Tx b data-w="pass" data-at="r" style={{ alignSelf: 'flex-start' }}>
            {find ? `${find.n} looks` : `${passes} passes done`}
          </Tx>
          <Src
            t={`<<recursion@r|size(folder) = files + size(subfolders)>>
<<hashmap@r|users["mina"]>>  <<memo@r|cache[total]>>`}
            style={{ padding: '10px 14px', fontSize: 12.5 }}
          />
          <Dial t="Items" v={n} set={setN} min={5} max={100} />
        </Col>
        <svg data-w="bigo" data-at="tl" viewBox="0 0 250 136" style={{ flex: '1 1 230px', maxWidth: 290 }} role="img" aria-label="Work against number of items">
          <path d="M30 8V118H240" fill="none" stroke="var(--line2)" strokeWidth="2" />
          <path d={line((x) => x / 260)} fill="none" stroke="var(--ink3)" strokeWidth="3" />
          <path data-w="quadratic" data-at="c" d={line((x) => (x * x) / 10000)} fill="none" stroke="var(--c)" strokeWidth="3.5" />
          <circle data-w="bottleneck" data-at="l" cx={X(n)} cy={Y((n * n) / 10000)} r="6" fill="var(--c)" />
          <circle cx={X(n)} cy={Y(n / 260)} r="5" fill="var(--ink3)" />
          <text x="40" y="22" fontSize="12.5" fill="var(--ct)" fontWeight="650">
            loop in a loop: {(n * n).toLocaleString()}
          </text>
          <text x="40" y="38" fontSize="12.5" fill="var(--ink2)">
            one loop: {n}
          </text>
        </svg>
      </Row>
    </Col>
  )
}
export default { program: Program, structures: Structures, objects: Objects, async: Async, component: Component, browser: Browser, errors: Errors, quality: Quality, algorithms: Algorithms }
