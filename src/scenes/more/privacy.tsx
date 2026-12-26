import { useRef, useState } from 'react'
import { Bike, Download, ShieldAlert, Trash2, UserRound } from 'lucide-react'
import { Btn, Col, Pic, Row, Tx, Win, useWhen, type SceneProps } from '../../ui/kit'

type View = 'shop' | 'account' | 'policy' | 'file'
const line = { minHeight: 30, borderTop: '1px solid var(--line)', fontSize: 13.5 } as const
const link = { fontSize: 13.5, fontWeight: 600, color: 'var(--ct)', textDecoration: 'underline', textUnderlineOffset: 3 } as const
const KEEP: Record<string, string> = { 6: '6 months', 24: '2 years', 0: 'forever' }

export default function Privacy({ sel }: SceneProps) {
  const [view, setView] = useState<View>('shop')
  const [ans, setAns] = useState<{ yes: boolean; at: string } | null>(null)
  const [birth, setBirth] = useState(true)
  const [gone, setGone] = useState(false)
  const [keep, setKeep] = useState('24')
  const [stolen, setStolen] = useState(false)
  /** Pressing a part also picks its word. The scene then leaves alone what the press just did. */
  const pressed = useRef(0)
  const press = (f: () => void) => () => ((pressed.current = performance.now()), f())
  const calm = (f: () => void) => () => void (performance.now() - pressed.current > 200 && f())
  const reply = (yes: boolean) => setAns({ yes, at: new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit', hour12: false }) })
  const erase = (v: boolean) => (setGone(v), setStolen(false))
  useWhen(sel, { cookiebar: calm(() => (setAns(null), setView('shop'))), policy: () => setView('policy'), exportd: calm(() => (setView('account'), erase(false))), erasure: calm(() => (setView('account'), erase(false))), gdpr: calm(() => (setView('account'), erase(false))), anonymize: () => !gone && erase(true), minimize: calm(() => (setBirth(true), gone && erase(false))), pii: () => gone && erase(false) })
  const me: [string, string][] = [['Name', 'Mina Okoro'], ['Email', 'mina@postbox.net'], ['Address', '4 Quay Lane']]
  const data = gone ? {} : { ...Object.fromEntries(me), ...(birth ? { Birthday: '9 May 1991' } : {}), Orders: ['Nov 2026, £48'], AdsAllowed: !!ans?.yes }
  const leaked = gone ? 0 : 3 + +birth
  return (
    <div style={{ width: 'min(100%, 600px)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 270px), 1fr))', gap: 14, alignItems: 'start' }}>
      <Win url="wrenbikes.com">
        <Col style={{ height: 294 }} g={0}>
          <Row j="space-between" p="9px 14px" style={{ borderBottom: '1px solid var(--line)' }}>
            <button type="button" onClick={() => setView('shop')} style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}><Bike size={18} color="var(--ct)" /> Wren Bikes</button>
            <button type="button" onClick={() => setView('account')} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13.5, fontWeight: 600 }}><UserRound size={15} /> My account</button>
          </Row>
          <Col f={1} p={14} g={9} style={{ position: 'relative', overflow: 'hidden' }}>
            {view === 'shop' && <><Pic k={3} style={{ height: 96, flex: 'none' }} /><Row j="space-between"><Tx b>Pannier bag</Tx><Tx b>£48</Tx></Row><Tx s={13.5} style={{ color: 'var(--ink2)' }}>Holds a laptop and a loaf of bread.</Tx></>}
            {view === 'account' && <>
              <Tx b s={16}>{gone ? 'No account here' : 'Hello, Mina'}</Tx>
              <Tx s={13.5} style={{ color: 'var(--ink2)', minHeight: 38 }}>{gone ? 'We deleted what we held about you.' : <>Your rights under the <span data-w="gdpr" data-at="r" style={{ color: 'var(--ink)', fontWeight: 650 }}>GDPR</span>: get a copy of your data, or have it deleted.</>}</Tx>
              <Btn data-w="exportd" data-at="tr" disabled={gone} onClick={press(() => setView('file'))}><Download size={16} /> Download my data</Btn>
              {gone ? <Btn onClick={() => erase(false)}>Sign up again</Btn> : <Btn v="danger" data-w="erasure" data-at="br" onClick={press(() => erase(true))}><Trash2 size={16} /> Delete my account</Btn>}
            </>}
            {view === 'file' && <pre style={{ font: '400 13px/1.55 var(--mono)', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{'my-data.json\n' + JSON.stringify(data, null, 1).replace(/\[\s+(".*?")\s+\]/, '[$1]')}</pre>}
            {view === 'policy' && <Col data-w="policy" data-at="tr" g={6} style={{ fontSize: 13.5 }}>
              <Tx b s={16}>Privacy policy</Tx>
              <span>We store your name, email{birth ? ', address and birthday' : ' and address'}, so we can deliver your order.</span>
              <span>We keep it {keep === '0' ? 'forever, which is hard to defend' : `for ${KEEP[keep]}, then delete it`}.</span>
              <span>With your yes, AdTrail and Statly see what you look at.</span>
            </Col>}
            {!ans && view === 'shop' && <Col data-w="cookiebar" data-at="tr" g={8} p={12} style={{ position: 'absolute', left: 8, right: 8, bottom: 8, borderRadius: 11, background: 'var(--ink)', color: 'var(--bg)' }}>
              <Tx s={13.5}>May we use cookies for ads and statistics?</Tx>
              <Row g={8}>{[false, true].map((y) => <Btn key={+y} onClick={press(() => reply(y))} style={{ flex: 1, minHeight: 36, background: 'var(--bg)', color: 'var(--ink)' }}>{y ? 'Accept' : 'Reject'}</Btn>)}</Row>
            </Col>}
          </Col>
          <Row j="space-between" p="8px 14px" style={{ borderTop: '1px solid var(--line)' }}><button type="button" onClick={() => setView('policy')} style={link}>Privacy policy</button><button type="button" onClick={() => (setAns(null), setView('shop'))} style={link}>Cookies</button></Row>
        </Col>
      </Win>
      <Col g={9}>
        <Tx b s={15}>What the shop holds</Tx>
        <Col g={0}>
          <Col g={0} data-w={gone ? undefined : 'pii'} data-at="tr">
            {me.map(([k, v]) => <Row key={k} j="space-between" style={line}><Tx s={13.5} m>{k}</Tx><span style={{ color: gone ? 'var(--ink3)' : undefined }}>{gone ? 'deleted' : v}</span></Row>)}
          </Col>
          <Row j="space-between" style={line}><Tx s={13.5} m>Birthday</Tx>{gone || !birth ? <span style={{ color: 'var(--ink3)' }}>{gone ? 'deleted' : 'not asked'}</span> : <Row g={10}><button type="button" data-w="minimize" data-at="l" onClick={press(() => setBirth(false))} style={link}>Stop asking</button>9 May 1991</Row>}</Row>
          <Row j="space-between" style={line}><Tx s={13.5} m>Order</Tx><span data-w={gone ? 'anonymize' : undefined} data-at="l">{gone ? 'Someone, Nov 2026, £48' : 'Mina, Nov 2026, £48'}</span></Row>
          <Row j="space-between" style={line} data-w="necessary" data-at="l"><Tx s={13.5} m>Cart cookie</Tx><span>always on</span></Row>
          <Row j="space-between" style={line} data-w="consent" data-at="r"><Tx s={13.5} m>Your cookie answer</Tx><b style={{ color: ans ? (ans.yes ? 'var(--ok)' : 'var(--ink)') : 'var(--ink3)' }}>{ans ? `${ans.yes ? 'Yes' : 'No'}, at ${ans.at}` : 'none yet'}</b></Row>
          <Row j="space-between" style={line} data-w="trackerx" data-at="l"><Tx s={13.5} m>AdTrail, Statly</Tx><span style={{ color: ans?.yes ? 'var(--bad)' : 'var(--ink3)' }}>{ans?.yes ? 'watching you' : 'not loaded'}</span></Row>
          <Row j="space-between" style={{ ...line, minHeight: 38 }} data-w="retentionx" data-at="r"><Tx s={13.5} m>Kept for</Tx>
            <select aria-label="How long data is kept" value={keep} onChange={(e) => setKeep(e.target.value)} style={{ height: 30, padding: '0 6px', borderRadius: 7, border: 0, background: 'var(--s2)', fontSize: 13.5 }}>{['6', '24', '0'].map((k) => <option key={k} value={k}>{KEEP[k]}</option>)}</select>
          </Row>
        </Col>
        <Row data-w="breach" data-at="br" g={10} p="8px 10px" style={{ minHeight: 56, borderRadius: 11, background: stolen && leaked ? 'color-mix(in oklab, var(--bad) 14%, var(--s1))' : 'var(--s2)', transition: 'background 200ms' }}>
          <Btn onClick={() => setStolen(!stolen)} style={{ minHeight: 36, padding: '0 11px', fontSize: 13.5, background: 'var(--s1)' }}><ShieldAlert size={15} /> {stolen ? 'Undo' : 'Steal it'}</Btn>
          <Tx s={13.5} role="status">{stolen ? (leaked ? `A thief now has ${leaked} facts about Mina.` : 'Nothing in here points to Mina.') : 'What if this list gets out?'}</Tx>
        </Row>
      </Col>
    </div>
  )
}
