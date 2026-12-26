import { useEffect, useRef, useState } from 'react'
import { Inbox, OctagonAlert, Send, Undo2 } from 'lucide-react'
import { Btn, Bx, Col, Ic, Pick, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

type Where = 'inbox' | 'spam' | 'back'
type Mail = { subject: string; pre: string }
const KINDS = {
  receipt: { why: 'Sent because Mina just paid', subject: 'Your receipt', pre: 'Soup arrives Thursday by noon', lines: ['2 x Tomato soup', 'Total £9.00'] },
  news: { why: 'Sent to everyone on the list', subject: 'Three new soups', pre: 'Leek is back for the winter', lines: ['Leek, miso and pumpkin', 'From £4.50 a bowl'] },
}
const CHECKS = [['spf', 'SPF', 'our server is on the list'], ['dkim', 'DKIM', 'the message is signed'], ['dmarc', 'DMARC', 'a rule for mail that fails']] as const
const mono = { fontFamily: 'var(--mono)', fontSize: 13, letterSpacing: '-.02em' } as const

export default function Email({ sel }: SceneProps) {
  const [kind, setKind] = useState<keyof typeof KINDS>('receipt')
  const [look, setLook] = useState<'design' | 'text'>('design')
  const [pre, setPre] = useState(KINDS.receipt.pre)
  const [on, setOn] = useState({ spf: false, dkim: false, dmarc: false })
  const [to, setTo] = useState('mina')
  const [step, setStep] = useState(0)
  const [rep, setRep] = useState(60)
  const [got, setGot] = useState<Record<Where, Mail[]>>({ inbox: [], spam: [], back: [] })
  const [said, setSaid] = useState('Send it and see where it lands.')
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const k = KINDS[kind]
  const change = (n: keyof typeof KINDS) => (setKind(n), setPre(KINDS[n].pre))
  const send = () => {
    timers.current.forEach(clearTimeout)
    const good = +on.spf + +on.dkim + +on.dmarc
    const where: Where = to === 'typo' ? 'back' : (on.spf || on.dkim) && good + (rep >= 50 ? 1 : 0) >= 3 ? 'inbox' : 'spam'
    const why = where === 'back' ? 'Nobody has that address, so it came back.' : where === 'inbox' ? `${good} of 3 checks passed. Mina sees it.` : !on.spf && !on.dkim ? 'Nothing proves it is from you. Straight to spam.' : good < 2 ? 'Only 1 of 3 checks passed. Straight to spam.' : 'Your reputation is too low. Straight to spam.'
    setStep(1)
    setSaid('Talking to the other mail server')
    timers.current = [2, 3].map((n) => window.setTimeout(() => setStep(n), (n - 1) * 260))
    timers.current.push(window.setTimeout(() => {
      setGot((g) => ({ ...g, [where]: [{ subject: k.subject, pre }, ...g[where]] }))
      setRep((r) => Math.max(0, Math.min(100, r + { inbox: 5, spam: -4, back: -10 }[where])))
      setSaid(why)
    }, 780))
  }
  useWhen(sel, { transactional: () => kind !== 'receipt' && change('receipt'), unsub: () => (kind !== 'news' && change('news'), setLook('design')), plaintextv: () => setLook('text'), templatee: () => setLook('design'), mergetag: () => setLook('design') })
  const talk = [['MAIL FROM orders@fernandfriends.com', '250 OK'], [`RCPT TO ${to === 'typo' ? 'mnia' : 'mina'}@postbox.net`, to === 'typo' ? '550 Unknown' : '250 OK'], ['DATA', '250 OK']].slice(0, to === 'typo' ? 2 : 3)
  return (
    <Col g={12} style={{ width: 'min(100%, 600px)' }}>
      <Row j="space-between" g={8}>
        <Pick v={kind} set={change} of={{ receipt: 'Receipt', news: 'Newsletter' }} style={{ flexWrap: 'nowrap' }} />
        <Pick v={look} set={setLook} of={{ design: 'Design', text: 'Text' }} style={{ flexWrap: 'nowrap' }} />
      </Row>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 270px), 1fr))', gap: 12 }}>
        <Bx p={13} g={8} style={{ height: 246 }}>
          <Tx s={13} m data-w={kind === 'receipt' ? 'transactional' : undefined} data-at="r" style={{ alignSelf: 'flex-start' }}>{k.why}</Tx>
          <Tx s={13.5}><Tx s={13.5} m>From </Tx><b data-w="fromaddr" data-at="r">Fern, orders@fernandfriends.com</b></Tx>
          <Tx s={13.5}><Tx s={13.5} m>Subject </Tx><b>{k.subject}</b></Tx>
          <Row g={6} data-w="preheader" data-at="tr" style={{ fontSize: 13.5 }}>
            <Tx s={13.5} m>Preview</Tx>
            <input aria-label="Preview text" value={pre} maxLength={40} onChange={(e) => setPre(e.target.value)} style={{ flex: 1, minWidth: 0, height: 28, padding: '0 8px', border: 0, borderRadius: 7, background: 'var(--s2)' }} />
          </Row>
          {look === 'design' ? (
            <Col data-w="templatee" data-at="bl" g={3} p="10px 12px" f={1} style={{ borderRadius: 9, background: 'color-mix(in oklab, var(--c) 10%, var(--s1))', borderTop: '4px solid var(--c)', fontSize: 14 }}>
              <span>Hi <span data-w="mergetag" data-at="r" style={{ ...mono, padding: '1px 5px', borderRadius: 5, background: 'var(--s1)', color: 'var(--ct)' }}>{'{{first_name}}'}</span></span>
              {k.lines.map((l, i) => <span key={l} style={{ fontWeight: i ? 700 : 400 }}>{l}</span>)}
              {kind === 'news' && <u data-w="unsub" data-at="r" style={{ alignSelf: 'flex-start', fontSize: 13, color: 'var(--ink2)' }}>Unsubscribe</u>}
            </Col>
          ) : (
            <Col data-w="plaintextv" data-at="bl" g={1} p="10px 12px" f={1} style={{ ...mono, borderRadius: 9, background: 'var(--s2)' }}>
              <span>{'Hi {{first_name}}'}</span>
              {k.lines.map((l) => <span key={l}>{l}</span>)}
              {kind === 'news' && <span>To stop: fernandfriends.com/bye</span>}
            </Col>
          )}
        </Bx>
        <Col g={6}>
          {CHECKS.map(([id, name, what]) => (
            <Tick key={id} on={on[id]} set={(v) => setOn({ ...on, [id]: v })} data-w={id} data-at="l">
              <span><b>{name}</b> <span style={{ fontSize: 13.5, fontWeight: 400, color: 'var(--ink2)' }}>{what}</span></span>
            </Tick>
          ))}
          <Row g={8}>
            <select aria-label="Send to" value={to} onChange={(e) => setTo(e.target.value)} style={{ flex: 1, minWidth: 0, height: 40, padding: '0 8px', borderRadius: 9, border: 0, background: 'var(--s2)', fontSize: 14 }}>
              <option value="mina">mina@postbox.net</option>
              <option value="typo">mnia@postbox.net (typo)</option>
            </select>
            <Btn v="main" onClick={send}><Send size={15} /> Send</Btn>
          </Row>
          <Col data-w="smtp" data-at="tl" g={3} p="9px 12px" style={{ height: 78, borderRadius: 10, background: 'var(--s2)', ...mono }}>
            {step ? talk.slice(0, step).map(([a, b]) => (
              <Row key={a} j="space-between" g={8}><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a}</span><b style={{ whiteSpace: 'nowrap', color: b[0] === '5' ? 'var(--bad)' : 'var(--ok)' }}>{b}</b></Row>
            )) : <span style={{ color: 'var(--ink3)' }}>The two mail servers talk here</span>}
          </Col>
        </Col>
      </div>
      <Col g={0} style={{ borderRadius: 12, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line)' }}>
        {([['inbox', Inbox, 'Inbox', undefined], ['spam', OctagonAlert, 'Spam', 'spamf'], ['back', Undo2, 'Came back', 'bounce']] as const).map(([w, I, name, id], i) => (
          <Row key={w} data-w={id} data-at="tr" g={9} p="0 13px" style={{ height: 34, borderTop: i ? '1px solid var(--line)' : 0, fontSize: 14 }}>
            <Ic i={I} s={16} color={w === 'inbox' ? 'var(--ok)' : 'var(--bad)'} />
            <b style={{ width: 80 }}>{name}</b>
            <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{got[w][0] && <><b>{got[w][0].subject}</b> <span style={{ color: 'var(--ink3)' }}>{got[w][0].pre}</span></>}</span>
            <span style={{ color: 'var(--ink2)', fontVariantNumeric: 'tabular-nums' }}>{got[w].length}</span>
          </Row>
        ))}
      </Col>
      <Row g="6px 16px" wrap>
        <Tx s={14.5} role="status" style={{ flex: '1 1 300px', minHeight: 20 }}>{said}</Tx>
        <Row data-w="reputation" data-at="t" g={8} f="1 1 210px" style={{ fontSize: 13.5 }}>
          <span style={{ whiteSpace: 'nowrap' }}>Trust in you</span>
          <span style={{ flex: 1, height: 8, borderRadius: 9, background: 'var(--s3)', overflow: 'hidden' }}><i style={{ display: 'block', height: 8, background: rep < 50 ? 'var(--bad)' : 'var(--c)', transformOrigin: '0 0', transform: `scaleX(${rep / 100})`, transition: 'transform 350ms var(--out)' }} /></span>
          <b style={{ width: 26, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{rep}</b>
        </Row>
      </Row>
    </Col>
  )
}
