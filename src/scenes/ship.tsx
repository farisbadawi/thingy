import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { Bell, Check, CloudUpload, FileCode, FlaskConical, GitCommitHorizontal, Hammer, HeartPulse, LoaderCircle, MapPin, Package, Play, RotateCcw, Rocket, Theater, X } from 'lucide-react'
import { calm } from '../lib'
import { Btn, Bx, Col, Dial, Flow, L, Node, Pic, Row, Tick, Tx, Win, useWhen, type SceneProps } from '../ui/kit'

const wide = (n: number): CSSProperties => ({ width: `min(100%, ${n}px)` })
const mono: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 14 }

function Deploy({ sel }: SceneProps) {
  const [run, setRun] = useState(0)
  const [at, setAt] = useState(9)
  const [v, setV] = useState(14)
  const [auto, setAuto] = useState(true)
  const [flag, setFlag] = useState(false)
  const [can, setCan] = useState(20)
  useWhen(sel, { flag: () => setFlag(true) })
  const trip = ['c>ci', 'ci>st', ...(auto ? ['st>pr'] : [])]
  const people = Array.from({ length: 40 }, (_, i) => ((i * 17) % 40) / 40 < can / 100)
  return (
    <Col g={18} style={wide(600)}>
      <Flow links={[['c', 'ci'], ['ci', 'st'], ['st', 'pr', 'cd']]} trip={trip} run={run} onStep={setAt} onDone={() => auto && setV((x) => x + 1)} speed={900} style={{ gap: '26px 38px' }}>
        <Node n="c" i={GitCommitHorizontal} t="Your change" on={at === 0} />
        <Node n="ci" w="ci" at="t" i={at === 1 ? LoaderCircle : Hammer} t={<span data-w="buildx" data-at="b">Build and test</span>} on={at === 1} />
        <Node n="st" w="staging" at="t" i={Theater} t="Staging" sub={<span data-w="preview" data-at="b">pr-84.fern.dev</span>} on={at === 2} />
        <Node n="pr" w="production" at="t" i={Rocket} t="Production" sub={`version ${v}`} on={at === 3} />
      </Flow>
      <Row wrap j="center" g={10}>
        <Btn v="main" data-w="deployx" data-at="t" onClick={() => setRun(run + 1)}>
          <CloudUpload size={16} /> Ship it
        </Btn>
        <Btn data-w="rollback" data-at="t" onClick={() => setV(Math.max(13, v - 1))}>
          <RotateCcw size={16} /> Roll back
        </Btn>
        <Btn data-w="hotfix" data-at="t" onClick={() => setV(v + 1)}>
          Hotfix
        </Btn>
        <Tick on={auto} set={setAuto}>
          Go live by itself
        </Tick>
      </Row>
      <Row wrap g={18} a="stretch">
        <Win url={<span data-w="environment" data-at="b">fern.shop, production</span>} style={{ flex: '1 1 230px' }}>
          <Row p={14} g={12} a="flex-start">
            <Pic k={v % 4} style={{ width: 74, height: 74, flex: 'none' }} />
            <Col f={1} g={8}>
              <b>Version {v}</b>
              <L w="80%" />
              {flag && <Btn v="main" className="fadein" style={{ minHeight: 32 }}>New: pay later</Btn>}
            </Col>
          </Row>
        </Win>
        <Col f="1 1 230px" g={8}>
          <Tick on={flag} set={setFlag} data-w="flag" data-at="l">
            Show the new button
          </Tick>
          <Dial t={`Version ${v} reaches`} v={can} set={setCan} min={0} max={100} step={5} unit="%" />
          <Row data-w="canary" data-at="r" g={4} wrap>
            {people.map((on, i) => (
              <i key={i} style={{ width: 9, height: 14, borderRadius: 4, background: on ? 'var(--c)' : 'var(--s3)', transition: 'background 200ms' }} />
            ))}
          </Row>
          <Tx m s={13} data-w="downtime" data-at="r" style={{ alignSelf: 'flex-start' }}>
            0 seconds offline
          </Tx>
        </Col>
      </Row>
    </Col>
  )
}

const LAYERS = [
  ['region', 'Montréal', 'A building full of machines'],
  ['vm', 'Virtual machine', 'A pretend computer. You look after it.'],
  ['containerx', 'Container', 'Your app and everything it needs, in a box'],
  ['functionx', 'Function', 'One piece of code. It sleeps until called.'],
] as const
function Cloud({ sel }: SceneProps) {
  const [n, setN] = useState(2)
  const [awake, setAwake] = useState(false)
  useWhen(sel, { region: () => setN(0), provider: () => setN(0), vm: () => setN(1), containerx: () => setN(2), functionx: () => setN(3), coldstart: () => setN(3) })
  const box = (i: number): React.ReactNode => {
    const [w, t, s] = LAYERS[i]
    const open = i <= n
    return (
      <div data-w={open ? w : undefined} data-at="tr" onClick={(e) => (e.stopPropagation(), setN(i))} style={{ cursor: 'pointer', borderRadius: 15, padding: 14, border: '2.5px solid color-mix(in oklab, var(--c) 78%, var(--ink))', background: `color-mix(in oklab, var(--c) ${6 + i * 11}%, var(--s1))`, transition: 'opacity 300ms', opacity: open ? 1 : 0.4 }}>
        <b>{t}</b>
        <div style={{ fontSize: 13.5, color: 'var(--ink2)', marginBottom: i < 3 ? 10 : 0 }}>{s}</div>
        {i < 3 && box(i + 1)}
        {i === 3 && open && (
          <Btn data-w="coldstart" data-at="b" onClick={(e) => (e.stopPropagation(), setAwake(!awake))} style={{ marginTop: 8, minHeight: 34 }}>
            {awake ? 'Awake: 20 ms' : 'Asleep: first call 900 ms'}
          </Btn>
        )}
      </div>
    )
  }
  return (
    <Row wrap g={24} a="stretch" j="center" style={wide(610)}>
      <div style={{ flex: '1 1 320px', maxWidth: 380 }}>{box(0)}</div>
      <Col f="1 1 190px" g={10} j="center">
        <Row data-w="provider" data-at="t" g={8}>
          <MapPin size={17} /> AWS, Google, Azure
        </Row>
        <Dial t="How deep" v={n + 1} set={(x) => setN(x - 1)} min={1} max={4} />
        {[
          ['image', Package, 'fern:14, the frozen copy'],
          ['orchestrator', LoaderCircle, 'Kubernetes: keep 3 running'],
          ['bucket', CloudUpload, 'photos/ 2,140 files'],
          ['managed', Check, 'Database, run for you'],
          ['iac', FileCode, 'server.tf'],
        ].map(([w, I, t]) => {
          const C = I as typeof Check
          return (
            <Row key={w as string} data-w={w as string} data-at="l" g={9} className="fieldbox" style={{ fontSize: 14, paddingLeft: 16 }}>
              <C size={16} /> {t as string}
            </Row>
          )
        })}
        <Row data-w="billing" data-at="r" j="space-between" style={{ marginTop: 4 }}>
          <Tx m>This month</Tx>
          <b>${[90, 24, 11, 2][n]}</b>
        </Row>
      </Col>
    </Row>
  )
}

const TESTS = [
  ['unit', 'adds up the cart', 12],
  ['unit', 'an empty cart is 0', 9],
  ['integration', 'saves an order and reads it back', 340],
  ['e2e', 'a visitor can sign in and pay', 2900],
] as const
function Testing({ sel }: SceneProps) {
  const [bug, setBug] = useState(false)
  const [done, setDone] = useState(4)
  const [flake, setFlake] = useState(0)
  const go = () => {
    setDone(0)
    setFlake((f) => f + 1)
    TESTS.forEach((_, i) => setTimeout(() => setDone((d) => Math.max(d, i + 1)), calm() ? 0 : 280 * (i + 1)))
  }
  useWhen(sel, { fail: () => (setBug(true), setDone(4)), regression: () => (setBug(true), setDone(4)) })
  const bad = (i: number) => bug && i !== 2
  const n = TESTS.filter((_, i) => i < done && bad(i)).length
  return (
    <Col g={14} style={wide(580)}>
      <Row wrap g={14} a="stretch">
        <pre data-w="tdd" data-at="tl" className="src" style={{ flex: '1 1 270px' }}>
          <span className="k-key">test</span>(<span className="k-str">"adds up the cart"</span>, () ={'> {\n'}
          {'  '}const pay = <span data-w="mock" data-at="r">fakePayment()</span>{'\n'}
          {'  '}<span data-w="assertion" data-at="r">expect(total([2, 3])).toBe(5)</span>{'\n})'}
        </pre>
        <button type="button" data-w={bug ? 'regression' : undefined} data-at="tr" className="src" onClick={() => (setBug(!bug), go())} style={{ flex: '1 1 220px', textAlign: 'left', cursor: 'pointer' }}>
          <span className="k-key">function</span> total(items) {'{'}
          <br />
          &nbsp;&nbsp;<span className="k-key">return</span> <span style={{ background: bug ? 'color-mix(in oklab, var(--bad) 22%, transparent)' : undefined }}>{bug ? 'items[0]' : 'sum(items)'}</span>
          <br />
          {'}'} <span className="k-com">// click to {bug ? 'fix' : 'break'}</span>
        </button>
      </Row>
      <Bx g={0} style={{ overflow: 'hidden' }}>
        {TESTS.map(([k, t, ms], i) => {
          const state = i >= done ? 'wait' : bad(i) ? 'bad' : 'ok'
          return (
            <Row key={t} data-w={i === 1 ? (bug ? 'fail' : undefined) : k} data-at="r" p="8px 18px 8px 14px" g={10} style={{ borderBottom: '1px solid var(--line)' }}>
              {state === 'wait' ? <LoaderCircle size={18} className="spin" color="var(--ink3)" /> : state === 'ok' ? <Check size={18} color="var(--ok)" strokeWidth={3} /> : <X size={18} color="var(--bad)" strokeWidth={3} />}
              <span>{t}</span>
              <Tx m s={13} style={{ marginLeft: 'auto', whiteSpace: 'nowrap' }}>
                {{ unit: 'unit', integration: 'integration', e2e: 'end to end' }[k]}, {ms} ms
              </Tx>
            </Row>
          )
        })}
        <Row data-w="flaky" data-at="r" p="8px 18px 8px 14px" g={10}>
          {flake % 3 === 1 ? <X size={18} color="var(--bad)" strokeWidth={3} /> : <Check size={18} color="var(--ok)" strokeWidth={3} />} loads in under a second
          <Tx m s={13} style={{ marginLeft: 'auto' }}>
            sometimes
          </Tx>
        </Row>
      </Bx>
      <Row wrap g="8px 18px">
        <Btn v="main" onClick={go}>
          <Play size={15} fill="currentColor" /> Run the tests
        </Btn>
        <Tx b role="status" style={{ color: n ? 'var(--bad)' : 'var(--ok)' }}>
          {done < 4 ? 'Running' : n ? `${n} failed` : 'All passed'}
        </Tx>
        <span data-w="coverage" data-at="b">82% covered</span>
        <Row data-w="smoke" data-at="b" g={5}>
          <FlaskConical size={15} /> smoke
        </Row>
        <label data-w="manual" data-at="b" style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
          <input type="checkbox" /> tried it by hand
        </label>
      </Row>
    </Col>
  )
}

function Monitoring({ sel }: SceneProps) {
  const [t, setT] = useState(0)
  const [hot, setHot] = useState(-99)
  const [fixed, setFixed] = useState(false)
  useEffect(() => {
    if (calm()) return
    const i = setInterval(() => setT((x) => x + 1), 260)
    return () => clearInterval(i)
  }, [])
  const spike = () => (setHot(t), setFixed(false))
  useWhen(sel, { incident: spike, alertx: spike, postmortem: () => (setHot(t - 30), setFixed(true)) })
  const val = (k: number) => 0.55 + Math.sin(k * 0.9) * 0.22 + Math.sin(k * 2.3) * 0.12 + (k > hot && k < hot + 26 && !(fixed && k > t - 2) ? Math.min(6.2, (k - hot) * 1.4) : 0)
  const pts = useMemo(() => Array.from({ length: 50 }, (_, i) => val(t - 49 + i)), [t, hot, fixed]) // eslint-disable-line react-hooks/exhaustive-deps
  const now = pts[49]
  const bad = (t - hot < 26 && t >= hot && !fixed && (now > 2 || calm())) || (t === hot && !fixed)
  const X = (i: number) => (i / 49) * 480
  const Y = (v: number) => 128 - v * 17
  return (
    <Col g={14} style={wide(590)}>
      <Row wrap j="space-between" g={10}>
        <Row g={20}>
          {[
            ['errorrate', 'Errors', Math.max(0.1, now).toFixed(1) + '%'],
            ['p95', 'P95', (bad ? 2140 : 310) + ' ms'],
            ['uptime', 'Uptime', '99.95%'],
          ].map(([w, n, x]) => (
            <Col key={w} data-w={w} data-at="tr" g={0} p="0 10px 0 0">
              <Tx m s={13}>{n}</Tx>
              <b style={{ font: '700 25px/1.1 var(--display)', letterSpacing: '-.02em', fontVariantNumeric: 'tabular-nums', color: bad && w !== 'uptime' ? 'var(--bad)' : undefined }}>{x}</b>
            </Col>
          ))}
        </Row>
        <Row g={8}>
          <Btn v="main" onClick={spike}>
            Break something
          </Btn>
          <Btn onClick={() => setFixed(true)} disabled={!bad}>
            Fix it
          </Btn>
        </Row>
      </Row>
      <Bx p="14px 16px" g={0}>
        <svg viewBox="0 0 480 140" style={{ width: '100%', overflow: 'visible' }} role="img" aria-label="Errors over time">
          <path data-w="threshold" data-at="c" d={`M0 ${Y(2)}H480`} stroke="var(--bad)" strokeWidth="2" strokeDasharray="6 6" />
          <path d={`M0 128 ${pts.map((v, i) => `L${X(i)} ${Y(v)}`).join('')} L480 128Z`} fill="color-mix(in oklab, var(--c) 26%, transparent)" />
          <path data-w="metric" data-at="l" d={pts.map((v, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(v)}`).join('')} fill="none" stroke="color-mix(in oklab, var(--c) 82%, var(--ink))" strokeWidth="3" strokeLinejoin="round" />
        </svg>
      </Bx>
      <Row wrap g={14} a="stretch">
        <div data-w="log" data-at="tl" className="tm" style={{ flex: '1 1 270px', fontSize: 13, minHeight: 104, padding: '10px 14px' }}>
          <span className="g">10:41:02 GET /plants 200</span>{'\n'}
          <span className="g">10:41:03 GET /cart 200</span>{'\n'}
          {bad ? <span className="rd">10:41:04 POST /pay 500 card service down</span> : <span className="g">10:41:04 POST /pay 200</span>}
        </div>
        <Col f="1 1 230px" g={8}>
          <Row data-w={bad ? 'incident' : undefined} data-at="tr" g={10} p="9px 13px" style={{ borderRadius: 11, background: bad ? 'var(--bad)' : 'color-mix(in oklab, var(--ok) 15%, var(--s1))', color: bad ? '#fff' : 'var(--ok)', fontWeight: 650, transition: 'background 200ms' }}>
            <Bell size={18} data-w={bad ? 'alertx' : undefined} data-at="l" /> {bad ? 'Payments are failing' : 'All good'}
          </Row>
          <Row g={14} style={{ fontSize: 14 }}>
            <Row data-w="health" data-at="b" g={6}>
              <HeartPulse size={16} /> /health {bad ? 'fails' : 'ok'}
            </Row>
            <Row data-w="oncall" data-at="b" g={6}>
              Noor is on call
            </Row>
          </Row>
          <Row data-w="tracex" data-at="r" g={3} style={{ ...mono, fontSize: 12.5 }}>
            {[['web', 1], ['cart', 1.4], ['pay', bad ? 5 : 1.6]].map(([n, w], i) => (
              <span key={n} style={{ flex: w as number, padding: '3px 7px', borderRadius: 5, background: i === 2 && bad ? 'var(--bad)' : 'color-mix(in oklab, var(--c) 40%, var(--s1))', color: i === 2 && bad ? '#fff' : undefined, transition: 'flex 300ms' }}>
                {n}
              </span>
            ))}
          </Row>
          {fixed && hot > -90 && (
            <Tx m data-w="postmortem" data-at="r" className="fadein" style={{ alignSelf: 'flex-start' }}>
              What broke, why, what changes
            </Tx>
          )}
        </Col>
      </Row>
    </Col>
  )
}

const FIXES = { imageopt: 'Smaller images', split: 'Split the code', minify: 'Minify', compress: 'Compress', lazy: 'Load photos later', preload: 'Preload the font', cachehit: 'Second visit' } as const
type Fx = keyof typeof FIXES
function Speed() {
  const [on, setOn] = useState<Fx[]>([])
  const h = (k: Fx) => on.includes(k)
  const kb = { html: 40, css: 90, js: 900, font: 120, hero: 2400, photos: 3100 }
  if (h('split')) kb.js = 320
  if (h('minify')) ((kb.js *= 0.65), (kb.css *= 0.65))
  if (h('compress')) ((kb.js *= 0.32), (kb.css *= 0.25), (kb.html *= 0.3))
  if (h('imageopt')) ((kb.hero = 170), (kb.photos = 420))
  if (h('lazy')) kb.photos = 0
  if (h('cachehit')) ((kb.js = 1), (kb.css = 1), (kb.font = 1), (kb.hero = 1), (kb.photos = Math.min(kb.photos, 1)))
  // A phone on an ordinary connection, about 1,250 kB a second, in the order a browser would fetch things.
  const ms = (k: number) => 60 + k * 0.8
  const css0 = ms(kb.html)
  const js0 = css0
  const base = css0 + ms(kb.css)
  const font0 = h('preload') ? css0 : base
  const hero0 = base + ms(kb.js) * 0.5
  const rows: [string, keyof typeof kb, number][] = [['page.html', 'html', 0], ['style.css', 'css', css0], ['app.js', 'js', js0], ['font.woff2', 'font', font0], ['hero.jpg', 'hero', hero0], ['12 photos', 'photos', hero0 + 80]]
  const end = Math.max(...rows.map(([, k, s]) => (kb[k] ? s + ms(kb[k]) : 0)))
  const lcp = hero0 + ms(kb.hero)
  const total = Object.values(kb).reduce((a, b) => a + b, 0)
  const good = lcp < 2500
  return (
    <Col g={16} style={wide(600)}>
      <Row wrap j="space-between" g={14}>
        <Col data-w="lcp" data-at="tr" g={0} p="0 12px 0 0">
          <Tx m s={13}>Main picture shows after</Tx>
          <b style={{ font: '700 38px/1.1 var(--display)', letterSpacing: '-.03em', color: good ? 'var(--ok)' : 'var(--bad)', fontVariantNumeric: 'tabular-nums' }}>{(lcp / 1000).toFixed(1)} s</b>
        </Col>
        <Row g={24}>
          <Col data-w="inp" data-at="t" g={0}>
            <Tx m s={13}>Tap answers in</Tx>
            <b style={{ fontSize: 19 }}>{h('split') ? 120 : 380} ms</b>
          </Col>
          <Col data-w="cls" data-at="t" g={0}>
            <Tx m s={13}>Page jumps by</Tx>
            <b style={{ fontSize: 19 }}>{h('preload') ? '0.02' : '0.21'}</b>
          </Col>
          <Col data-w="bundle" data-at="t" g={0}>
            <Tx m s={13}>JavaScript</Tx>
            <b style={{ fontSize: 19 }}>{Math.round(kb.js)} kB</b>
          </Col>
        </Row>
      </Row>
      <Bx data-w="waterfall" data-at="tl" p="14px 18px" g={7}>
        {rows.map(([n, k, s]) => (
          <div key={n} style={{ display: 'grid', gridTemplateColumns: '84px 1fr', alignItems: 'center', opacity: kb[k] ? 1 : 0.4 }}>
            <span style={{ ...mono, fontSize: 13 }}>{n}</span>
            <div style={{ position: 'relative', height: 20 }}>
              <div style={{ position: 'absolute', height: 20, minWidth: 4, borderRadius: 5, left: `${(s / 6200) * 100}%`, width: kb[k] ? `${(ms(kb[k]) / 6200) * 100}%` : 4, background: k === 'hero' ? 'var(--c)' : 'color-mix(in oklab, var(--c) 45%, var(--s3))', transition: 'all 420ms var(--out)' }} />
              {k === 'hero' && <i style={{ position: 'absolute', top: -96, bottom: -30, width: 2, left: `${(lcp / 6200) * 100}%`, background: good ? 'var(--ok)' : 'var(--bad)', transition: 'left 420ms var(--out)' }} />}
            </div>
          </div>
        ))}
        <Tx m s={13} style={{ textAlign: 'right' }}>
          {(total / 1000).toFixed(1)} MB, all done in {(end / 1000).toFixed(1)} s
        </Tx>
      </Bx>
      <Row wrap g="4px 38px" j="center">
        {(Object.keys(FIXES) as Fx[]).map((k) => (
          <Tick key={k} on={h(k)} set={(v) => setOn(v ? [...on, k] : on.filter((x) => x !== k))} data-w={k} data-at="l">
            {FIXES[k]}
          </Tick>
        ))}
        <Tx m data-w="skeletonx" data-at="r">
          Show the layout first
        </Tx>
      </Row>
    </Col>
  )
}
export default { deploy: Deploy, cloud: Cloud, testing: Testing, monitoring: Monitoring, speed: Speed }
