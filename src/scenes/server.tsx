import { useEffect, useState, type CSSProperties } from 'react'
import { BookOpen, Cloud, Clock, Cog, Database, Globe, Laptop, Layers, ListOrdered, Lock, Mail, MonitorSmartphone, Package, Route, Send, Server, ShieldCheck, Shuffle, Truck, Zap } from 'lucide-react'
import { Btn, Bx, Col, Dial, Flow, Node, Pick, Row, Src, Tick, Tx, useWhen, type Link, type SceneProps } from '../ui/kit'

const wide = (n: number): CSSProperties => ({ width: `min(100%, ${n}px)` })
const mono: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 14 }

const HOPS = ['You press Enter.', 'Your browser asks DNS: what number is fern.shop?', 'DNS answers with an IP address.', 'The browser sends its request to that number.', 'The server sends the page back.', 'Done. All of that took about a third of a second.']
function Request() {
  const [run, setRun] = useState(0)
  const [at, setAt] = useState(5)
  return (
    <Col g={20} style={wide(580)}>
      <Row g={10}>
        <Row className="fieldbox" f={1} g={8} style={mono}>
          <Lock size={15} data-w="certificate" data-at="l" />
          <span>
            <span data-w="https" data-at="t">https</span>://<span data-w="domainx" data-at="b">fern.shop</span>
          </span>
        </Row>
        <Btn v="main" onClick={() => setRun(run + 1)}>
          Load
        </Btn>
      </Row>
      <Flow links={[['you', 'dns'], ['dns', 'you'], ['you', 'srv', 'requestx'], ['srv', 'you', 'response']]} trip={['you>dns', 'dns>you', 'you>srv', 'srv>you']} run={run} onStep={(i) => setAt(i + 1)} speed={700} style={{ gap: '56px 90px' }}>
        <Node n="dns" w="dns" at="t" i={BookOpen} t="DNS" sub="names to numbers" on={at === 1 || at === 2} />
        <div style={{ flexBasis: '100%', height: 0 }} />
        <Node n="you" w="client" at="l" i={Laptop} t="Your browser" on={at === 5} />
        <Node n="srv" w="serverx" at="tr" i={Server} t="Server" sub={<span data-w="hosting" data-at="b">rented by the shop</span>} on={at === 3 || at === 4} />
      </Flow>
      <Row j="space-between" wrap g={8} style={{ minHeight: 44 }}>
        <Tx s={15} style={{ flex: '1 1 260px' }} role="status">
          {HOPS[at]}
        </Tx>
        <span data-w="ip" data-at="t" style={{ ...mono, color: at >= 2 ? 'var(--ct)' : 'var(--ink3)' }}>
          {at >= 2 ? '203.0.113.7' : '?'}
        </span>
        <span data-w="latency" data-at="t" style={{ ...mono, fontVariantNumeric: 'tabular-nums' }}>
          {[0, 12, 38, 90, 210, 320][at]} ms
        </span>
      </Row>
    </Col>
  )
}

function Url() {
  const [bad, setBad] = useState(false)
  const seg = (w: string, at: string, t: string, k = 100) => (
    <span data-w={w} data-at={at} style={{ padding: '3px 1px', color: k < 100 ? 'var(--ink3)' : 'var(--ct)', fontWeight: k < 100 ? 400 : 650 }}>
      {t}
    </span>
  )
  return (
    <Col g={26} style={wide(600)}>
      <Bx data-w="urlx" data-at="tl" p="30px 24px" style={{ fontFamily: 'var(--mono)', fontSize: 'clamp(15px, 4.4cqw, 21px)', lineHeight: 2.5, overflowWrap: 'anywhere' }}>
        <span>
          {seg('protocol', 't', 'https')}
          {'://'}
          {seg('subdomain', 'b', 'www')}.<span data-w="domainname" data-at="t">{seg('', '', 'fern')}</span>
          {seg('tld', 'b', '.shop')}
          <span data-w="pathu" data-at="t">
            /plants/<span data-w="slug" data-at="b" style={{ color: 'var(--ct)', fontWeight: 650 }}>desk-fern</span>
          </span>
          <wbr />
          <span data-w="queryu" data-at="t">
            ?{seg('paramu', 'b', 'size=small')}&name=Mina<span data-w="encoding" data-at="b" style={{ color: 'var(--ct)', fontWeight: 650 }}>%20</span>P
          </span>
          <wbr />
          {seg('hash', 't', '#reviews')}
        </span>
      </Bx>
      <Row wrap g={16} a="stretch">
        <Col f="1 1 250px" g={7}>
          <Tx b>What the server understands</Tx>
          {[
            ['Show the page', 'plants, desk-fern'],
            ['with size', 'small'],
            ['with name', 'Mina P'],
          ].map(([a, b]) => (
            <Row key={a} j="space-between" style={{ borderBottom: '1px solid var(--line)', paddingBottom: 6 }}>
              <Tx m>{a}</Tx>
              <b>{b}</b>
            </Row>
          ))}
          <Tx m s={13}>#reviews never leaves your browser.</Tx>
        </Col>
        <Col f="1 1 250px" g={10}>
          <Row data-w="redirect" data-at="tl" className="fieldbox" onClick={() => setBad(!bad)} style={{ ...mono, cursor: 'pointer', fontSize: 13 }}>
            {bad ? 'fern.shop/plants' : 'fern.shop/old-page'}
            <Tx m s={13} style={{ marginLeft: 'auto', fontFamily: 'var(--sans)' }}>
              {bad ? 'you landed here' : 'visit it'}
            </Tx>
          </Row>
          <Btn data-w="deeplink" data-at="bl">
            <MonitorSmartphone size={16} /> Open in the Fern app
          </Btn>
        </Col>
      </Row>
    </Col>
  )
}

const BODY = { POST: '{ "name": "Desk fern", "price": 12 }', PATCH: '{ "price": 15 }' } as Record<string, string>
function Api({ sel }: SceneProps) {
  const [m, setM] = useState<'GET' | 'POST' | 'PATCH' | 'DELETE'>('POST')
  const [key, setKey] = useState(true)
  const [n, setN] = useState(2)
  const [style, setStyle] = useState<'rest' | 'graphql'>('rest')
  const [t, setT] = useState(0)
  useWhen(sel, { body: () => (setStyle('rest'), setM('POST')), rest: () => setStyle('rest'), graphql: () => setStyle('graphql'), method: () => setStyle('rest') })
  const left = 5 - n
  const gq = style === 'graphql'
  const res: [number, string, string] = !key ? [401, 'Who are you?', '{ "error": "Missing API key" }'] : left < 0 ? [429, 'Slow down', '{ "error": "Try again in 30s" }'] : gq ? [200, 'OK', '{\n  "plant": { "name": "Desk fern" }\n}'] : m === 'GET' ? [200, 'OK', '{\n  "id": 7,\n  "name": "Desk fern",\n  "price": 12\n}'] : m === 'POST' ? [201, 'Created', '{\n  "id": 8,\n  "name": "Desk fern"\n}'] : m === 'PATCH' ? [200, 'OK', '{\n  "id": 7,\n  "price": 15\n}'] : [204, 'Done, nothing to show', '']
  const ok = res[0] < 400
  return (
    <Col g={14} style={wide(600)}>
      <Row wrap j="space-between" g={10}>
        <Pick v={style} set={setStyle} of={{ rest: 'REST', graphql: 'GraphQL' }} data-w={style} data-at="l" />
        <Row g={14}>
          <Row data-w="docs" data-at="t" g={6}>
            <BookOpen size={16} /> Docs
          </Row>
          <Row data-w="sdk" data-at="t" g={6}>
            <Package size={16} /> npm install fern
          </Row>
        </Row>
      </Row>
      <Row wrap g={14} a="stretch">
        <Bx data-w="apix" data-at="tl" f="1 1 270px" p={16} g={11}>
          {gq ? (
            <b style={mono}>POST /graphql</b>
          ) : (
            <Pick v={m} set={setM} of={['GET', 'POST', 'PATCH', 'DELETE']} data-w="method" data-at="tr" />
          )}
          <Row className="fieldbox" data-w={gq ? undefined : 'endpoint'} data-at="r" style={mono}>
            api.fern.shop{gq ? '/graphql' : m === 'POST' ? '/plants' : '/plants/7'}
          </Row>
          <Col data-w="header" data-at="r" g={3} style={{ ...mono, fontSize: 13 }}>
            <span style={{ opacity: key ? 1 : 0.35 }}>
              Authorization: <span data-w="apikey" data-at="b">fern_k3y</span>
            </span>
            <span>Accept: application/json</span>
          </Col>
          {gq ? <Src t={'{ plant(id: 7) { name } }'} style={{ boxShadow: 'none', background: 'var(--s2)', padding: '9px 12px' }} /> : BODY[m] && <Src data-w="body" data-at="r" t={BODY[m]} style={{ boxShadow: 'none', background: 'var(--s2)', padding: '9px 12px', fontSize: 13 }} />}
          <Row j="space-between" style={{ marginTop: 'auto' }}>
            <Tick on={key} set={setKey}>
              Send the key
            </Tick>
            <Btn v="main" onClick={() => (setN(n + 1), setT(t + 1))}>
              <Send size={15} /> Send
            </Btn>
          </Row>
        </Bx>
        <Bx f="1 1 230px" p={16} g={11}>
          <Row key={t + m + key + style} data-w="status" data-at="tr" className="fadein" g={8}>
            <b style={{ font: '700 30px/1 var(--display)', color: ok ? 'var(--ok)' : 'var(--bad)' }}>{res[0]}</b>
            <span>{res[1]}</span>
          </Row>
          <Src data-w="json" data-at="r" t={res[2] || '(empty)'} style={{ boxShadow: 'none', background: 'var(--s2)', minHeight: 132 }} />
          <button type="button" data-w="ratelimit" data-at="b" onClick={() => setN(0)} style={{ textAlign: 'left', color: left < 1 ? 'var(--bad)' : 'var(--ink3)', fontSize: 14, marginTop: 'auto' }}>
            {left > 0 ? `${left} requests left this minute` : 'No requests left. Press to wait a minute.'}
          </button>
        </Bx>
      </Row>
    </Col>
  )
}

const LANES = [
  ['polling', 'Polling', 'Anything new? Anything new?'],
  ['longpoll', 'Long polling', 'Tell me when. I will hold.'],
  ['sse', 'Server-sent events', 'The line stays open, one way.'],
  ['websocket', 'WebSocket', 'The line stays open, both ways.'],
  ['webhook', 'Webhook', 'No line. It calls you.'],
] as const
function Live() {
  const [t, setT] = useState(0)
  const [news, setNews] = useState(-9)
  const [got, setGot] = useState(3)
  useEffect(() => {
    const i = setInterval(() => setT((x) => x + 1), 700)
    return () => clearInterval(i)
  }, [])
  const age = t - news
  // Each lane: does something travel right (ask) or left (answer) on this beat?
  const move = (k: string): ['ask' | 'ans' | 'news' | '', number] => {
    const hot = age >= 0 && age < 2
    if (k === 'polling') return t % 4 === 0 ? ['ask', t] : t % 4 === 1 ? [age < 5 && age >= 0 ? 'news' : 'ans', t] : ['', t]
    if (k === 'longpoll') return hot && age === 0 ? ['news', t] : age === 1 ? ['ask', t] : ['', t]
    if (k === 'websocket') return hot && age === 0 ? ['news', t] : t % 5 === 2 ? ['ask', t] : ['', t]
    return hot && age === 0 ? ['news', t] : ['', t]
  }
  return (
    <Col g={14} style={wide(580)}>
      <Row j="space-between">
        <Btn v="main" onClick={() => (setNews(t + 1), setGot(got + 1))}>
          <Mail size={16} /> Something happens
        </Btn>
        <Tx b data-w="realtime" data-at="b" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {got} messages
        </Tx>
      </Row>
      <Col g={8}>
        {LANES.map(([k, n, s], i) => {
          const [m, id] = move(k)
          const open = i === 1 || i === 2 || i === 3
          return (
            <div key={k} data-w={k} data-at="tl" style={{ display: 'grid', gridTemplateColumns: 'minmax(118px, 1.05fr) 28px minmax(60px, 1.4fr) 28px', alignItems: 'center', gap: 10, padding: '7px 12px', borderRadius: 11, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line)' }}>
              <div style={{ lineHeight: 1.25 }}>
                <b style={{ fontSize: 14.5 }}>{n}</b>
                <div className="hide-s" style={{ fontSize: 13, color: 'var(--ink3)' }}>
                  {s}
                </div>
              </div>
              <Laptop size={22} aria-label="Your app" color={m === 'news' ? 'var(--ct)' : undefined} />
              <div style={{ position: 'relative', height: 24 }}>
                <i data-w={i === 2 ? 'stream' : undefined} data-at="t" style={{ position: 'absolute', left: 0, right: 0, top: 9, height: 6, borderRadius: 9, background: open ? 'color-mix(in oklab, var(--c) 34%, var(--s1))' : 'none', borderTop: open ? 0 : '2px dashed var(--line2)' }} />
                {m && <i key={id} style={{ position: 'absolute', top: m === 'news' ? 3 : 7, width: m === 'news' ? 18 : 10, height: m === 'news' ? 18 : 10, borderRadius: m === 'news' ? 5 : 9, background: m === 'news' ? 'var(--c)' : 'var(--ink3)', animation: `${m === 'ask' ? 'goright' : 'goleft'} 660ms linear both` }} />}
              </div>
              <Server size={22} aria-label="Server" />
            </div>
          )
        })}
      </Col>
      <Tx m style={{ textAlign: 'center' }}>
        Green squares are news. Grey dots are only asking.
      </Tx>
    </Col>
  )
}

function Backend({ sel }: SceneProps) {
  const [run, setRun] = useState(0)
  const [good, setGood] = useState(true)
  const [at, setAt] = useState(-1)
  const [hits, setHits] = useState(0)
  useWhen(sel, { invalidate: () => setHits(0) })
  const cached = good && hits > 0
  const trip = !good ? ['in>mid', 'mid>in'] : cached ? ['in>mid', 'mid>ctl', 'ctl>cache', 'cache>ctl', 'ctl>mid', 'mid>in'] : ['in>mid', 'mid>ctl', 'ctl>svc', 'svc>db', 'db>svc', 'svc>q', 'q>work']
  const send = (g: boolean) => (setGood(g), setRun((r) => r + 1))
  const on = (n: string) => at >= 0 && at < trip.length && trip[at].endsWith('>' + n)
  return (
    <Col g={20} style={wide(600)}>
      <Row wrap j="center" g={8}>
        <Btn v="main" onClick={() => send(true)}>
          Good order
        </Btn>
        <Btn onClick={() => send(false)} data-w="validate" data-at="r">
          Order with price: -5
        </Btn>
      </Row>
      <Flow links={[['in', 'mid'], ['mid', 'ctl'], ['ctl', 'svc'], ['svc', 'db'], ['ctl', 'cache'], ['svc', 'q'], ['q', 'work'], ['cron', 'q', undefined, undefined, true]]} trip={trip} run={run} onStep={setAt} onDone={() => good && setHits(1)} speed={420} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(98px, 1fr))', gap: '46px 18px' }}>
        <Node n="in" w="route" at="tl" i={Route} t="POST /orders" sub="route" />
        <Node n="mid" w="middleware" at="t" i={ShieldCheck} t="Middleware" sub={at >= 0 && !good ? 'stopped: 400' : 'signed in? valid?'} on={on('mid')} />
        <Node n="ctl" w="controller" at="t" i={Shuffle} t="Controller" sub={<span data-w="crud" data-at="b">create an order</span>} on={on('ctl')} />
        <Node n="svc" w="service" at="t" i={Cog} t="Service" sub="the shop's rules" on={on('svc')} />
        <Node n="db" w="orm" at="r" i={Database} t="Database" sub="via the ORM" on={on('db')} />
        <span className="hide-s" />
        <Node n="cache" w="cachex" at="b" i={Zap} t="Cache" sub={hits ? 'remembers it' : 'empty'} on={on('cache')} />
        <Node n="cron" w="cron" at="t" i={Clock} t="Every Monday" sub="cron" />
        <Node n="q" w="jobqueue" at="b" i={ListOrdered} t="Queue" sub="for later" on={on('q')} />
        <Node n="work" w="worker" at="b" i={Truck} t="Worker" sub="sends the email" on={on('work')} />
      </Flow>
      <Row j="center">
        <Btn v="ghost" data-w="invalidate" data-at="r" onClick={() => setHits(0)}>
          Clear the cache
        </Btn>
      </Row>
    </Col>
  )
}

function Scale({ sel }: SceneProps) {
  const [t, setT] = useState(140)
  const [n, setN] = useState(1)
  const [big, setBig] = useState(false)
  const [auto, setAuto] = useState(false)
  const [cache, setCache] = useState(false)
  const [rep, setRep] = useState(false)
  const [down, setDown] = useState(false)
  useWhen(sel, { replica: () => setRep(true), failover: () => (setN((x) => Math.max(2, x)), setDown(true)), loadtest: () => setT(600), horizontal: () => setN((x) => Math.max(2, x)), vertical: () => setBig(true), autoscale: () => setAuto(true) })
  const cap = big ? 200 : 100
  const want = Math.min(6, Math.ceil(t / (cap * 0.8)))
  const k = auto ? Math.max(1, want) : n
  const alive = Math.max(1, k - (down && k > 1 ? 1 : 0))
  const load = t / (alive * cap)
  const db = (t * (cache ? 0.25 : 1)) / (rep ? 500 : 250)
  const tone = (x: number) => (x > 1 ? 'var(--bad)' : x > 0.8 ? '#d97706' : 'var(--c)')
  const lost = Math.max(0, 1 - 1 / Math.max(load, db))
  return (
    <Col g={12} style={wide(600)}>
      <Row g={20} wrap>
        <Dial t="People per second" w="traffic" at="r" v={t} set={setT} min={20} max={600} step={10} />
        <Tx b data-w="loadtest" data-at="b" s={16} style={{ minWidth: 190, color: lost ? 'var(--bad)' : 'var(--ok)' }} role="status">
          {lost ? `${Math.round(lost * 100)}% get an error` : 'Everyone gets in'}
        </Tx>
      </Row>
      <Flow links={[['cdn', 'lb'], ['lb', 'pool'], ['pool', 'db']]} style={{ gap: '26px 40px' }}>
        <Node n="cdn" w="cdn" at="t" i={Cloud} t="CDN" sub="photos" />
        <Node n="lb" w="loadbalancer" at="t" i={Shuffle} t="Load balancer" />
        <Row data-n="pool" data-w="stateless" data-at="tr" g={7} wrap j="center" style={{ maxWidth: 216 }}>
          {Array.from({ length: k }, (_, i) => {
            const dead = down && k > 1 && i === k - 1
            return (
              <div key={i} className="node fadein" data-w={dead ? 'failover' : undefined} data-at="b" onClick={() => setDown(!down)} style={{ minWidth: 0, minHeight: 0, width: big ? 64 : 46, height: big ? 74 : 58, padding: 6, opacity: dead ? 0.3 : 1, cursor: 'pointer', justifyContent: 'space-between' }}>
                <Server size={big ? 26 : 18} />
                <i style={{ width: '100%', height: 6, borderRadius: 9, background: 'var(--s3)', overflow: 'hidden' }}>
                  <i style={{ display: 'block', height: '100%', width: `${dead ? 0 : Math.min(100, load * 100)}%`, background: tone(load), transition: 'width 260ms, background 260ms' }} />
                </i>
              </div>
            )
          })}
        </Row>
        <Col data-n="db" g={7}>
          <Node n="db1" w="sharding" at="r" i={Database} t="Database" sub={`${Math.min(999, Math.round(db * 100))}% busy`} style={{ color: db > 1 ? 'var(--bad)' : undefined }} />
          {rep && <Node n="db2" w="replica" at="r" i={Layers} t="Read copy" className="fadein" style={{ minHeight: 0 }} />}
        </Col>
      </Flow>
      <Row wrap j="center" g="6px 18px">
        <Btn data-w="horizontal" data-at="t" disabled={auto} onClick={() => setN(n >= 6 ? 1 : n + 1)}>
          Add a server
        </Btn>
        <Tick on={big} set={setBig} data-w="vertical" data-at="t">
          Bigger servers
        </Tick>
        <Tick on={auto} set={setAuto} data-w="autoscale" data-at="t">
          Autoscale
        </Tick>
        <Tick on={cache} set={setCache} data-w="cacheh" data-at="b">
          Cache
        </Tick>
        <Tick on={rep} set={setRep}>
          Read copy
        </Tick>
        <Tick on={down} set={setDown} data-w={down && k > 1 ? undefined : 'failover'} data-at="b">
          Kill one
        </Tick>
      </Row>
    </Col>
  )
}

type Shape = 'monolith' | 'microservices' | 'serverlessa' | 'eventdriven'
function Architecture({ sel }: SceneProps) {
  const [s, setS] = useState<Shape>('monolith')
  const [run, setRun] = useState(0)
  const [cut, setCut] = useState(false)
  useWhen(sel, { monolith: () => setS('monolith'), microservices: () => setS('microservices'), gateway: () => setS('microservices'), serverlessa: () => setS('serverlessa'), eventdriven: () => setS('eventdriven'), broker: () => setS('eventdriven'), backendx: () => setS('monolith'), coupling: () => setS('monolith'), spof: () => setS('monolith') })
  const jobs = [['a', 'Orders'], ['b', 'Payments'], ['c', 'Email']] as const
  const mid = s === 'monolith' ? 'app' : s === 'eventdriven' ? 'bus' : 'gate'
  const links: Link[] = s === 'monolith' ? [['fe', 'app'], ['app', 'db']] : [['fe', mid], ...jobs.map(([k]) => [mid, k] as Link)]
  const trip = s === 'monolith' ? ['fe>app', 'app>db'] : ['fe>' + mid, mid + '>a', ...(s === 'eventdriven' ? [mid + '>b', mid + '>c'] : [])]
  return (
    <Col g={20} style={wide(590)}>
      <Pick v={s} set={(v) => (setS(v), setCut(false))} of={{ monolith: 'One big app', microservices: 'Small services', serverlessa: 'Functions', eventdriven: 'Events' }} style={{ alignSelf: 'center', justifyContent: 'center' }} />
      <Flow key={s} links={links} trip={trip} run={run} className="fadein" style={{ minHeight: 236, gap: '30px 60px' }}>
        <Node n="fe" w="frontend" at="l" i={MonitorSmartphone} t="Front end" sub="what people see" />
        {s === 'monolith' ? (
          <>
            <Bx data-n="app" data-w="monolith" data-at="tl" p={14} g={8} style={{ opacity: cut ? 0.35 : 1 }}>
              <b data-w="backendx" data-at="t">Back end</b>
              {jobs.map(([k, t]) => (
                <div key={k} data-w={k === 'b' ? 'coupling' : undefined} data-at="r" style={{ padding: '7px 16px', borderRadius: 8, background: 'color-mix(in oklab, var(--c) 18%, var(--s1))', fontWeight: 600 }}>
                  {t}
                </div>
              ))}
            </Bx>
            <Node n="db" w="spof" at="r" i={Database} t="Database" sub={cut ? 'down: all stops' : 'only one'} onClick={() => setCut(!cut)} style={{ cursor: 'pointer', color: cut ? 'var(--bad)' : undefined }} />
          </>
        ) : (
          <>
            <Node n={mid} w={s === 'eventdriven' ? 'broker' : 'gateway'} at="t" i={s === 'eventdriven' ? Mail : Globe} t={s === 'eventdriven' ? 'Broker' : 'Gateway'} sub={s === 'eventdriven' ? '"order paid"' : 'one front door'} />
            <Col data-w={s} data-at="tr" g={12}>
              {jobs.map(([k, t]) => (
                <Node key={k} n={k} i={s === 'serverlessa' ? Zap : Server} t={t} sub={s === 'serverlessa' ? 'asleep until called' : undefined} style={{ minHeight: 0, flexDirection: 'row', gap: 9 }} />
              ))}
            </Col>
          </>
        )}
      </Flow>
      <Row j="space-between" wrap g={10}>
        <Btn v="main" onClick={() => setRun(run + 1)}>
          Place an order
        </Btn>
        <Row g={8} data-w="stackx" data-at="t" style={mono}>
          React, Node, Postgres
        </Row>
        <Tx m data-w="fullstack" data-at="t">
          one person, both ends
        </Tx>
      </Row>
    </Col>
  )
}
export default { request: Request, url: Url, api: Api, live: Live, backend: Backend, scale: Scale, architecture: Architecture }
