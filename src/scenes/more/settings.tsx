import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Eye, EyeOff, Lock, RefreshCw } from 'lucide-react'
import { Btn, Col, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'
import { copy } from '../../lib'

type Tab = 'General' | 'Alerts' | 'Developer' | 'Delete'
const FIRST = { name: 'Fern and Friends', week: 'Monday', theme: 'System' }
const KEYS = ['fern_live_8Qm2xT7wLr5vNb4f9c', 'fern_live_3Hd9kPz6sYw1cGt82ae']
const ALERTS = ['A plant needs water', 'Weekly summary', 'A friend joins', 'New sign-in']
const CSS = `.se{display:grid;grid-template-columns:136px minmax(0,1fr);height:334px}
.se-n{display:flex;flex-direction:column;gap:2px;padding:14px 10px;border-right:1px solid var(--line);background:color-mix(in oklab,var(--s2) 50%,var(--s1))}
.se-n button{height:36px;padding:0 11px;border-radius:8px;text-align:left;font-size:14.5px;font-weight:550;color:var(--ink2)}
.se-n button:hover{background:var(--s2)}
.se-n button[aria-current]{background:var(--s3);color:var(--ink);font-weight:650}
.se-p{padding:16px 20px;min-width:0}
.se-r{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 14px;min-height:62px;border-bottom:1px solid var(--line)}
.se-r .fieldbox,.se-r select.fieldbox{width:190px;border:0}
.se-a{display:grid;grid-template-columns:minmax(0,1fr) 58px 58px;align-items:center;height:42px;border-top:1px solid var(--line);font-size:14.5px}
.se-a>*:nth-child(n+2){justify-self:center}
.se-c{display:grid;place-items:center;width:22px;height:22px;border-radius:6px;box-shadow:inset 0 0 0 1.5px var(--ink3)}
.se-c[aria-checked=true]{background:var(--c);color:var(--ci);box-shadow:none}
.se-c[aria-disabled]{background:var(--s3);color:var(--ink2);cursor:not-allowed}
.se-b{position:relative;display:flex;align-items:center;height:56px;padding:0 20px;border-top:1px solid var(--line);overflow:hidden;font-size:14px;color:var(--ink3)}
.se-u{position:absolute;inset:0;display:flex;align-items:center;gap:8px;padding:0 12px 0 20px;background:var(--ink);color:var(--bg);transition:transform 300ms var(--out),opacity 200ms}
@container stage (max-width:520px){.se{grid-template-columns:minmax(0,1fr);grid-template-rows:auto 1fr;height:392px}.se-n{flex-direction:row;padding:8px;gap:0;border:0;border-bottom:1px solid var(--line)}.se-n button{flex:1 1 auto;padding:0 8px;text-align:center}.se-p{padding:10px 16px}.se-r .fieldbox,.se-r select.fieldbox{width:150px}.se-u{padding-left:14px}}`

export default function Settings({ sel }: SceneProps) {
  const [tab, setTab] = useState<Tab>('General')
  const [kept, setKept] = useState(FIRST)
  const [now, setNow] = useState(FIRST)
  const [grid, setGrid] = useState([true, true, true, false, false, true, true, true])
  const [saved, setSaved] = useState<number | null>(null)
  const [done, setDone] = useState(false)
  const [shown, setShown] = useState(false)
  const [copied, setCopied] = useState(false)
  const [key, setKey] = useState(0)
  const [typed, setTyped] = useState('')
  const [gone, setGone] = useState(false)
  const t = useRef<number[]>([])
  useEffect(() => () => t.current.forEach(clearTimeout), [])
  const later = (f: () => void, ms: number) => void t.current.push(window.setTimeout(f, ms))
  const off = (Object.keys(FIRST) as (keyof typeof FIRST)[]).filter((k) => now[k] !== kept[k])
  const change = () => (setTab('General'), !off.length && setNow({ ...kept, week: kept.week === 'Sunday' ? 'Monday' : 'Sunday' }))
  const general = () => setTab('General')
  const dev = () => setTab('Developer')
  useWhen(sel, { preference: general, followsys: general, resetdef: general, dirty: change, savebar: change, discard: change, autosave: () => (setTab('Alerts'), saved === null && setSaved(0)), notifgrid: () => setTab('Alerts'), apikey: dev, masked: () => (dev(), setShown(false)), copybtn: dev, rotate: dev, danger: () => setTab('Delete'), typeconfirm: () => (setTab('Delete'), setGone(false)) }, true)
  const dot = (k: keyof typeof FIRST) => off.includes(k) && <i data-w={k === off[0] ? 'dirty' : undefined} data-at="t" title="Changed, not saved" style={{ width: 9, height: 9, borderRadius: 9, background: 'var(--c)' }} />
  const flip = (i: number) => (setGrid(grid.map((v, n) => (n === i ? !v : v))), setSaved(Math.floor(i / 2)))
  const secret = shown ? KEYS[key] : '•'.repeat(16) + KEYS[key].slice(-4)
  return (
    <div className="bx" style={{ width: 'min(100%, 590px)', overflow: 'hidden' }}>
      <style>{CSS}</style>
      <div className="se">
        <nav className="se-n" data-w="sections" data-at="bl" aria-label="Settings sections">
          {(['General', 'Alerts', 'Developer', 'Delete'] as const).map((x) => <button key={x} type="button" aria-current={x === tab || undefined} onClick={() => setTab(x)}>{x}</button>)}
        </nav>
        <div className="se-p">
          {tab === 'General' && (
            <>
              <div className="se-r"><Row g={8}><Tx b s={15}>Workspace name</Tx>{dot('name')}</Row><div className="fieldbox"><input aria-label="Workspace name" maxLength={24} value={now.name} onChange={(e) => setNow({ ...now, name: e.target.value })} /></div></div>
              <div className="se-r" data-w="preference" data-at="l"><Row g={8}><Tx b s={15}>Week starts on</Tx>{dot('week')}</Row><select className="fieldbox" aria-label="Week starts on" value={now.week} onChange={(e) => setNow({ ...now, week: e.target.value })}>{['Monday', 'Saturday', 'Sunday'].map((d) => <option key={d}>{d}</option>)}</select></div>
              <div className="se-r" style={{ minHeight: 104, border: 0 }}>
                <Row g={8}><Tx b s={15}>Theme</Tx>{dot('theme')}</Row>
                <Row g={10}>
                  {['Light', 'Dark', 'System'].map((x) => (
                    <button key={x} type="button" aria-pressed={now.theme === x} data-w={x === 'System' ? 'followsys' : undefined} data-at="tr" onClick={() => setNow({ ...now, theme: x })} style={{ display: 'grid', justifyItems: 'center', gap: 5, fontSize: 14, fontWeight: now.theme === x ? 650 : 450 }}>
                      <span style={{ position: 'relative', display: 'block', width: 68, height: 46, borderRadius: 9, overflow: 'hidden', background: x === 'Dark' ? '#1b1d21' : x === 'Light' ? '#f4f5f7' : 'linear-gradient(115deg, #f4f5f7 50%, #1b1d21 50.5%)', boxShadow: now.theme === x ? '0 0 0 2.5px var(--c)' : '0 0 0 1px var(--line2)' }}><i style={{ position: 'absolute', left: 9, top: 11, width: 24, height: 5, borderRadius: 5, background: '#8f96a3' }} /><i style={{ position: 'absolute', left: 9, top: 21, width: 38, height: 5, borderRadius: 5, background: '#8f96a3', opacity: 0.55 }} /></span>
                      {x}
                    </button>
                  ))}
                </Row>
              </div>
              <button type="button" data-w="resetdef" data-at="r" onClick={() => setNow(FIRST)} style={{ minHeight: 32, fontSize: 14.5, fontWeight: 600, color: 'var(--ct)', textDecoration: 'underline', textUnderlineOffset: 3 }}>Reset to defaults</button>
            </>
          )}
          {tab === 'Alerts' && (
            <div data-w="notifgrid" data-at="tl">
              <div className="se-a" style={{ border: 0, fontWeight: 650, height: 36 }}><span>Tell me when</span><span>Email</span><span>Phone</span></div>
              {ALERTS.map((a, r) => (
                <div key={a} className="se-a">
                  <Row g={9}><span>{a}</span>{saved === r && <span key={grid.join()} data-w="autosave" data-at="t" className="fadein" style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 13, fontWeight: 650, color: 'var(--ok)' }}><Check size={14} strokeWidth={3} />Saved</span>}</Row>
                  {[0, 1].map((c) => <button key={c} type="button" role="checkbox" className="se-c" aria-label={`${a} by ${c ? 'phone' : 'email'}`} aria-checked={r < 3 ? grid[r * 2 + c] : undefined} aria-disabled={r === 3 || undefined} onClick={() => r < 3 && flip(r * 2 + c)}>{r === 3 ? <Lock size={12} /> : grid[r * 2 + c] && <Check size={14} strokeWidth={3} />}</button>)}
                </div>
              ))}
              <Tx m s={13.5} style={{ display: 'block', paddingTop: 10, borderTop: '1px solid var(--line)' }}>Sign-in alerts stay on to keep your account safe.</Tx>
            </div>
          )}
          {tab === 'Developer' && (
            <Col g={10} a="stretch">
              <Tx b s={15}>Your API key</Tx>
              <Tx s={14} style={{ color: 'var(--ink2)', marginTop: -6 }}>Other apps use it to act as you. Treat it like a password.</Tx>
              <div className="fieldbox" data-w="apikey" data-at="tl" style={{ minHeight: 46, padding: '0 6px 0 12px' }}>
                <span style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}><span data-w="masked" data-at="b" style={{ fontFamily: 'var(--mono)', fontSize: 14, whiteSpace: 'nowrap' }}>{secret}</span></span>
                <Btn v="icon" aria-label={shown ? 'Hide the key' : 'Show the key'} onClick={() => setShown(!shown)} style={{ width: 34, height: 34 }}>{shown ? <EyeOff size={16} /> : <Eye size={16} />}</Btn>
                <Btn data-w="copybtn" data-at="tr" onClick={() => (void copy(KEYS[key]), setCopied(true), later(() => setCopied(false), 2000))} style={{ minHeight: 34, width: 92, padding: 0, fontSize: 14, color: copied ? 'var(--ok)' : undefined }}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? 'Copied' : 'Copy'}</Btn>
              </div>
              <Row g={12} wrap style={{ marginTop: 8 }}>
                <Btn data-w="rotate" data-at="r" onClick={() => (setKey(1 - key), setDone(true))}><RefreshCw size={16} /> Make a new key</Btn>
                <Tx s={14} role="status" style={{ flex: '1 1 160px', color: done ? 'var(--ok)' : 'var(--ink3)', fontWeight: done ? 600 : 400 }}>{done ? `New key ends in ${KEYS[key].slice(-4)}. The old one works for 24 more hours.` : 'Do this if the key ever leaks.'}</Tx>
              </Row>
            </Col>
          )}
          {tab === 'Delete' && (
            <Col g={11} p={16} data-w="danger" data-at="tr" style={{ height: 218, borderRadius: 12, boxShadow: 'inset 0 0 0 1.5px var(--bad)' }}>
              <Tx b s={16} style={{ color: 'var(--bad)' }}>{gone ? 'It would be gone now' : 'Delete this workspace'}</Tx>
              <Tx s={14.5} style={{ color: 'var(--ink2)' }}>{gone ? 'No plants were harmed. This one is only for practice.' : 'All 42 plants and 3 years of notes go with it. Nobody can bring them back.'}</Tx>
              {gone ? <Btn onClick={() => (setGone(false), setTyped(''))} style={{ alignSelf: 'flex-start' }}>Bring it back</Btn> : (
                <Col g={7} data-w="typeconfirm" data-at="bl">
                  <Tx s={14}>Type <b>{kept.name}</b> to go on</Tx>
                  <Row g={8}><div className="fieldbox" style={{ flex: 1, minWidth: 0 }}><input aria-label="Workspace name to confirm" value={typed} onChange={(e) => setTyped(e.target.value)} /></div><Btn v="danger" disabled={typed !== kept.name} onClick={() => setGone(true)}>Delete</Btn></Row>
                </Col>
              )}
            </Col>
          )}
        </div>
      </div>
      <div className="se-b">
        <Row g={6}><Check size={16} /> Everything is saved</Row>
        <div className="se-u" data-w="savebar" data-at="tl" aria-hidden={!off.length} style={{ transform: off.length ? 'none' : 'translateY(100%)', opacity: off.length ? 1 : 0 }}>
          <b role="status" style={{ flex: 1, fontWeight: 600 }}>{off.length || 1} unsaved {off.length > 1 ? 'changes' : 'change'}</b>
          <Btn v="ghost" data-w="discard" data-at="t" disabled={!off.length} onClick={() => setNow(kept)} style={{ minHeight: 36, padding: '0 12px', color: 'var(--bg)', background: 'none' }}>Discard</Btn>
          <Btn v="main" disabled={!off.length} onClick={() => setKept(now)} style={{ minHeight: 36 }}>Save</Btn>
        </div>
      </div>
    </div>
  )
}
