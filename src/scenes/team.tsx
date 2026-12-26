import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as PE, type ReactNode } from 'react'
import { Bookmark, Bot, Check, CreditCard, FileText, Flag, Leaf, Link2, Lock, Mail, Play, Search, Star, Volume2, X } from 'lucide-react'
import { calm } from '../lib'
import { Btn, Bx, Col, Dial, L, Pic, Pick, Row, Tick, Tx, Win, useFlash, useWhen, type SceneProps } from '../ui/kit'

const wide = (n: number): CSSProperties => ({ width: `min(100%, ${n}px)` })
const tint = (k: number, w = 'var(--s1)') => `color-mix(in oklab, var(--c) ${k}%, ${w})`
const mono: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 13 }

type Card = { id: string; t: string; w?: string; at?: string; est?: string; stop?: string; col: 0 | 1 | 2; later?: boolean }
const CARDS: Card[] = [
  { id: 'a', t: 'As a parent, I want to pause orders, so food is not wasted', w: 'userstory', at: 'tr', est: '2 days', col: 0 },
  { id: 'b', t: 'Sign in', w: 'ticket', at: 'tr', est: '1 day', col: 1 },
  { id: 'c', t: 'Pay by card', stop: 'waiting for the bank', col: 1 },
  { id: 'd', t: 'Home page', col: 2 },
  { id: 'e', t: 'Also a chat, a map and a game?', w: 'creep', at: 'tr', col: 0, later: true },
]
function Plan() {
  const [cards, setCards] = useState(CARDS)
  const [full, flash] = useFlash(1500)
  const drag = useRef<{ id: string; x: number; y: number; el: HTMLElement; far: boolean } | null>(null)
  const [hot, setHot] = useState<string | null>(null)
  const move = (id: string, col: number) => {
    const c = cards.find((x) => x.id === id)!
    if (c.col === col) return
    if (col === 1 && cards.filter((x) => x.col === 1).length >= 2) return flash()
    setCards(cards.map((x) => (x.id === id ? { ...x, col: col as 0, later: false } : x)))
  }
  const colAt = (e: PE) => (document.elementsFromPoint(e.clientX, e.clientY).find((x) => x.closest('[data-col]'))?.closest('[data-col]') as HTMLElement | null)?.dataset.col
  const down = (id: string) => (e: PE<HTMLElement>) => {
    drag.current = { id, x: e.clientX, y: e.clientY, el: e.currentTarget, far: false }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const on = (e: PE) => {
    const d = drag.current
    if (!d) return
    const [dx, dy] = [e.clientX - d.x, e.clientY - d.y]
    if (Math.hypot(dx, dy) > 6) ((d.far = true), setHot(d.id))
    if (d.far) d.el.style.transform = `translate(${dx}px, ${dy}px) rotate(${Math.max(-4, Math.min(4, dx / 30))}deg)`
  }
  const up = (e: PE) => {
    const d = drag.current
    drag.current = null
    if (!d) return
    d.el.style.transform = ''
    setHot(null)
    const c = cards.find((x) => x.id === d.id)!
    if (!d.far) move(d.id, (c.col + 1) % 3)
    else if (e.type === 'pointerup') {
      const to = colAt(e)
      if (to) move(d.id, +to)
    }
  }
  const done = cards.filter((c) => c.col === 2).length
  const card = (c: Card) => (
    <div key={c.id} role="button" tabIndex={0} data-w={c.w} data-at={c.at} onPointerDown={down(c.id)} onPointerMove={on} onPointerUp={up} onPointerCancel={up} onKeyDown={(e) => e.key === 'Enter' && move(c.id, (c.col + 1) % 3)} className="fadein" style={{ position: 'relative', zIndex: hot === c.id ? 5 : undefined, padding: '9px 11px', borderRadius: 10, background: 'var(--s1)', boxShadow: hot === c.id ? '0 0 0 1px var(--line2), 0 18px 30px -12px rgba(0,0,0,.35)' : '0 0 0 1px var(--line), 0 1px 2px rgba(0,0,0,.06)', fontSize: 14, lineHeight: 1.3, cursor: 'grab', touchAction: 'none', userSelect: 'none', opacity: c.later ? 0.62 : 1, transition: hot === c.id ? 'box-shadow 160ms' : 'box-shadow 160ms, transform 260ms var(--spring)' }}>
      {c.t}
      {(c.est || c.stop) && (
        <div style={{ marginTop: 5, fontSize: 13 }}>
          {c.est && c.col < 2 && (
            <span data-w={c.id === 'a' ? 'estimate' : undefined} data-at="r" style={{ color: 'var(--ink3)' }}>
              {c.est}
            </span>
          )}
          {c.stop && c.col < 2 && (
            <span data-w="blocker" data-at="b" style={{ color: 'var(--bad)', fontWeight: 600 }}>
              {c.stop}
            </span>
          )}
        </div>
      )}
    </div>
  )
  const HEAD: [ReactNode, ReactNode][] = [
    [<span data-w="backlog" data-at="t">Later</span>, null],
    ['Doing', <span data-w="wiplimit" data-at="t" style={{ color: full ? 'var(--bad)' : 'var(--ink3)', fontWeight: full ? 650 : 400, animation: full ? 'nope 380ms' : undefined }}>2 at most</span>],
    ['Done', <Check size={16} color="var(--ok)" />],
  ]
  return (
    <Col g={14} style={wide(610)}>
      <Row wrap g="8px 22px" style={{ fontSize: 14 }}>
        <Row data-w="prd" data-at="t" g={7}>
          <FileText size={16} /> One page plan
        </Row>
        <span data-w="scope" data-at="t">3 things in, 3 out</span>
        <span data-w="sprint" data-at="t">Week 1 of 2</span>
        <Row g={8} f="1 1 150px">
          <i style={{ flex: 1, height: 7, borderRadius: 9, background: 'var(--s3)', overflow: 'hidden' }}>
            <i style={{ display: 'block', height: '100%', width: (done / 4) * 100 + '%', background: 'var(--c)', borderRadius: 9, transition: 'width 420ms var(--out)' }} />
          </i>
          <Flag data-w="milestone" data-at="t" size={18} color={done >= 4 ? 'var(--c)' : 'var(--ink3)'} fill={done >= 4 ? 'var(--c)' : 'none'} />
        </Row>
      </Row>
      <div data-w="column" data-at="tl" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 9 }}>
        {[0, 1, 2].map((i) => (
          <Col key={i} data-col={i} g={8} p={9} style={{ minHeight: 282, borderRadius: 13, background: 'var(--s2)', boxShadow: full && i === 1 ? 'inset 0 0 0 2px var(--bad)' : undefined, transition: 'box-shadow 200ms' }}>
            <Row j="space-between" g={4} wrap p="0 4px" style={{ fontSize: 14 }}>
              <b>{HEAD[i][0]}</b> <span style={{ fontSize: 13 }}>{HEAD[i][1]}</span>
            </Row>
            {cards.filter((c) => c.col === i && !c.later).map(card)}
            {i === 0 && (
              <>
                <Row data-w="mvp" data-at="r" g={6} style={{ marginTop: 'auto', fontSize: 13, color: 'var(--ct)', fontWeight: 600, paddingRight: 14 }}>
                  first version <i style={{ flex: 1, borderTop: '2px dashed var(--c)' }} />
                </Row>
                {cards.filter((c) => c.later).map(card)}
              </>
            )}
            {i === 2 && (
              <Tx data-w="definition" data-at="b" s={13} m style={{ marginTop: 'auto', padding: '0 4px 4px' }}>
                tested, reviewed, live
              </Tx>
            )}
          </Col>
        ))}
      </div>
      <Row j="space-between" wrap g={8} style={{ fontSize: 14 }}>
        <Tx m role="status">
          {full ? 'Two is the limit. Finish something first.' : 'Drag a card, or tap it to move it on.'}
        </Tx>
        <span data-w="retro" data-at="t" style={{ marginRight: 6 }}>Friday: what went well?</span>
      </Row>
    </Col>
  )
}

/** How often luck alone would show a gap this large if both versions were equal (two-sided z test). */
export function luck(n: number, a: number, b: number) {
  const p = (a + b) / 2
  const z = Math.abs(a - b) / Math.sqrt((2 * p * (1 - p)) / n)
  const t = 1 / (1 + 0.2316419 * z)
  const tail = 0.3989423 * Math.exp((-z * z) / 2) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))))
  return Math.min(1, 2 * tail)
}
function Growth({ sel }: SceneProps) {
  const [fix, setFix] = useState({ form: false, first: false, price: false })
  const [n, setN] = useState(400)
  useWhen(sel, { onboarding: () => setFix((f) => ({ ...f, first: true })) })
  const rate = [1, fix.form ? 0.36 : 0.22, fix.first ? 0.62 : 0.4, fix.price ? 0.34 : 0.25]
  const N = rate.reduce<number[]>((a, r, i) => [...a, i ? Math.round(a[i - 1] * r) : 1000], [])
  const NAMES = ['Visit', 'Sign up', 'Add a plant', 'Pay']
  const pl = luck(n, 0.04, 0.056)
  return (
    <Col g={16} style={wide(610)}>
      <Col data-w="funnel" data-at="tl" g={6} style={{ paddingLeft: 10 }}>
        {NAMES.map((t, i) => (
          <div key={t} style={{ display: 'grid', gridTemplateColumns: '88px 1fr 96px', gap: 10, alignItems: 'center', fontSize: 14.5 }}>
            <span data-w={['visitor', undefined, 'activation', undefined][i]} data-at="l">{t}</span>
            <div style={{ position: 'relative', height: 30 }}>
              {i > 0 && <i data-w={i === 1 ? 'dropoff' : undefined} data-at="r" style={{ position: 'absolute', left: 0, height: 30, borderRadius: 7, width: Math.max(1.5, N[i - 1] / 10) + '%', background: tint(13), transition: 'width 460ms var(--out)' }} />}
              <i style={{ position: 'absolute', left: 0, height: 30, minWidth: 6, borderRadius: 7, width: N[i] / 10 + '%', background: 'var(--c)', transition: 'width 460ms var(--out)' }} />
            </div>
            <span data-w={i === 1 ? 'conversion' : undefined} data-at="r" style={{ fontVariantNumeric: 'tabular-nums', justifySelf: 'start' }}>
              <b>{N[i]}</b> {i > 0 && <Tx m s={13}>({Math.round(rate[i] * 100)}%)</Tx>}
            </span>
          </div>
        ))}
      </Col>
      <Row wrap g="4px 20px">
        <Tick on={fix.form} set={(v) => setFix({ ...fix, form: v })}>
          Shorter form
        </Tick>
        <Tick on={fix.first} set={(v) => setFix({ ...fix, first: v })} data-w="onboarding" data-at="r">
          Show the first plant sooner
        </Tick>
        <Tick on={fix.price} set={(v) => setFix({ ...fix, price: v })}>
          Clearer price
        </Tick>
      </Row>
      <Row wrap g="6px 28px" style={{ fontSize: 14 }}>
        <span data-w="cac" data-at="t">
          $400 of ads, <b>${(400 / N[3]).toFixed(0)}</b> per customer
        </span>
        <span data-w="northstar" data-at="t">
          <b>{(N[2] * 3).toLocaleString('en')}</b> plants watered a week
        </span>
        <span data-w="event" data-at="t" style={mono}>
          "plant_added"
        </span>
      </Row>
      <Row wrap g={18} a="stretch">
        <Bx f="1 1 240px" p="11px 15px" g={4}>
          <Tx b>Who still comes back</Tx>
          <svg viewBox="0 0 240 92" style={{ width: '100%', overflow: 'visible' }} role="img" aria-label="People who joined in January and February, week by week">
            <path d="M0 86H240" stroke="var(--line2)" />
            <path data-w="cohort" data-at="r" d="M0 6C30 44 60 60 100 66S200 74 226 75" fill="none" stroke="var(--ink3)" strokeWidth="3" />
            <path data-w="retention" data-at="c" d="M0 6C30 30 60 40 100 44S200 49 226 50" fill="none" stroke="var(--c)" strokeWidth="4" />
            <path data-w="churn" data-at="l" d="M14 6V20" stroke="var(--bad)" strokeWidth="3" opacity="0.01" />
            <text x="26" y="17" fontSize="13" fill="var(--bad)" data-w="churn" data-at="r">
              these left
            </text>
            <text x="176" y="42" fontSize="13" fill="var(--ink)">March</text>
            <text x="176" y="68" fontSize="13" fill="var(--ink2)">January</text>
          </svg>
        </Bx>
        <Bx data-w="abtest" data-at="tr" f="1.2 1 270px" p="11px 15px" g={7}>
          <Row j="space-between" style={{ fontSize: 14 }}>
            <Btn style={{ minHeight: 32, padding: '0 11px', fontSize: 14 }}>Sign up</Btn>
            <b>4.0%</b>
            <Btn v="main" style={{ minHeight: 32, padding: '0 11px', fontSize: 14 }}>
              Grow with us
            </Btn>
            <b>5.6%</b>
          </Row>
          <Dial t="People who saw each" v={n} set={setN} min={100} max={4000} step={100} />
          <Tx s={13.5} data-w="significance" data-at="b" role="status" style={{ minHeight: 37, color: pl < 0.05 ? 'var(--ok)' : 'var(--ink2)' }}>
            Luck alone would show a gap like this <b>{pl < 0.01 ? 'under 1' : Math.round(pl * 100)}%</b> of the time. {pl < 0.05 ? 'Trust it.' : 'Keep testing.'}
          </Tx>
        </Bx>
      </Row>
    </Col>
  )
}

type Pay = 'cart' | 'held' | 'taken' | 'back' | 'no'
function Payments({ sel }: SceneProps) {
  const [s, setS] = useState<Pay>('cart')
  const [card, setCard] = useState<'good' | 'bad'>('good')
  const [plan, setPlan] = useState<'once' | 'month'>('month')
  const [clicks, setClicks] = useState(0)
  const t = useRef(0)
  useEffect(() => () => clearTimeout(t.current), [])
  const pay = (k = card) => {
    setClicks((c) => c + 1)
    if (s === 'held' || s === 'taken') return
    clearTimeout(t.current)
    if (k === 'bad') return setS('no')
    setS('held')
    t.current = window.setTimeout(() => setS('taken'), calm() ? 0 : 1500)
  }
  const set = (v: Pay) => () => (clearTimeout(t.current), setS(v))
  useWhen(sel, { declined: () => (setCard('bad'), set('no')()), authorize: set('held'), capture: set('taken'), receipt: set('taken'), refund: set('taken'), subscription: () => setPlan('month'), trial: () => setPlan('month'), dunning: () => setPlan('month') })
  const DONE = { cart: 0, no: 0, held: 1, taken: 2, back: 3 }[s]
  const LINE = [
    ['authorize', 'Held', 'The bank sets $12 aside.'],
    ['capture', 'Taken', 'Now the money really moves.'],
    ['refund', 'Given back', 'All of it, to the same card.'],
  ]
  return (
    <Row wrap g={24} a="stretch" j="center" style={wide(610)}>
      <Bx data-w="checkout" data-at="tl" f="1 1 270px" p={20} g={12} style={{ maxWidth: 330 }}>
        <Row g={12}>
          <Pic k={1} style={{ width: 50, height: 50, flex: 'none' }} />
          <Col g={0} f={1}>
            <b>Desk fern</b>
            <Tx m s={14}>{plan === 'month' ? 'a new plant every month' : 'one plant'}</Tx>
          </Col>
          <b>$12</b>
        </Row>
        <Pick v={plan} set={setPlan} of={{ once: 'Once', month: 'Every month' }} data-w="subscription" data-at="tr" style={{ alignSelf: 'flex-start' }} />
        <Tx s={14} data-w="trial" data-at="r" style={{ alignSelf: 'flex-start', visibility: plan === 'month' ? 'visible' : 'hidden' }}>
          First 14 days are free to try
        </Tx>
        <Row className={'fieldbox' + (s === 'no' ? ' bad' : '')} data-w="testcard" data-at="tr" style={mono}>
          <CreditCard size={18} /> {card === 'good' ? '4242 4242 4242 4242' : '4000 0000 0000 0002'}
        </Row>
        <Pick v={card} set={(v) => (setCard(v), set('cart')(), setClicks(0))} of={{ good: 'Card that works', bad: 'Card that fails' }} style={{ alignSelf: 'flex-start' }} />
        <Btn v="main" onClick={() => pay()} style={{ minHeight: 46 }}>
          {s === 'held' ? 'Paying' : s === 'taken' ? 'Paid' : 'Pay $12'}
        </Btn>
        <Tx s={13.5} role="status" data-w={s === 'no' ? 'declined' : undefined} data-at="tr" style={{ minHeight: 38, color: s === 'no' ? 'var(--bad)' : 'var(--ink3)' }}>
          {s === 'no' ? 'The bank said no. Your cart is safe. Try another card.' : clicks > 1 && DONE > 0 ? `You pressed ${clicks} times. It charged once.` : 'Pretend cards. No real money moves.'}
        </Tx>
      </Bx>
      <Col f="1 1 240px" g={12} j="center">
        <Row g={10} style={{ fontSize: 14 }}>
          <Row data-w="gateway" data-at="t" g={7} className="fieldbox" style={{ background: tint(12) }}>
            <Lock size={15} /> Payment company
          </Row>
          <span data-w="tokenize" data-at="t" style={mono}>tok_8fA2</span>
        </Row>
        <Col g={0}>
          {LINE.map(([w, a, b], i) => (
            <div key={w} style={{ display: 'grid', gridTemplateColumns: '26px 1fr auto', gap: 11, minHeight: 54 }}>
              <Col a="center" g={0}>
                <i style={{ width: 24, height: 24, flex: 'none', borderRadius: 99, display: 'grid', placeItems: 'center', background: DONE > i ? 'var(--c)' : 'var(--s3)', color: 'var(--ci)', transition: 'background 260ms' }}>{DONE > i && <Check size={15} strokeWidth={3.5} />}</i>
                {i < 2 && <i style={{ flex: 1, width: 3, background: DONE > i + 1 ? 'var(--c)' : 'var(--s3)', transition: 'background 260ms' }} />}
              </Col>
              <div style={{ lineHeight: 1.3, opacity: DONE > i ? 1 : 0.5, transition: 'opacity 260ms' }}>
                <b data-w={w} data-at="r">{a}</b>
                <div style={{ fontSize: 13.5, color: 'var(--ink2)' }}>{b}</div>
              </div>
              {i === 2 && (
                <Btn disabled={s !== 'taken'} onClick={() => (set('back')(), setClicks(0))} style={{ minHeight: 34 }}>
                  Refund
                </Btn>
              )}
            </div>
          ))}
        </Col>
        <Row g={9} data-w="receipt" data-at="r" style={{ fontSize: 14, alignSelf: 'flex-start', opacity: DONE > 1 ? 1 : 0.4 }}>
          <Mail size={16} /> Receipt: $10.71 + $1.29 tax
        </Row>
        <Col g={7} style={{ fontSize: 14, borderTop: '1px solid var(--line)', paddingTop: 11 }}>
          <span data-w="idempotency" data-at="r" style={{ ...mono, alignSelf: 'flex-start' }}>order 84: charge only once</span>
          <span data-w="dunning" data-at="r" style={{ alignSelf: 'flex-start' }}>Card expired? Try again on day 1, 3 and 7</span>
          <Row data-w="paywall" data-at="r" g={7} style={{ alignSelf: 'flex-start' }}>
            <Lock size={15} /> Plant 4 and up: Plus only
          </Row>
        </Col>
      </Col>
    </Row>
  )
}

function Seo() {
  const [title, setTitle] = useState('Desk ferns that forgive you')
  const [desc, setDesc] = useState('Small ferns that live through a missed week. Delivered in two days, with a pot that fits your desk.')
  const [k, setK] = useState(0)
  const cut = (t: string, n: number) => (t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + ' ...' : t)
  const count = (n: number, lo: number, hi: number) => <span style={{ color: n > hi || n < lo ? 'var(--bad)' : 'var(--ok)', fontWeight: 600 }}>{n < lo ? 'short' : n > hi ? 'gets cut' : 'good'}</span>
  return (
    <Col g={14} style={wide(610)}>
      <Row wrap g={18} a="stretch">
        <Col f="1 1 230px" g={11}>
          <label style={{ display: 'grid', gap: 4, fontSize: 14 }}>
            <Row j="space-between">
              Title {count(title.length, 15, 60)}
            </Row>
            <span className="fieldbox" data-w="titletag" data-at="tr">
              <input value={title} onChange={(e) => setTitle(e.target.value)} />
            </span>
          </label>
          <label style={{ display: 'grid', gap: 4, fontSize: 14 }}>
            <Row j="space-between">
              Description {count(desc.length, 50, 155)}
            </Row>
            <span className="fieldbox" data-w="metadesc" data-at="br" style={{ padding: '8px 12px' }}>
              <textarea rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} style={{ resize: 'none', lineHeight: 1.4, fontSize: 14 }} />
            </span>
          </label>
          <Row g={7}>
            {[0, 1, 2].map((i) => (
              <button key={i} type="button" aria-label={'Picture ' + (i + 1)} aria-pressed={i === k} onClick={() => setK(i)} style={{ borderRadius: 10, boxShadow: i === k ? '0 0 0 2.5px var(--c)' : undefined }}>
                <Pic k={i} style={{ width: 58, height: 36, borderRadius: 9 }} />
              </button>
            ))}
          </Row>
        </Col>
        <Bx data-w="serp" data-at="tl" f="1.25 1 290px" p={14} g={11}>
          <Row className="fieldbox" style={{ borderRadius: 99 }}>
            <Search size={16} /> <span data-w="keyword" data-at="b">desk fern</span>
          </Row>
          <Col g={5} style={{ opacity: 0.4 }}>
            <L w="34%" h={7} />
            <L w="66%" h={11} />
          </Col>
          <Col data-w="snippet" data-at="r" g={2} style={{ paddingRight: 14 }}>
            <Row g={7} style={{ fontSize: 13 }}>
              <i data-w="favicon" data-at="l" style={{ width: 22, height: 22, borderRadius: 99, display: 'grid', placeItems: 'center', background: 'var(--c)', color: 'var(--ci)' }}>
                <Leaf size={13} />
              </i>
              fern.shop/desk-fern
            </Row>
            <span style={{ color: 'light-dark(#1a0dab, #8ab4f8)', fontSize: 18, lineHeight: 1.25 }}>{cut(title, 60) || 'Untitled'}</span>
            <span style={{ fontSize: 13.5, color: 'var(--ink2)', lineHeight: 1.4 }}>{cut(desc, 155) || 'Google will pick some text from your page.'}</span>
            <Row data-w="structured" data-at="r" g={3} style={{ fontSize: 13, alignSelf: 'flex-start' }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} size={13} fill={i < 4 ? '#e7a11a' : 'none'} color="#e7a11a" />
              ))}
              4.6, $12
            </Row>
          </Col>
        </Bx>
      </Row>
      <Row wrap g={18} a="stretch">
        <Col f="1 1 230px" g={5} style={{ fontSize: 14 }}>
          <Row data-w="crawler" data-at="r" g={7} style={{ alignSelf: 'flex-start' }}>
            <Bot size={17} /> The robot came by today
          </Row>
          <span data-w="sitemap" data-at="r" style={{ ...mono, alignSelf: 'flex-start' }}>sitemap.xml: 42 pages</span>
          <span data-w="robots" data-at="r" style={{ ...mono, alignSelf: 'flex-start' }}>robots.txt: skip /admin</span>
          <span data-w="canonical" data-at="r" style={{ ...mono, alignSelf: 'flex-start' }}>the real one: /desk-fern</span>
          <Row data-w="backlink" data-at="r" g={7} style={{ alignSelf: 'flex-start' }}>
            <Link2 size={16} /> plantblog.test links here
          </Row>
          <Tx b s={14} data-w="seox" data-at="r" style={{ alignSelf: 'flex-start', color: 'var(--ct)' }}>
            Found by {title.toLowerCase().includes('desk fern') ? 340 : 120} people this week
          </Tx>
        </Col>
        <Row f="1.25 1 290px" a="flex-end" g={8} j="flex-end">
          <div data-w="ogimage" data-at="tl" style={{ width: 236, borderRadius: '16px 16px 4px 16px', overflow: 'hidden', background: tint(15) }}>
            <Pic k={k} style={{ height: 82, borderRadius: 0 }} />
            <div style={{ padding: '7px 12px 9px', lineHeight: 1.3 }}>
              <b style={{ fontSize: 14 }}>{cut(title, 42) || 'fern.shop'}</b>
              <div style={{ fontSize: 13, color: 'var(--ink2)' }}>fern.shop</div>
            </div>
          </div>
        </Row>
      </Row>
    </Col>
  )
}

function Access({ sel }: SceneProps) {
  const [ok, setOk] = useState(false)
  const [say, setSay] = useState(true)
  const [grey, setGrey] = useState(false)
  const [at, setAt] = useState(-1)
  const [loud, setLoud] = useState(false)
  useWhen(sel, { screenreader: () => setSay(true), colorblind: () => setGrey(true), skiplink: () => setOk(true), captions: () => setOk(true) })
  useEffect(() => () => window.speechSynthesis?.cancel(), [])
  const LINES = useMemo(
    () =>
      ok
        ? ['Skip to the plant, link', 'Navigation. Shop, link', 'Main. Heading: Desk fern', 'Image: a small fern in a clay pot', 'Save for later, button', 'Email, needs an @ sign, edit text', 'Buy, button', 'Video with captions']
        : ['Clickable', 'Shop', 'Desk fern', 'Image: I M G underscore 2231 dot J P G', 'Button', 'Edit text', 'Clickable', 'Video'],
    [ok],
  )
  const read = () => {
    const sp = window.speechSynthesis
    if (loud || !sp) return (sp?.cancel(), setLoud(false), setAt(-1))
    setLoud(true)
    sp.cancel()
    LINES.forEach((l, i) => {
      const u = new SpeechSynthesisUtterance(l)
      u.lang = 'en'
      u.onstart = () => setAt(i)
      if (i === LINES.length - 1) u.onend = () => (setLoud(false), setAt(-1))
      sp.speak(u)
    })
  }
  const ORDER = ok ? [0, 1, 2, 3, 4, 5, 6, 7] : [5, 2, 0, 7, 3, 1, 6, 4]
  const N = ({ i, w }: { i: number; w?: string }) => (
    <i data-w={w} data-at="tr" style={{ position: 'absolute', left: -9, top: -9, width: 19, height: 19, borderRadius: 99, background: at === i ? 'var(--ink)' : 'var(--c)', color: at === i ? 'var(--bg)' : 'var(--ci)', font: '700 12px/19px var(--sans)', textAlign: 'center' }}>
      {ORDER[i] + 1}
    </i>
  )
  const spot = (i: number): CSSProperties => ({ position: 'relative', outline: at === i ? '3px solid var(--c)' : undefined, outlineOffset: 3, borderRadius: 7 })
  return (
    <Col g={12} style={wide(610)}>
      <Row wrap j="space-between" g={8}>
        <Pick v={ok ? 'yes' : 'no'} set={(v) => (window.speechSynthesis?.cancel(), setLoud(false), setAt(-1), setOk(v === 'yes'))} of={{ no: 'The usual way', yes: 'For everyone' }} />
        <Row g={18}>
          <Tick on={say} set={setSay} data-w="screenreader" data-at="t">
            Screen reader
          </Tick>
          <Tick on={grey} set={setGrey}>
            Without color
          </Tick>
        </Row>
      </Row>
      <Row wrap g={16} a="stretch">
        <Win url="fern.shop" style={{ flex: '1.2 1 290px', filter: grey ? 'grayscale(1)' : undefined, transition: 'filter 300ms' }}>
          <Col p="14px 18px 16px" g={12} style={{ fontSize: 14 }}>
            <Row j="space-between">
              {ok ? (
                <span data-w="skiplink" data-at="r" className="fadein" style={{ ...spot(0), color: 'var(--ct)', fontWeight: 600, textDecoration: 'underline' }}>
                  <N i={0} /> Skip to the plant
                </span>
              ) : (
                <span style={spot(0)}>
                  <N i={0} /> <Leaf size={16} />
                </span>
              )}
              <span data-w="landmark" data-at="b" style={spot(1)}>
                <N i={1} /> Shop
              </span>
            </Row>
            <Row g={16} a="flex-start">
              <div data-w="alttext" data-at="bl" style={{ ...spot(3), width: 104, flex: 'none' }}>
                <Pic k={3} style={{ height: 92 }} />
                <N i={3} />
              </div>
              <Col f={1} g={9}>
                <b data-w="semantichtml" data-at="r" style={{ ...spot(2), fontSize: 20, alignSelf: 'flex-start' }}>
                  <N i={2} w="focusorder" /> Desk fern
                </b>
                <span data-w="contrasta" data-at="r" style={{ color: ok ? 'var(--ink2)' : 'color-mix(in oklab, var(--ink3) 45%, var(--s1))', alignSelf: 'flex-start' }}>Likes shade. $12</span>
                <Row g={12}>
                  <span data-w="aria" data-at="b" style={{ ...spot(4), padding: 7, background: 'var(--s2)' }}>
                    <N i={4} /> <Bookmark size={17} />
                  </span>
                  <span style={{ ...spot(6), padding: '7px 16px', background: 'var(--c)', color: 'var(--ci)', fontWeight: 650 }}>
                    <N i={6} /> Buy
                  </span>
                </Row>
              </Col>
            </Row>
            <Row g={16} a="flex-start">
              <Col f={1} g={4}>
                <span className="fieldbox bad" style={{ ...spot(5), minHeight: 34 }}>
                  <N i={5} /> mina.mail.com
                </span>
                <Row g={5} data-w="colorblind" data-at="b" style={{ fontSize: 13, color: 'var(--bad)', minHeight: 20 }}>
                  {ok && (
                    <>
                      <X size={14} strokeWidth={3} /> Add an @ sign
                    </>
                  )}
                </Row>
              </Col>
              <div data-w="captions" data-at="br" style={{ ...spot(7), width: 126, height: 62, background: '#20242b', color: '#fff', display: 'grid', placeItems: 'center', flex: 'none' }}>
                <N i={7} />
                <Play size={20} fill="#fff" />
                {ok && <span className="fadein" style={{ position: 'absolute', bottom: 3, fontSize: 12, background: 'rgba(0,0,0,.7)', padding: '0 5px', borderRadius: 3 }}>[water dripping]</span>}
              </div>
            </Row>
          </Col>
        </Win>
        <Col f="1 1 230px" g={9}>
          <div className="tm" style={{ whiteSpace: 'normal', fontSize: 13, lineHeight: 1.62, opacity: say ? 1 : 0.12, transition: 'opacity 240ms', flex: 1 }}>
            {LINES.map((l, i) => (
              <div key={l + i} style={{ color: at === i ? '#fff' : /^(Clickable|Button|Edit text|Video|Image: I)/.test(l) && !ok ? '#ff8e85' : '#a9dcb9', fontWeight: at === i ? 700 : 400 }}>
                "{l}"
              </div>
            ))}
          </div>
          <Btn onClick={read}>
            <Volume2 size={17} /> {loud ? 'Stop' : 'Hear it out loud'}
          </Btn>
        </Col>
      </Row>
      <Row wrap g="6px 24px" style={{ fontSize: 14 }}>
        <span data-w="keyboardnav" data-at="t">{ok ? 'Works without a mouse' : 'Needs a mouse'}</span>
        <span data-w="focustrap" data-at="t">{ok ? 'Tab stays in an open window' : 'Tab gets lost behind windows'}</span>
        <b data-w="wcag" data-at="t" style={{ color: ok ? 'var(--ok)' : 'var(--bad)' }}>{ok ? 'Passes level AA here' : 'Fails 8 checks'}</b>
      </Row>
    </Col>
  )
}
export default { plan: Plan, growth: Growth, payments: Payments, seo: Seo, access: Access }
