import { useEffect, useState } from 'react'
import { KeyRound, Lock, LockOpen, RefreshCw } from 'lucide-react'
import { Btn, Bx, Col, Pick, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'
import { sha256 } from '../sha256'

type Mode = 'lock' | 'pair' | 'hash' | 'sign' | 'way'
const S = crypto.subtle
const raw = (t: string) => new TextEncoder().encode(t)
const b64 = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b)))
const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('')
const rand = (n: number) => crypto.getRandomValues(new Uint8Array(n))
const code = { fontFamily: 'var(--mono)', fontSize: 13, lineHeight: 1.5, overflowWrap: 'anywhere', fontVariantLigatures: 'none' } as const
const panel = { borderRadius: 11, background: 'var(--s2)', padding: '11px 13px' } as const
const Out = ({ h = 88, bad, children, ...r }: { h?: number; bad?: boolean; children: React.ReactNode; 'data-w'?: string; 'data-at'?: string }) => <div {...r} style={{ ...panel, ...code, height: h, overflow: 'hidden', color: bad ? 'var(--bad)' : 'var(--ink)' }}>{children}</div>
const pairs = { rsa: null as Promise<CryptoKeyPair> | null, sign: null as Promise<CryptoKeyPair> | null }
const rsa = () => (pairs.rsa ??= S.generateKey({ name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['encrypt', 'decrypt']))
const signer = () => (pairs.sign ??= S.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']) as Promise<CryptoKeyPair>)

export default function Secrets({ sel }: SceneProps) {
  const [mode, setMode] = useState<Mode>('lock')
  const [msg, setMsg] = useState('Meet me at the pond at 8')
  const [key, setKey] = useState(() => ({ n: 1, bytes: rand(32) }))
  const [locked, setLocked] = useState(false)
  const [text, setText] = useState('')
  const [pub, setPub] = useState('')
  const [sealed, setSealed] = useState<ArrayBuffer | null>(null)
  const [opened, setOpened] = useState<{ ok: boolean; t: string } | null>(null)
  const [salts, setSalts] = useState<string[] | null>(null)
  const [mark, setMark] = useState<{ sig: ArrayBuffer; of: string; ok: boolean } | null>(null)
  const [safe, setSafe] = useState({ wire: false, disk: false, ends: false })
  useEffect(() => {
    let on = true
    const iv = rand(12)
    S.importKey('raw', key.bytes, 'AES-GCM', false, ['encrypt']).then((k) => S.encrypt({ name: 'AES-GCM', iv }, k, raw(msg))).then((c) => on && setText(b64(c)))
    return () => void (on = false)
  }, [msg, key])
  useEffect(() => {
    if (mode !== 'pair') return
    let on = true
    rsa().then(async (p) => {
      const [k, c] = await Promise.all([S.exportKey('spki', p.publicKey), S.encrypt('RSA-OAEP', p.publicKey, raw(msg))])
      if (on) (setPub(b64(k).slice(44)), setSealed(c), setOpened(null))
    })
    return () => void (on = false)
  }, [mode, msg])
  useEffect(() => {
    if (!mark) return
    let on = true
    signer().then((p) => S.verify({ name: 'ECDSA', hash: 'SHA-256' }, p.publicKey, mark.sig, raw(msg))).then((ok) => on && setMark((m) => m && { ...m, ok }))
    return () => void (on = false)
  }, [msg, mark?.sig]) // eslint-disable-line react-hooks/exhaustive-deps
  const open = async (half: 'publicKey' | 'privateKey') => {
    const p = await rsa()
    S.decrypt('RSA-OAEP', p[half], sealed!).then((t) => setOpened({ ok: true, t: new TextDecoder().decode(t) }), () => setOpened({ ok: false, t: 'The public key cannot open it.' }))
  }
  const sign = async () => {
    const sig = await S.sign({ name: 'ECDSA', hash: 'SHA-256' }, (await signer()).privateKey, raw(msg))
    setMark({ sig, of: msg, ok: true })
  }
  const go = (m: Mode, then?: () => void) => () => (setMode(m), then?.())
  useWhen(sel, { encryptx: go('lock'), ciphert: go('lock', () => setLocked(true)), seckey: go('lock'), rotation: go('lock'), managerx: go('lock'), publick: go('pair'), privatek: go('pair'), hashx: go('hash'), salt: go('hash'), signature: go('sign', () => !mark && void sign()), intransit: go('way'), atrest: go('way'), e2ee: go('way') })
  const spy = [['wire', 'intransit', 'Lock the trip', 'Someone on the same wifi sees'], ['disk', 'atrest', 'Lock the disk', 'Someone who steals the disk sees'], ['ends', 'e2ee', 'Lock end to end', 'The company in the middle sees']] as const
  return (
    <Col g={13} style={{ width: 'min(100%, 600px)' }}>
      <Pick v={mode} set={setMode} of={{ lock: 'One key', pair: 'Two keys', hash: 'Hash', sign: 'Sign', way: 'Who can read it' }} style={{ alignSelf: 'flex-start' }} />
      <label className="fieldbox" data-w="plaint" data-at="tr" style={{ minHeight: 46 }}>
        <Tx s={14} m>Message</Tx>
        <input value={msg} maxLength={60} onChange={(e) => setMsg(e.target.value)} />
      </label>
      <Bx p={16} g={12} style={{ height: 'max(306px, calc(420px - 20cqw))' }}>
        {mode === 'lock' && <>
          <Row wrap g={10} data-w="managerx" data-at="tl" style={panel}>
            <KeyRound size={18} color="var(--ct)" aria-hidden />
            <Col g={0} f="1 1 170px"><Tx s={13} m>Kept in the secrets manager</Tx><Tx s={13} mono data-w="seckey" data-at="r" style={{ alignSelf: 'flex-start' }}>key {key.n}: {hex(key.bytes).slice(0, 12)}…</Tx></Col>
            <Btn data-w="rotation" data-at="t" onClick={() => setKey({ n: key.n + 1, bytes: rand(32) })} style={{ minHeight: 34, background: 'var(--s1)' }}><RefreshCw size={14} /> New key</Btn>
          </Row>
          <Out h={110} data-w={locked ? 'ciphert' : undefined} data-at="tr">{locked ? text : msg}</Out>
          <Row g={12}>
            <Btn v="main" data-w="encryptx" data-at="b" onClick={() => setLocked(!locked)} style={{ width: 120 }}>{locked ? <LockOpen size={16} /> : <Lock size={16} />} {locked ? 'Unlock' : 'Lock'}</Btn>
            <Tx s={14} style={{ color: 'var(--ink2)' }}>{locked ? 'Noise to anyone without the key.' : 'Anyone can read it now.'}</Tx>
          </Row>
        </>}
        {mode === 'pair' && <>
          <Row g={10} a="stretch">
            <Col data-w="publick" data-at="tl" f="1 1 0" g={3} style={panel}><Row g={6}><KeyRound size={15} color="var(--ok)" /><Tx b s={14}>Ben’s public key</Tx></Row><Tx s={13} style={code}>{pub.slice(0, 10)}…</Tx><Tx s={13} m>Anyone may have it</Tx></Col>
            <Col data-w="privatek" data-at="tr" f="1 1 0" g={3} style={panel}><Row g={6}><KeyRound size={15} color="var(--bad)" /><Tx b s={14}>Ben’s private key</Tx></Row><Tx s={13} style={code}>••••••••••</Tx><Tx s={13} m>Only Ben has it</Tx></Col>
          </Row>
          <Out h={86} bad={opened?.ok === false}>{opened ? opened.t : sealed ? b64(sealed).slice(0, 100) + '…' : ''}</Out>
          <Row g={8} wrap><Btn v="main" onClick={() => open('privateKey')}>Open with private</Btn><Btn onClick={() => open('publicKey')}>Open with public</Btn></Row>
        </>}
        {mode === 'hash' && <>
          <Out h={66} data-w="hashx" data-at="tr">{sha256(msg)}</Out>
          <Tx s={13.5} style={{ color: 'var(--ink2)' }}>Change one letter above and all of it changes. There is no way back.</Tx>
          <Col g={5} style={{ borderTop: '1px solid var(--line)', paddingTop: 10 }}>
            <Tick on={!!salts} set={(v) => setSalts(v ? [hex(rand(3)), hex(rand(3))] : null)}>Add a salt to these two passwords</Tick>
            {['Ana', 'Ben'].map((n, i) => (
              <Row key={n} g={8} style={{ ...code, height: 28 }}><b style={{ width: 30, fontFamily: 'var(--sans)' }}>{n}</b><span>soup123</span><span data-w={i ? undefined : 'salt'} data-at="t" style={{ minWidth: 48, color: 'var(--ct)', fontWeight: 600 }}>{salts ? salts[i] : 'no salt'}</span><span style={{ marginLeft: 'auto', color: salts ? 'var(--ink)' : 'var(--bad)' }}>{sha256((salts?.[i] ?? '') + 'soup123').slice(0, 10)}…</span></Row>
            ))}
            <Tx s={13} m>{salts ? 'Same password, different hashes.' : 'Same password, same hash. A thief sees that at once.'}</Tx>
          </Col>
        </>}
        {mode === 'sign' && <>
          <Row g={12}><Btn v="main" onClick={sign}>Sign it</Btn><Tx s={14} style={{ color: 'var(--ink2)' }}>Then change a letter in the message.</Tx></Row>
          <Out h={86} data-w={mark ? 'signature' : undefined} data-at="tr">{mark ? b64(mark.sig) : 'No signature yet'}</Out>
          <Tx b s={16} role="status" style={{ minHeight: 22, color: mark ? (mark.ok ? 'var(--ok)' : 'var(--bad)') : 'var(--ink3)' }}>{mark ? (mark.ok ? 'Real: signed by you and not changed' : 'Fake: the words changed after signing') : 'Nobody can tell who wrote this'}</Tx>
          <Tx s={13.5} style={{ color: 'var(--ink2)' }}>Signing does not hide the message. It only proves who wrote it.</Tx>
        </>}
        {mode === 'way' && spy.map(([k, w, t, who]) => {
          const hid = safe[k] || safe.ends
          return (
            <Col key={k} g={4}>
              <Tick on={safe[k]} set={(v) => setSafe({ ...safe, [k]: v })} data-w={w} data-at="r">{t}</Tick>
              <Row g={8} style={{ ...panel, padding: '7px 12px', height: 44, overflow: 'hidden' }}><Tx s={13} m style={{ flex: '1 1 0' }}>{who}</Tx><Tx s={13} mono style={{ flex: '1 1 0', maxHeight: 34, overflow: 'hidden', overflowWrap: 'anywhere', color: hid ? 'var(--ok)' : 'var(--bad)' }}>{hid ? text.slice(0, 16) + '…' : msg}</Tx></Row>
            </Col>
          )
        })}
      </Bx>
    </Col>
  )
}
