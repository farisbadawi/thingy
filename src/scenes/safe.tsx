import { useState, type CSSProperties, type ReactNode } from 'react'
import { Building2, Check, Clock, Fingerprint, KeyRound, Lock, LogOut, Mail, ShieldCheck, ShieldOff, UserPlus, X } from 'lucide-react'
import { Av, Btn, Bx, Col, L, Pick, Row, Src, Tick, Tx, Win, useWhen, type SceneProps } from '../ui/kit'

const wide = (n: number): CSSProperties => ({ width: `min(100%, ${n}px)` })
const mono: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 14 }

function Login({ sel }: SceneProps) {
  const [step, setStep] = useState<'form' | 'code' | 'mail' | 'in'>('form')
  const [pw, setPw] = useState('sunflower')
  const [code, setCode] = useState('')
  useWhen(sel, { twofactor: () => setStep('code'), session: () => setStep('in'), jwt: () => setStep('in'), expiry: () => setStep('in'), ...Object.fromEntries(['oauth', 'magiclink', 'passkey', 'sso', 'captcha', 'resetflow', 'password'].map((k) => [k, () => setStep('form')])) })
  // A picture of hashing for the scene, not a real password hash.
  const hash = () => {
    let h = 7
    return '$2b$12$' + Array.from({ length: 22 }, (_, i) => ((h = (h * 31 + (pw.charCodeAt(i % Math.max(1, pw.length)) || 1) + i) % 9973), 'abcdefghijkmnpqrstuvwxyzABCDEFGH23456789./'[h % 42])).join('')
  }
  const way = (w: string, I: typeof Mail, t: string, go: () => void) => (
    <Btn data-w={w} data-at="tr" onClick={go} style={{ justifyContent: 'flex-start', fontSize: 14, padding: '0 12px' }}>
      <I size={16} /> {t}
    </Btn>
  )
  return (
    <Row wrap g={22} a="stretch" j="center" style={wide(610)}>
      <Bx data-w="authn" data-at="tl" f="1 1 280px" p={22} g={12} style={{ maxWidth: 330, minHeight: 392 }}>
        {step === 'form' && (
          <>
            <b style={{ font: '700 25px/1.1 var(--display)', letterSpacing: '-.03em' }}>Sign in</b>
            <div className="fieldbox">mina@mail.com</div>
            <div className="fieldbox">
              <input type="password" aria-label="Password" value={pw} onChange={(e) => setPw(e.target.value)} />
            </div>
            <button type="button" data-w="resetflow" data-at="r" onClick={() => setStep('mail')} style={{ alignSelf: 'flex-start', fontSize: 14, color: 'var(--ct)', fontWeight: 600 }}>
              Forgot password?
            </button>
            <Btn v="main" onClick={() => setStep('code')}>
              Sign in
            </Btn>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {way('oauth', KeyRound, 'Google', () => setStep('in'))}
              {way('passkey', Fingerprint, 'Passkey', () => setStep('in'))}
              {way('magiclink', Mail, 'Email link', () => setStep('mail'))}
              {way('sso', Building2, 'Work', () => setStep('in'))}
            </div>
            <Row data-w="captcha" data-at="br" className="fieldbox" g={9} style={{ marginTop: 'auto', fontSize: 14 }}>
              <i style={{ width: 19, height: 19, border: '2px solid var(--ink3)', borderRadius: 5 }} /> I am not a robot
            </Row>
          </>
        )}
        {step === 'code' && (
          <Col data-w="twofactor" data-at="tr" g={14} className="fadein" style={{ margin: 'auto 0', textAlign: 'center' }}>
            <b style={{ fontSize: 20 }}>Check your phone</b>
            <Tx m>Type the 6 digits. Any 6 will do here.</Tx>
            <input className="fieldbox" inputMode="numeric" aria-label="Code" maxLength={6} value={code} onChange={(e) => (setCode(e.target.value), e.target.value.length === 6 && (setStep('in'), setCode('')))} style={{ ...mono, fontSize: 27, letterSpacing: '.3em', textAlign: 'center', border: 0, width: '100%' }} />
            <Btn onClick={() => setStep('in')}>Skip to the end</Btn>
          </Col>
        )}
        {step === 'mail' && (
          <Col g={12} className="fadein" style={{ margin: 'auto 0', textAlign: 'center' }} a="center">
            <Mail size={40} color="var(--ct)" />
            <b style={{ fontSize: 20 }}>Look in your inbox</b>
            <Tx m>If that account exists, a link is on its way. It works once, for 15 minutes.</Tx>
            <Btn v="main" onClick={() => setStep('in')}>
              Open the link
            </Btn>
          </Col>
        )}
        {step === 'in' && (
          <Col g={12} className="fadein" style={{ margin: 'auto 0', textAlign: 'center' }} a="center">
            <Av t="M" s={62} />
            <b style={{ fontSize: 20 }}>Hello, Mina</b>
            <Btn onClick={() => setStep('form')}>
              <LogOut size={16} /> Sign out
            </Btn>
          </Col>
        )}
      </Bx>
      <Col f="1 1 230px" g={14} j="center">
        <Col g={5}>
          <Tx b>What the server keeps</Tx>
          <div data-w="password" data-at="r" className="fieldbox" style={{ ...mono, fontSize: 12.5, overflowWrap: 'anywhere', padding: '9px 12px', lineHeight: 1.45 }}>
            {hash()}
          </div>
          <Tx m s={13}>Never the password. Change one letter and all of it changes.</Tx>
        </Col>
        <Col g={5} style={{ opacity: step === 'in' ? 1 : 0.35, transition: 'opacity 300ms' }}>
          <Tx b>What you carry</Tx>
          <Row data-w="session" data-at="r" className="fieldbox" style={{ ...mono, fontSize: 13 }}>
            session: 8f2a91
          </Row>
          <Row data-w="jwt" data-at="r" className="fieldbox" style={{ ...mono, fontSize: 13, overflow: 'hidden' }}>
            eyJhbGci.eyJ1aWQi.sig
          </Row>
          <Row data-w="expiry" data-at="r" g={6} style={{ alignSelf: 'flex-start', color: 'var(--ink3)', fontSize: 13.5 }}>
            <Clock size={14} /> ends in 15 min
          </Row>
        </Col>
      </Col>
    </Row>
  )
}

const ROLES = { owner: 'Owner', editor: 'Editor', viewer: 'Viewer' }
const CAN: [string, Record<keyof typeof ROLES, boolean>][] = [
  ['Read files', { owner: true, editor: true, viewer: true }],
  ['Edit files', { owner: true, editor: true, viewer: false }],
  ['Delete files', { owner: true, editor: false, viewer: false }],
  ['Invite people', { owner: true, editor: false, viewer: false }],
]
function Permissions({ sel }: SceneProps) {
  const [r, setR] = useState<keyof typeof ROLES>('viewer')
  const [log, setLog] = useState(['Mina made Tom a viewer'])
  const [msg, setMsg] = useState<string | null>('Delete files')
  const [rls, setRls] = useState(true)
  useWhen(sel, { denied: () => (setR('viewer'), setMsg('Delete files')), admin: () => (setR('owner'), setMsg(null)), rls: () => setRls(true), least: () => setR('viewer'), authz: () => setMsg(null) })
  const act = (t: string, ok: boolean) => (setMsg(ok ? null : t), setLog((l) => [...l.slice(-1), `Tom ${ok ? 'used' : 'was refused'}: ${t.toLowerCase()}`]))
  return (
    <Col g={16} style={wide(600)}>
      <Row wrap g={12} j="space-between">
        <Row g={9}>
          <Av t="T" s={38} />
          <Tx b>Tom is</Tx>
          <Pick v={r} set={(v) => (setR(v), setMsg(null), setLog((l) => [...l.slice(-1), `Mina made Tom ${v === 'viewer' ? 'a' : 'an'} ${v}`]))} of={ROLES} data-w="role" data-at="t" />
        </Row>
        <Btn data-w="invite" data-at="t">
          <UserPlus size={16} /> Invite
        </Btn>
      </Row>
      <Row wrap g={16} a="stretch">
        <Bx data-w="rbac" data-at="tl" f="1 1 270px" g={0} style={{ overflow: 'hidden' }}>
          {CAN.map(([t, who], i) => {
            const ok = who[r]
            return (
              <Row key={t} data-w={i === 1 ? 'permission' : i === 3 ? 'least' : undefined} data-at="r" j="space-between" p="7px 14px" style={{ borderBottom: i < 3 ? '1px solid var(--line)' : undefined }}>
                <Row g={9}>
                  {ok ? <Check size={18} color="var(--ok)" /> : <X size={18} color="var(--ink3)" />} {t}
                </Row>
                <Btn onClick={() => act(t, ok)} style={{ minHeight: 32, padding: '0 12px', marginRight: 14 }}>
                  Try
                </Btn>
              </Row>
            )
          })}
        </Bx>
        <Bx f="1 1 230px" p={16} j="center" a="center" g={8} style={{ textAlign: 'center', minHeight: 170 }}>
          {msg ? (
            <Col key={msg + r} data-w="denied" data-at="tr" className="fadein" a="center" g={4}>
              <b style={{ font: '700 42px/1 var(--display)', color: 'var(--bad)' }}>403</b>
              <Tx s={15}>We know you, Tom. You may not do this.</Tx>
            </Col>
          ) : (
            <Col data-w={r === 'owner' ? 'admin' : 'authz'} data-at="tr" a="center" g={6} className="fadein">
              <ShieldCheck size={38} color="var(--ok)" />
              <Tx s={15}>{r === 'owner' ? 'Owners can do everything here.' : 'The server checks every single click.'}</Tx>
            </Col>
          )}
          {(msg || r === 'owner') && (
            <Tx m s={13} data-w="authz" data-at="b">
              checked on the server
            </Tx>
          )}
        </Bx>
      </Row>
      <Row wrap g={16} a="stretch">
        <Col f="1 1 270px" g={6}>
          <Row j="space-between">
            <Tx b data-w="tenant" data-at="r">Acme Garden</Tx>
            <Tick on={rls} set={setRls} data-w="rls" data-at="l">
              Hide other companies
            </Tick>
          </Row>
          {[['Acme plan', 0], ['Bloom prices', 1], ['Acme budget', 0]].map(([t, x]) => (
            <Row key={t} data-w={t === 'Acme plan' ? 'ownership' : undefined} data-at="r" g={8} style={{ opacity: x && rls ? 0.13 : 1, color: x && !rls ? 'var(--bad)' : undefined, transition: 'opacity 260ms', fontSize: 14.5 }}>
              <Lock size={14} /> {t} {x && !rls ? <b>belongs to someone else</b> : null}
            </Row>
          ))}
        </Col>
        <Col data-w="audit" data-at="tr" f="1 1 230px" g={5} style={{ ...mono, fontSize: 13, color: 'var(--ink2)' }}>
          {log.map((l, i) => (
            <span key={i + l} className="fadein">
              10:4{i} {l}
            </span>
          ))}
        </Col>
      </Row>
    </Col>
  )
}

type Atk = 'xss' | 'sqli' | 'csrf' | 'brute' | 'leak' | 'phishing' | 'ddos'
const ATK: Record<Atk, { name: string; w: string; fix: string; bad: string; good: string; code: [string, string] }> = {
  xss: { name: 'XSS', w: 'sanitize', fix: 'Sanitize the text', bad: 'The comment ran as code. It could now read the page.', good: 'The comment is shown as plain text. Nothing runs.', code: ['page.innerHTML = comment', 'page.textContent = comment'] },
  sqli: { name: 'SQL injection', w: 'prepared', fix: 'Parameterized query', bad: 'The database obeyed. It returned every user.', good: 'The database looked for a very strange name. No results.', code: [`"SELECT * WHERE name = '" + text + "'"`, 'query("SELECT * WHERE name = ?", text)'] },
  csrf: { name: 'CSRF', w: 'csrftoken', fix: 'CSRF token', bad: 'Another site sent the form for you. Your email was changed.', good: 'No matching token, so the server refused.', code: ['POST /email  new=bad@x.test', 'POST /email  token missing: refused'] },
  brute: { name: 'Brute force', w: 'vulnerability', fix: 'Limit the tries', bad: '40,000 guesses a minute. It got in.', good: 'Locked after 5 tries. This would now take centuries.', code: ['try, try, try, try ...', 'try 5 times, then wait'] },
  leak: { name: 'Leaked key', w: 'encryption', fix: 'Keep keys out of the code', bad: 'The key was on GitHub. A robot found it in minutes.', good: 'The key lives in a setting. The code only knows its name.', code: ['const key = "sk_live_9f3k"', 'const key = process.env.PAY_KEY'] },
  phishing: { name: 'Phishing', w: 'vulnerability', fix: 'Use passkeys', bad: 'The page was fern-shop.test. The password is gone.', good: 'A passkey only works on the real site. Nothing to steal.', code: ['fern-shop.test/login', 'fern.shop/login'] },
  ddos: { name: 'DDoS', w: 'vulnerability', fix: 'Filter the flood', bad: 'Two million fake visits. Real people cannot get in.', good: 'The fake visits are dropped before they reach the site.', code: ['2,000,000 visits a second', '1,998,000 dropped at the door'] },
}
const TYPED: Partial<Record<Atk, string>> = { xss: 'Nice! <script>...</script>', sqli: "' OR '1'='1" }
function Attacks({ sel }: SceneProps) {
  const [a, setA] = useState<Atk>('sqli')
  const [safe, setSafe] = useState(false)
  useWhen(sel, { ...Object.fromEntries((Object.keys(ATK) as Atk[]).map((k) => [k, () => (setA(k), setSafe(false))])), sanitize: () => (setA('xss'), setSafe(true)), prepared: () => (setA('sqli'), setSafe(true)), csrftoken: () => (setA('csrf'), setSafe(true)), encryption: () => setA('leak') })
  const x = ATK[a]
  const I = safe ? ShieldCheck : ShieldOff
  const rows: ReactNode = a === 'sqli' ? (safe ? <Tx m>0 people found</Tx> : ['Mina', 'Noor', 'Tom', 'Rin'].map((n) => <Row key={n} g={8}><Av t={n[0]} s={24} /> {n}, {n.toLowerCase()}@mail.com</Row>)) : a === 'xss' ? <Row a="flex-start"><Av t="?" s={30} /><span>{safe ? TYPED.xss : <b style={{ color: 'var(--bad)' }}>Nice! (code is running)</b>}</span></Row> : a === 'ddos' ? <Row g={3} wrap>{Array.from({ length: 48 }, (_, i) => <i key={i} style={{ width: 11, height: 11, borderRadius: 3, background: i % 24 === 7 ? 'var(--ok)' : 'var(--bad)', opacity: safe && i % 24 !== 7 ? 0.12 : 1, transition: 'opacity 300ms', transitionDelay: i * 8 + 'ms' }} />)}</Row> : <Col g={9}><L w="70%" /><L /><L w="44%" /></Col>
  return (
    <Col g={16} style={wide(590)}>
      <Pick v={a} set={(v) => (setA(v), setSafe(false))} of={Object.fromEntries(Object.entries(ATK).map(([k, v]) => [k, v.name])) as Record<Atk, string>} style={{ justifyContent: 'center', alignSelf: 'center' }} />
      <Row wrap g={16} a="stretch">
        <Win data-w={a} data-at="tl" url={<span data-w="cors" data-at="b">fern.shop</span>} style={{ flex: '1 1 260px' }}>
          <Col p={16} g={12} style={{ height: 186 }}>
            <div className="fieldbox" style={{ ...mono, fontSize: 13, flex: 'none' }}>{TYPED[a] ?? 'mina@mail.com'}</div>
            <div key={a + safe} className="fadein" style={{ display: 'grid', gap: 6, fontSize: 14 }}>{rows}</div>
          </Col>
        </Win>
        <Col f="1 1 230px" g={12} j="center" style={{ textAlign: 'center' }} a="center">
          <I size={46} color={safe ? 'var(--ok)' : 'var(--bad)'} strokeWidth={1.7} />
          <Tx s={16} role="status">
            {safe ? x.good : x.bad}
          </Tx>
          <Tick on={safe} set={setSafe} data-w={x.w === 'vulnerability' ? undefined : x.w} data-at="t">
            {x.fix}
          </Tick>
        </Col>
      </Row>
      <Src data-w="vulnerability" data-at="r" t={(safe ? '// safe\n' : '// the weak spot\n') + x.code[+safe]} style={{ fontSize: 13 }} />
    </Col>
  )
}
export default { login: Login, permissions: Permissions, attacks: Attacks }
