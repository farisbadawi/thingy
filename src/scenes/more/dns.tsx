import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Search, Server } from 'lucide-react'
import { Btn, Bx, Col, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

const IP = { old: '203.0.113.7', new: '198.51.100.24' }
type Spot = keyof typeof IP
/** How long each place still keeps its copy, as a share of the full time. */
const PLACES: [string, number][] = [['You', 0.5], ['Oslo', 0.12], ['Lagos', 0.3], ['Lima', 0.72], ['Osaka', 1]]
const TTLS: Record<string, number> = { '5 min': 1600, '1 hour': 4500, '1 day': 9000 }
const HOST = 'fernandfriends.com'
type Found = { steps: string[]; page: string }
const mono = { fontFamily: 'var(--mono)', fontSize: 13, letterSpacing: '-.02em' } as const
const cell = { ...mono, padding: '0 0 0 4px', height: 32, borderRadius: 7, border: 0, background: 'var(--s2)', color: 'var(--ink)', width: '100%', minWidth: 0 } as const

export default function Dns({ sel }: SceneProps) {
  const [renew, setRenew] = useState(true)
  const [a, setA] = useState<Spot>('old')
  const [ttl, setTtl] = useState('1 hour')
  const [seen, setSeen] = useState<Spot[]>(PLACES.map(() => 'old'))
  const [name, setName] = useState('www')
  const [found, setFound] = useState<Found | null>(null)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const change = (v: Spot) => {
    setA(v)
    timers.current.forEach(clearTimeout)
    timers.current = PLACES.map(([, part], i) => window.setTimeout(() => setSeen((s) => s.map((x, j) => (j === i ? v : x))), part * TTLS[ttl]))
  }
  const look = (n: string) => {
    const full = n === '@' ? HOST : `${n}.${HOST}`
    const mine = IP[seen[0]]
    const page = seen[0] === 'old' ? 'The old shop opens.' : 'The new shop opens.'
    setFound(n === 'shop' ? { steps: [full, 'NXDOMAIN'], page: 'No record has this name. Nothing opens.' } : n === 'blog' ? { steps: [full, 'pages.inkhost.net', '192.0.2.44'], page: 'The blog opens.' } : { steps: n === '@' ? [full, mine] : [full, HOST, mine], page })
  }
  const missing = found?.steps[1] === 'NXDOMAIN'
  useWhen(sel, { nxdomain: () => !missing && (setName('shop'), look('shop')) })
  const waiting = seen.filter((s) => s !== a).length
  const row = (type: string, w: string, host: ReactNode, value: ReactNode, time: ReactNode) => (
    <div key={w} style={{ display: 'grid', gridTemplateColumns: '46px 38px minmax(0, 1fr) clamp(66px, 14cqw, 84px)', gap: 6, alignItems: 'center', height: 35, borderTop: '1px solid var(--line)' }}>
      <b data-w={w || undefined} data-at="l" style={{ ...mono, justifySelf: 'start', color: 'var(--ct)' }}>{type}</b>
      <span style={mono}>{host}</span>
      <span style={{ ...mono, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value}</span>
      <span style={mono}>{time}</span>
    </div>
  )
  return (
    <Col g={12} style={{ width: 'min(100%, 600px)' }}>
      <Bx p="10px 16px 6px" g={6}>
        <Row wrap g="4px 16px" j="space-between">
          <Col g={0}>
            <Tx b s={17}>{HOST}</Tx>
            <Tx s={13} m>
              Bought at <span data-w="registrar" data-at="b" style={{ color: 'var(--ink)', fontWeight: 600 }}>Nameyard</span>
            </Tx>
          </Col>
          <Tick on={renew} set={setRenew} data-w="renew" data-at="r">
            <span style={{ minWidth: 126 }}>{renew ? 'Renews on 4 May' : 'Runs out on 4 May'}</span>
          </Tick>
        </Row>
        <div>
          <Row j="space-between" style={{ height: 28 }}>
            <Tx b s={14} data-w="zone" data-at="r">DNS records</Tx>
            <Tx s={13} m data-w="nameserver" data-at="l">kept at ns1.plotdns.net</Tx>
          </Row>
          {row('A', 'arecord', <span data-w="apex" data-at="t">@</span>, (
            <select aria-label="Where the A record points" value={a} onChange={(e) => change(e.target.value as Spot)} style={cell}>
              <option value="old">old, {IP.old}</option>
              <option value="new">new, {IP.new}</option>
            </select>
          ), (
            <select aria-label="Time to live" data-w="ttl" data-at="r" value={ttl} onChange={(e) => setTtl(e.target.value)} style={cell}>
              {Object.keys(TTLS).map((t) => <option key={t}>{t}</option>)}
            </select>
          ))}
          {row('CNAME', 'cname', 'www', HOST, '1 hour')}
          {row('CNAME', '', <span data-w="subdom" data-at="b">blog</span>, 'pages.inkhost.net', '1 hour')}
          {row('MX', 'mx', '@', 'mail.letterbox.net', '1 hour')}
          {row('TXT', 'txt', '@', 'site-check=8f21c0', '1 hour')}
        </div>
      </Bx>
      <Col data-w="propagation" data-at="tr" g={6}>
        <Row g={6}>
          {PLACES.map(([p], i) => (
            <Row key={p} f="1 1 0" g={6} j="center" style={{ height: 34, borderRadius: 9, fontSize: 13.5, fontWeight: 600, background: seen[i] === 'new' ? 'var(--c)' : 'var(--s2)', color: seen[i] === 'new' ? 'var(--ci)' : 'var(--ink2)', transition: 'background 250ms, color 250ms' }}>
              <Server size={14} className="hide-s" aria-hidden /> {p}
            </Row>
          ))}
        </Row>
        <Tx s={13.5} role="status" style={{ minHeight: 19, color: 'var(--ink2)' }}>
          {waiting ? `${waiting} of 5 still use the old copy. Sped up: really up to ${ttl}.` : `All five send people to the ${a} server.`}
        </Tx>
      </Col>
      <Row g={10} wrap>
        <Row g={8} f="1 1 310px">
          <div className="fieldbox" style={{ flex: 1, minWidth: 0, padding: '0 8px' }}>
            <select aria-label="Name to look up" value={name} onChange={(e) => (setName(e.target.value), setFound(null))} style={{ ...cell, background: 'none' }}>
              {['@', 'www', 'blog', 'shop'].map((n) => <option key={n} value={n}>{n === '@' ? HOST : `${n}.${HOST}`}</option>)}
            </select>
          </div>
          <Btn v="main" data-w="lookup" data-at="b" aria-label="Look up" onClick={() => look(name)}>
            <Search size={16} className="only-s" aria-hidden /> <span className="hide-s">Look up</span>
          </Btn>
        </Row>
        <Col g={2} f="1 1 262px" j="center" style={{ height: 44 }}>
          <span data-w={missing ? 'nxdomain' : undefined} data-at="r" style={{ ...mono, alignSelf: 'flex-start', fontWeight: 600, whiteSpace: 'nowrap', color: missing ? 'var(--bad)' : 'var(--ct)' }}>{found?.steps.slice(1).join(', ')}</span>
          <Tx s={14} style={{ color: found ? 'var(--ink)' : 'var(--ink3)' }}>{found ? found.page : 'Pick a name and ask where it goes.'}</Tx>
        </Col>
      </Row>
    </Col>
  )
}
