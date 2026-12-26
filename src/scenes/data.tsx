import { useState, type CSSProperties, type ReactNode } from 'react'
import { BarChart3, Clock, Database, FileSpreadsheet, Filter, HardDrive, Image, Key, Link2, Warehouse, Zap } from 'lucide-react'
import { Btn, Bx, Col, Flow, L, Node, Pic, Pick, Row, Src, Tx, useWhen, type SceneProps } from '../ui/kit'

const wide = (n: number): CSSProperties => ({ width: `min(100%, ${n}px)` })
const mono: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 13.5 }
const soft = 'color-mix(in oklab, var(--c) 17%, var(--s1))'

const USERS = [[1, 'Mina', 'mina@mail.com'], [2, 'Noor', 'noor@mail.com'], [3, 'Tom', null]] as const
const ORDERS = [[90, 1, 24, 'paid', 'Lyon'], [91, 2, 80, 'paid', 'Oslo'], [92, 1, 15, 'failed', 'Lyon'], [93, 3, 42, 'paid', 'Oslo'], [94, 2, 31, 'paid', 'Oslo']] as const
function Tables() {
  const [u, setU] = useState<number | null>(1)
  const cap = (t: string, w?: string) => (
    <Row g={7} style={{ fontWeight: 650, padding: '0 0 6px 4px' }}>
      <Database size={15} color="var(--ct)" /> <span data-w={w} data-at="r">{t}</span>
    </Row>
  )
  return (
    <Col g={18} style={wide(620)}>
      <Row wrap g={22} a="flex-start" j="center">
        <div style={{ flex: '1 1 250px' }}>
          {cap('users', 'tablex')}
          <Bx g={0} style={{ overflow: 'hidden' }}>
            <table className="tb" style={mono}>
              <thead style={{ background: 'var(--s2)' }}>
                <tr>
                  <th><span data-w="primary" data-at="t"><Key size={12} /> id</span></th>
                  <th><span data-w="columnx" data-at="t">name</span></th>
                  <th><span data-w="uniquex" data-at="t">email</span></th>
                </tr>
              </thead>
              <tbody>
                {USERS.map((r) => (
                  <tr key={r[0]} data-w={r[0] === 2 ? 'rowx' : undefined} data-at="l" onPointerEnter={() => setU(r[0])} style={{ background: u === r[0] ? soft : undefined }}>
                    <td>{r[0]}</td>
                    <td>{r[1]}</td>
                    <td>{r[2] ?? <i data-w="nullx" data-at="r" style={{ color: 'var(--ink3)' }}>null</i>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Bx>
        </div>
        <div style={{ flex: '1 1 250px' }}>
          {cap('orders')}
          <Bx g={0} style={{ overflow: 'hidden' }}>
            <table className="tb" style={mono}>
              <thead style={{ background: 'var(--s2)' }}>
                <tr>
                  <th>id</th>
                  <th><span data-w="foreign" data-at="t"><Link2 size={12} /> user_id</span></th>
                  <th><span data-w="datatype" data-at="t">total</span></th>
                </tr>
              </thead>
              <tbody data-w="relation" data-at="r">
                {ORDERS.map((r) => (
                  <tr key={r[0]} onPointerEnter={() => setU(r[1])} style={{ background: u === r[1] ? soft : undefined }}>
                    <td>{r[0]}</td>
                    <td>{r[1]}</td>
                    <td>{r[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Bx>
        </div>
      </Row>
      <Row wrap g={14} a="stretch">
        <Src data-w="schema" data-at="l" style={{ flex: '1 1 260px', padding: '11px 16px', fontSize: 13 }} t={`orders.user_id // to users.id\norders.total   // number`} />
        <Col f="1 1 260px" g={7} style={mono}>
          <Row j="space-between" data-w="indexx" data-at="r">index on user_id <Zap size={15} color="var(--ct)" /></Row>
          <span data-w="manytomany" data-at="r" style={{ alignSelf: 'flex-start' }}>orders_plants (both ids)</span>
          <Row g={14}>
            <span data-w="migration" data-at="b">004_add_phone.sql</span>
            <span data-w="seed" data-at="b">seed.sql</span>
          </Row>
        </Col>
      </Row>
    </Col>
  )
}

function Query({ sel }: SceneProps) {
  const [on, setOn] = useState({ where: true, joinq: true, groupby: false, orderby: true, limit: false })
  const flip = (k: keyof typeof on) => setOn({ ...on, [k]: !on[k] })
  const show = (k: keyof typeof on) => () => setOn((o) => ({ ...o, [k]: true }))
  useWhen(sel, { where: show('where'), joinq: show('joinq'), groupby: show('groupby'), aggregate: show('groupby'), orderby: show('orderby'), limit: show('limit') })
  type R = Record<string, string | number>
  let rows: R[] = ORDERS.filter((o) => !on.where || o[3] === 'paid').map((o) => ({ id: o[0], ...(on.joinq ? { name: USERS.find((u) => u[0] === o[1])![1] } : { user_id: o[1] }), total: o[2], status: o[3], city: o[4] }))
  if (on.groupby) rows = Object.values(rows.reduce((a: Record<string, R>, r) => ((a[r.city] ??= { city: r.city, sum: 0 }), ((a[r.city].sum as number) += r.total as number), a), {}))
  else rows = rows.map(({ city: _c, ...r }) => r)
  const by = on.groupby ? 'sum' : 'total'
  if (on.orderby) rows = [...rows].sort((a, b) => (b[by] as number) - (a[by] as number))
  if (on.limit) rows = rows.slice(0, 2)
  const line = (k: keyof typeof on, t: ReactNode) => (
    <button type="button" data-w={k} data-at="r" aria-pressed={on[k]} onClick={() => flip(k)} style={{ display: 'block', textAlign: 'left', opacity: on[k] ? 1 : 0.32, textDecoration: on[k] ? undefined : 'line-through', transition: 'opacity 160ms' }}>
      {t}
    </button>
  )
  const K = ({ children }: { children: ReactNode }) => <span className="k-key">{children}</span>
  return (
    <Col g={14} style={wide(600)}>
      <Row wrap g={16} a="stretch">
        <div data-w="sql" data-at="tl" className="src" style={{ flex: '1 1 270px', lineHeight: 2.05 }}>
          <span data-w="selectq" data-at="r"><K>SELECT</K> {on.groupby ? <>city, <span data-w="aggregate" data-at="t">SUM(total)</span></> : '*'}</span>
          <br />
          <K>FROM</K> orders
          {line('joinq', <><K>JOIN</K> users <K>ON</K> user_id</>)}
          {line('where', <><K>WHERE</K> status = <span className="k-str">'paid'</span></>)}
          {line('groupby', <><K>GROUP BY</K> city</>)}
          {line('orderby', <><K>ORDER BY</K> {by} <K>DESC</K></>)}
          {line('limit', <><K>LIMIT</K> <span className="k-num">2</span></>)}
        </div>
        <Bx data-w="result" data-at="tr" f="1 1 270px" g={0} style={{ overflow: 'hidden', minHeight: 236 }}>
          <table className="tb" style={mono}>
            <thead style={{ background: 'var(--s2)' }}>
              <tr>{Object.keys(rows[0]).map((k) => <th key={k}>{k}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={String(r.id ?? r.city)} className="fadein">
                  {Object.values(r).map((v, i) => <td key={i}>{v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </Bx>
      </Row>
      <Row wrap g="8px 26px" j="center" style={{ fontSize: 14 }}>
        <span data-w="fulltext" data-at="b">Read all 5 rows, no index</span>
        <span data-w="nplus1" data-at="b">1 query instead of 6</span>
        <span data-w="transaction" data-at="b" style={mono}>BEGIN ... COMMIT</span>
      </Row>
    </Col>
  )
}

const KINDS = { relational: 'Tables', document: 'Documents', keyvalue: 'Key and value', objectstore: 'Files', vector: 'Meaning', searchindex: 'Words', timeseries: 'Time', graphdb: 'Links', warehouse: 'Reports' }
type Kind = keyof typeof KINDS
const GOOD: Record<Kind, string> = { relational: 'users, orders, payments. Start here.', document: 'forms and pages where every record is different.', keyvalue: 'sessions, caches and counters.', objectstore: 'photos, videos and PDFs.', vector: '"find me something like this".', searchindex: 'search boxes that forgive typos.', timeseries: 'sensors, prices and server graphs.', graphdb: 'friends of friends and routes.', warehouse: 'questions about years of data.' }
function Stores({ sel }: SceneProps) {
  const [k, setK] = useState<Kind>('relational')
  const [q, setQ] = useState('frn')
  useWhen(sel, { ...Object.fromEntries(Object.keys(KINDS).map((x) => [x, () => setK(x as Kind)])), nosql: () => setK('document') })
  const words = ['desk fern', 'tall palm', 'moss ball', 'fig tree']
  const near = (w: string) => [...q.toLowerCase()].reduce((i, c) => (i < 0 ? i : w.indexOf(c, i) < 0 ? -1 : w.indexOf(c, i) + 1), 0) >= 0
  const pts = [[60, 60, 'fern'], [86, 82, 'moss'], [50, 96, 'palm'], [214, 50, 'chair'], [238, 78, 'desk'], [150, 146, 'mug']] as const
  const body: Record<Kind, ReactNode> = {
    relational: (
      <table className="tb" style={mono}>
        <thead><tr><th>id</th><th>name</th><th>price</th></tr></thead>
        <tbody>{[[1, 'fern', 12], [2, 'palm', 40], [3, 'moss', 8]].map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
      </table>
    ),
    document: (
      <Row g={10} wrap a="flex-start">
        <Src t={'{\n  "name": "fern",\n  "light": "low"\n}'} style={{ flex: '1 1 150px' }} />
        <Src t={'{\n  "name": "pot",\n  "sizes": [9, 12]\n}'} style={{ flex: '1 1 150px' }} />
      </Row>
    ),
    keyvalue: <Col g={7} style={mono}>{[['session:8f2', 'mina'], ['cart:mina', '3 items'], ['visits', '10482']].map(([a, b]) => <Row key={a} j="space-between" p="8px 12px" style={{ background: soft, borderRadius: 8 }}><b>{a}</b><span>{b}</span></Row>)}</Col>,
    objectstore: <Row g={10}>{[0, 1, 2].map((i) => <Col key={i} f={1} g={5}><Pic k={i} style={{ height: 88 }} /><Tx m s={13} mono>{['a1.jpg', 'b7.jpg', 'c3.png'][i]}</Tx></Col>)}</Row>,
    vector: (
      <svg viewBox="0 0 300 170" style={{ width: '100%', height: 170 }} aria-label="Similar things sit close together">
        <circle cx="66" cy="78" r="46" fill="color-mix(in oklab, var(--c) 16%, transparent)" />
        {pts.map(([x, y, t], i) => <g key={t}><circle cx={x} cy={y} r="6" fill={i < 3 ? 'var(--c)' : 'var(--ink3)'} /><text x={x + 10} y={y + 5} fontSize="14" fill="var(--ink)">{t}</text></g>)}
      </svg>
    ),
    searchindex: (
      <Col g={8}>
        <div className="fieldbox"><input aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        {words.map((w) => <div key={w} style={{ padding: '2px 10px', fontWeight: near(w) && q ? 700 : 400, opacity: near(w) || !q ? 1 : 0.3 }}>{w}</div>)}
      </Col>
    ),
    timeseries: <svg viewBox="0 0 300 150" style={{ width: '100%', height: 170 }} aria-label="A reading every second"><path d={Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${i * 5} ${75 + Math.sin(i / 4) * 34 + Math.sin(i * 2.1) * 7}`).join('')} fill="none" stroke="var(--c)" strokeWidth="3" /></svg>,
    graphdb: (
      <svg viewBox="0 0 300 160" style={{ width: '100%', height: 170 }} aria-label="People and who they follow">
        <path d="M60 40L150 80L240 36M150 80L90 134M150 80L226 130M60 40L90 134" stroke="var(--line2)" strokeWidth="3" />
        {[[60, 40, 'M'], [150, 80, 'N'], [240, 36, 'T'], [90, 134, 'R'], [226, 130, 'A']].map(([x, y, t]) => <g key={t}><circle cx={x} cy={y} r="17" fill="var(--c)" /><text x={x} y={+y + 5} textAnchor="middle" fontWeight="700" fontSize="14" fill="var(--ci)">{t}</text></g>)}
      </svg>
    ),
    warehouse: <Row g={8} a="flex-end" style={{ height: 170 }}>{[40, 62, 55, 80, 96, 120, 150].map((h, i) => <i key={i} style={{ flex: 1, height: h, borderRadius: 5, background: i === 6 ? 'var(--c)' : soft }} />)}</Row>,
  }
  return (
    <Col g={16} style={wide(520)}>
      <Pick v={k} set={setK} of={KINDS} style={{ justifyContent: 'center', alignSelf: 'center' }} />
      <Bx key={k} data-w={k} data-at="tl" className="fadein" p={20} j="center" style={{ minHeight: 216 }}>
        {body[k]}
      </Bx>
      <Tx s={15.5} style={{ textAlign: 'center' }}>
        Good for {GOOD[k]}
      </Tx>
      <Row j="center" g={26} style={{ fontSize: 14 }}>
        <span data-w="nosql" data-at="l">{k === 'relational' || k === 'warehouse' ? 'This one speaks SQL' : 'This one is NoSQL'}</span>
        <Row g={6} data-w="backup" data-at="r">
          <HardDrive size={15} /> Copied every night
        </Row>
      </Row>
    </Col>
  )
}

const RAW = [['Mina ', '12.00'], ['noor', '80'], ['Mina', '12.00'], ['Tom', '?']]
function Pipeline({ sel }: SceneProps) {
  const [run, setRun] = useState(0)
  const [at, setAt] = useState(4)
  const [live, setLive] = useState(false)
  useWhen(sel, { dedupe: () => setAt(1), clean: () => setAt(1), batch: () => setLive(false), streamingx: () => setLive(true) })
  const done = at >= 3
  return (
    <Col g={18} style={wide(600)}>
      <Flow links={[['src', 'ex'], ['ex', 'tr'], ['tr', 'wh'], ['wh', 'dash']]} trip={['src>ex', 'ex>tr', 'tr>wh', 'wh>dash']} run={run} onStep={setAt} speed={live ? 320 : 700} style={{ gap: '26px 30px' }}>
        <Node n="src" w="sourcex" at="t" i={FileSpreadsheet} t="Shop export" on={at === 0} />
        <Node n="ex" w="extract" at="t" i={Image} t="Extract" sub="take it out" on={at === 1} />
        <Node n="tr" w="transform" at="t" i={Filter} t="Transform" sub="tidy it" on={at === 2} />
        <Node n="wh" w="load" at="t" i={Warehouse} t="Load" sub="put it away" on={at === 3} />
        <Node n="dash" w="dashboardd" at="t" i={BarChart3} t="Dashboard" on={at === 4} />
      </Flow>
      <Row wrap g={18} a="stretch">
        <Bx f="1 1 240px" g={0} style={{ overflow: 'hidden' }}>
          <Row p="8px 14px" j="space-between" style={{ background: 'var(--s2)', fontWeight: 650, fontSize: 14 }}>
            What came in <span>4 rows</span>
          </Row>
          {RAW.map((r, i) => (
            <Row key={i} data-w={i === 2 ? 'dedupe' : i === 3 ? 'clean' : undefined} data-at="r" j="space-between" p="6px 14px" style={{ ...mono, opacity: at >= 2 && i > 1 ? 0.35 : 1, textDecoration: at >= 2 && i > 1 ? 'line-through' : undefined, transition: 'opacity 300ms' }}>
              <span>"{r[0]}"</span>
              <span style={{ color: r[1] === '?' ? 'var(--bad)' : undefined }}>{r[1]}</span>
            </Row>
          ))}
        </Bx>
        <Bx f="1 1 240px" g={0} style={{ overflow: 'hidden' }}>
          <Row p="8px 14px" j="space-between" style={{ background: 'var(--s2)', fontWeight: 650, fontSize: 14 }}>
            <span data-w="etl" data-at="r">What came out</span> <span>{done ? '2 rows' : 'working'}</span>
          </Row>
          {done ? [['Mina', 12], ['Noor', 80]].map((r) => <Row key={r[0]} className="fadein" j="space-between" p="6px 14px" style={mono}><span>{r[0]}</span><span>{r[1]}.00</span></Row>) : <Col p={14}><L /><L w="70%" /></Col>}
        </Bx>
      </Row>
      <Row wrap j="center" g="8px 18px">
        <Btn v="main" onClick={() => setRun(run + 1)}>
          Send a batch
        </Btn>
        <Pick v={live ? 'live' : 'night'} set={(v) => setLive(v === 'live')} of={{ night: 'Once a night', live: 'One by one' }} data-w={live ? 'streamingx' : 'batch'} data-at="t" />
        <Row g={6} data-w="schedule" data-at="b">
          <Clock size={15} /> 02:00
        </Row>
        <Btn data-w="backfill" data-at="b" onClick={() => setRun(run + 1)}>
          Redo last 90 days
        </Btn>
      </Row>
    </Col>
  )
}
export default { tables: Tables, query: Query, stores: Stores, pipeline: Pipeline }
