import { useEffect, useRef, useState } from 'react'
import { Bot, Check, Search, UserRound, X } from 'lucide-react'
import { Btn, Col, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'

const GUARDS = { captcha: ['captchab', 'CAPTCHA'], trap: ['honeypot', 'Honeypot field'], rate: ['ratelim', 'Rate limiting'], ban: ['banx', 'Ban'], print: ['fingerprint', 'Fingerprinting'], block: ['blocklist', 'Blocklist'], allow: ['allow', 'Allowlist'], wall: ['waf', 'Firewall'], spam: ['spamfilter', 'Spam filter'], robots: ['robotsx', 'robots.txt'] } as const
type G = keyof typeof GUARDS
/** Each visitor lists the defences that stop it, in the order they are tried. */
type Guest = { who: string; what: string; kind: 'person' | 'bot' | 'good'; stop: G[]; w?: string; ww?: string }
const GUESTS: Guest[] = [
  { who: 'Mina', what: 'signs up with her email', kind: 'person', stop: [] },
  { who: 'Quay Street office', what: '40 people, one address', kind: 'person', stop: ['rate'] },
  { who: 'Search engine', what: 'reads pages to list them', kind: 'good', stop: [] },
  { who: 'Form filler', what: 'posts ads in every box', kind: 'bot', stop: ['trap', 'captcha', 'spam'], w: 'botx' },
  { who: 'Password tester', what: 'tries 900 stolen logins', kind: 'bot', stop: ['rate', 'captcha', 'ban'], ww: 'stuffing' },
  { who: 'Page copier', what: '5,000 pages in a minute', kind: 'bot', stop: ['rate', 'ban'], ww: 'scraping' },
  { who: 'Page copier again', what: 'back from a new address', kind: 'bot', stop: ['print'] },
  { who: 'Break-in kit', what: 'types database code', kind: 'bot', stop: ['wall'] },
  { who: '198.51.100.66', what: 'caused trouble last week', kind: 'bot', stop: ['block'] },
]
const judge = (g: Guest, on: G[]): G | undefined => (g.kind === 'person' && on.includes('allow') ? undefined : g.stop.find((s) => on.includes(s)))

export default function Bots({ sel }: SceneProps) {
  const [on, setOn] = useState<G[]>([])
  const [shown, setShown] = useState(0)
  const timers = useRef<number[]>([])
  const clear = () => timers.current.forEach(clearTimeout)
  useEffect(() => clear, [])
  const send = () => {
    clear()
    setShown(0)
    timers.current = GUESTS.map((_, i) => window.setTimeout(() => setShown(i + 1), 60 + i * 110))
  }
  const flip = (g: G) => setOn(on.includes(g) ? on.filter((x) => x !== g) : [...on, g])
  useWhen(sel, { falsepos: () => !(shown > 1 && judge(GUESTS[1], on)) && (clear(), setOn([...on.filter((g) => g !== 'allow' && g !== 'rate'), 'rate']), setShown(GUESTS.length)) })
  const done = shown === GUESTS.length
  const people = GUESTS.filter((g) => g.kind === 'person' && !judge(g, on)).length
  const caught = GUESTS.filter((g) => g.kind === 'bot' && judge(g, on)).length
  return (
    <Col g={12} style={{ width: 'min(100%, 600px)' }}>
      <Row g="7px 7px" wrap>
        {(Object.keys(GUARDS) as G[]).map((g, i) => (
          <button key={g} type="button" className="chip" data-w={GUARDS[g][0]} data-at={i % 2 ? 'b' : 't'} aria-pressed={on.includes(g)} onClick={() => flip(g)} style={{ borderRadius: 9, minHeight: 34, padding: '0 11px' }}>
            <span style={{ width: 9, height: 9, borderRadius: 3, background: on.includes(g) ? 'var(--c)' : 'var(--line2)' }} />
            {GUARDS[g][1]}
          </button>
        ))}
      </Row>
      <Col g={0} style={{ borderRadius: 13, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line), var(--lift)' }}>
        {GUESTS.map((g, i) => {
          const by = judge(g, on)
          const here = i < shown
          const bad = by ? g.kind === 'person' : g.kind === 'bot'
          const I = g.kind === 'person' ? UserRound : g.kind === 'good' ? Search : Bot
          return (
            <Row key={g.who} g={10} p="0 13px" style={{ height: 'max(32px, calc(72px - 8cqw))', borderTop: i ? '1px solid var(--line)' : 0, fontSize: 13.5 }}>
              <I size={16} color={g.kind === 'bot' ? 'var(--ink3)' : 'var(--ok)'} aria-hidden style={{ flex: 'none' }} />
              <Row wrap g="0 10px" f={1} style={{ lineHeight: 1.3 }}>
                <b data-w={g.w} data-at="r" style={{ flex: '0 0 auto', width: 'max(136px, 22cqw)', maxWidth: 152 }}>{g.who}</b>
                <span data-w={g.ww} data-at="r" style={{ color: 'var(--ink2)' }}>{g.what}</span>
              </Row>
              <Row g={5} style={{ flex: 'none', width: 116, fontWeight: 600, color: !here ? 'var(--ink3)' : bad ? 'var(--bad)' : 'var(--ok)' }} data-w={here && by && g.kind === 'person' ? 'falsepos' : undefined} data-at="l">
                {here && (by ? <X size={15} aria-hidden /> : <Check size={15} aria-hidden />)}
                {!here ? 'at the door' : by ? GUARDS[by][1].replace(' field', '') : g.kind === 'good' && !on.includes('robots') ? 'saw /admin' : 'got in'}
              </Row>
            </Row>
          )
        })}
      </Col>
      <Row g={12}>
        <Btn v="main" onClick={send} style={{ flex: 'none' }}>Send them in</Btn>
        <Tx s={14.5} role="status" style={{ minHeight: 40, display: 'flex', alignItems: 'center' }}>
          {done ? `${people} of 2 real visitors got in. ${caught} of 6 bad bots stopped.${people < 2 ? ' The office was blocked by mistake.' : ''}` : shown ? 'Checking each one' : 'Two real visitors, one helpful bot, six bad ones.'}
        </Tx>
      </Row>
    </Col>
  )
}
