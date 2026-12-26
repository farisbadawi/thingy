import { useState } from 'react'
import { Check, Gift, Hammer, RotateCw, Upload, X } from 'lucide-react'
import { Btn, Col, Pick, Row, Tick, Tx, Win, useWhen, type SceneProps } from '../../ui/kit'

type Place = 'dev' | 'prod'
type Vals = { name: string; gift: boolean }
const KEYS = { dev: 'test_8f2c41', prod: 'live_51ab90' }
const START: Record<Place, Vals> = { dev: { name: 'Fern (testing)', gift: true }, prod: { name: 'Fern', gift: false } }
const mono = { fontFamily: 'var(--mono)', fontSize: 13, letterSpacing: '-.03em' } as const
const box = { borderRadius: 13, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line), var(--lift)' }
const Code = ({ children, w, at }: { children: React.ReactNode; w?: string; at?: string }) => <span data-w={w} data-at={at} style={{ color: 'var(--ct)', fontWeight: 600 }}>{children}</span>

export default function Config({ sel }: SceneProps) {
  const [place, setPlace] = useState<Place>('dev')
  const [vals, setVals] = useState(START)
  const [built, setBuilt] = useState({ dev: START.dev.name, prod: START.prod.name })
  const [live, setLive] = useState({ dev: START.dev.gift, prod: START.prod.gift })
  const [ignored, setIgnored] = useState(true)
  const [pushed, setPushed] = useState<string[] | null>(null)
  const dev = place === 'dev'
  const v = vals[place]
  const set = (p: Partial<Vals>) => setVals({ ...vals, [place]: { ...v, ...p } })
  const files = ['config.ts', '.env.example', '.gitignore', ...(ignored ? [] : ['.env'])]
  const leaked = !!pushed?.includes('.env')
  useWhen(sel, { envfilex: () => setPlace('dev'), devenv: () => setPlace('dev'), prodenv: () => setPlace('prod'), leakedx: () => (setIgnored(false), setPushed(['config.ts', '.env.example', '.gitignore', '.env'])) })
  const row = (id: string, name: string, value: React.ReactNode) => (
    <Row key={name} g={8} j="space-between" style={{ height: 33, borderTop: '1px solid var(--line)' }}>
      <span data-w={id || undefined} data-at="l" style={{ ...mono, fontWeight: 600 }}>{name}</span>
      {value}
    </Row>
  )
  const waiting = built[place] !== v.name ? 'The new name waits for a build.' : live[place] !== v.gift ? 'The switch waits for a restart.' : 'The app matches the settings.'
  return (
    <Col g={12} style={{ width: 'min(100%, 600px)' }}>
      <Row g={12} j="space-between" wrap>
        <Pick v={place} set={setPlace} of={{ dev: 'Your computer', prod: 'The live site' }} />
        <Row g={8}>
          <Btn data-w="buildtime" data-at="t" onClick={() => (setBuilt({ ...built, [place]: v.name }), setLive({ ...live, [place]: v.gift }))} style={{ minHeight: 36 }}><Hammer size={15} /> Build</Btn>
          <Btn data-w="runtimex" data-at="t" onClick={() => setLive({ ...live, [place]: v.gift })} style={{ minHeight: 36 }}><RotateCw size={15} /> Restart</Btn>
        </Row>
      </Row>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 270px), 1fr))', gap: 12 }}>
        <Col g={0} p="9px 14px 6px" style={{ ...box, height: 174 }}>
          <Row j="space-between" style={{ height: 28 }}>
            <Tx b s={14} data-w={dev ? 'envfilex' : undefined} data-at="r" style={dev ? { ...mono, fontSize: 14 } : undefined}>{dev ? '.env' : 'Server settings'}</Tx>
            <Tx s={13} m>{dev ? 'only on your disk' : 'in the dashboard'}</Tx>
          </Row>
          {row('publicvar', 'PUBLIC_NAME', <input aria-label="Shop name" value={v.name} maxLength={16} onChange={(e) => set({ name: e.target.value })} style={{ width: 132, height: 28, padding: '0 8px', border: 0, borderRadius: 7, background: 'var(--s2)', ...mono }} />)}
          {row('envvar', 'PAYMENT_KEY', <span data-w="apikeyx" data-at="r" style={{ ...mono, color: dev ? undefined : 'var(--bad)' }}>{KEYS[place]}</span>)}
          {row('flagx', 'GIFT_CARDS', <Tick on={v.gift} set={(gift) => set({ gift })}><span style={{ ...mono, width: 24 }}>{v.gift ? 'on' : 'off'}</span></Tick>)}
          {row('', 'PORT', <Tx s={13} m style={mono}>not set</Tx>)}
        </Col>
        <Win url={<span data-w={dev ? 'devenv' : 'prodenv'} data-at="r">{dev ? 'localhost:3000' : 'fern.shop'}</span>}>
          <Col g={6} p="11px 14px" style={{ height: 134 }}>
            <Row j="space-between"><Tx b s={19}>{built[place] || ' '}</Tx><Tx b s={15}>£4.50</Tx></Row>
            <Row g={8} style={{ height: 38 }}><Btn v="main" style={{ pointerEvents: 'none' }} tabIndex={-1}>Buy soup</Btn>{live[place] && <Row g={6} style={{ fontSize: 14, fontWeight: 600 }}><Gift size={16} color="var(--ct)" /> Gift cards</Row>}</Row>
            <Tx s={13.5} style={{ color: dev ? 'var(--ink2)' : 'var(--bad)', fontWeight: dev ? 400 : 600 }}>{dev ? 'Test key: no real money moves' : 'Live key: this charges real cards'}</Tx>
            <Tx s={13} m role="status">{waiting}</Tx>
          </Col>
        </Win>
        <Col g={3} p="9px 14px" style={{ ...box, height: 142 }}>
          <Row j="space-between" style={{ height: 24 }}><Tx b s={14} data-w="configfile" data-at="r" style={{ ...mono, fontSize: 14 }}>config.ts</Tx><Tx s={13} m>same in both places</Tx></Row>
          <pre style={{ ...mono, lineHeight: '21px', whiteSpace: 'pre' }}>
            <Code>name</Code>: env.PUBLIC_NAME,{'\n'}<Code>key</Code>: env.PAYMENT_KEY,{'\n'}<Code>port</Code>: env.PORT <span data-w="fallback" data-at="r" style={{ borderRadius: 4, background: 'var(--s2)' }}>?? 3000</span>,{'\n'}<span data-w="hardcoded" data-at="r"><Code>currency</Code>: <span style={{ borderRadius: 4, background: 'var(--s2)' }}>'GBP'</span>,</span>
          </pre>
        </Col>
        <Col g={5} p="9px 14px" style={{ ...box, height: 142 }}>
          <Tick on={ignored} set={(on) => (setIgnored(on), setPushed(null))} data-w="ignorex" data-at="r"><span style={mono}>.gitignore lists .env</span></Tick>
          <Row g="4px 14px" wrap style={{ ...mono, height: 42, alignContent: 'flex-start' }}>
            {['config.ts', '.env.example', '.gitignore', '.env'].map((f) => {
              const up = pushed?.includes(f)
              return <Row key={f} g={5} data-w={f === '.env.example' ? 'envexample' : undefined} data-at="r" style={{ width: 118, height: 19, color: pushed ? (up ? (f === '.env' ? 'var(--bad)' : 'var(--ink)') : 'var(--ink3)') : 'var(--ink2)' }}><span style={{ width: 15, display: 'grid' }}>{pushed && (up ? <Check size={14} /> : <X size={14} />)}</span>{f}</Row>
            })}
          </Row>
          <Row g={11} j="space-between"><Tx s={13.5} role="status" data-w={leaked ? 'leakedx' : undefined} data-at="bl" style={{ color: leaked ? 'var(--bad)' : 'var(--ink2)', fontWeight: leaked ? 600 : 400 }}>{leaked ? 'Your key is public now. Make a new one.' : pushed ? 'Shared safely. The key stayed home.' : 'What will everyone be able to read?'}</Tx><Btn v="main" onClick={() => setPushed(files)} style={{ flex: 'none', minHeight: 36, padding: '0 12px', fontSize: 14 }}><Upload size={14} /> Push</Btn></Row>
        </Col>
      </div>
    </Col>
  )
}
