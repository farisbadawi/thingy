import { useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { ArrowDown, ArrowUp, Bike, Clock, MessageCircle, Wrench } from 'lucide-react'
import { Btn, Col, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'
import { calm } from '../../lib'

type R = [x: number, y: number, w: number, h: number]
type Key = 'nav' | 'text' | 'photo' | 'a' | 'b' | 'c' | 'd' | 'foot'
type Plan = { t: string; use: string; tall?: boolean; at: Record<Key, R> }
const KEYS: Key[] = ['nav', 'text', 'photo', 'a', 'b', 'c', 'd', 'foot']
/** Every layout is the same eight blocks in different places. Numbers are percent of the page. */
const at = (...r: R[]) => Object.fromEntries(KEYS.map((k, i) => [k, r[i]])) as Record<Key, R>
const SIDE = at([0, 0, 24, 100], [27, 2, 73, 30], [27, 35, 73, 40], [27, 78, 35.5, 30], [64.5, 78, 35.5, 30], [27, 111, 35.5, 26], [64.5, 111, 35.5, 26], [27, 140, 73, 10])
const PLANS: Record<string, Plan> = {
  single: { t: 'Single column', use: 'Articles, forms and phones. One thing at a time, top to bottom.', at: at([0, 0, 100, 11], [20, 13, 60, 24], [20, 39.5, 60, 20], [20, 62, 60, 5.5], [20, 69, 60, 5.5], [20, 76, 60, 5.5], [20, 83, 60, 5.5], [0, 91, 100, 9]) },
  split: { t: 'Split screen', use: 'Sign up pages and landing pages. Two halves, one message.', at: at([0, 0, 49, 12], [0, 15, 49, 45], [51, 0, 49, 100], [0, 63, 23.5, 12], [25.5, 63, 23.5, 12], [0, 77, 23.5, 12], [25.5, 77, 23.5, 12], [0, 91, 49, 9]) },
  sidebar: { t: 'Sidebar', use: 'Apps with many pages. Scroll it: this menu scrolls away.', tall: true, at: SIDE },
  stickyside: { t: 'Sticky sidebar', use: 'Long pages. Scroll it: the menu stays where it is.', tall: true, at: SIDE },
  holy: { t: 'Holy grail', use: 'Big websites and forums. Top, bottom, and three columns.', at: at([0, 0, 100, 12], [24, 15, 52, 33], [24, 51, 52, 35], [0, 15, 21, 34], [0, 52, 21, 34], [79, 15, 21, 34], [79, 52, 21, 34], [0, 89, 100, 11]) },
  cardgrid: { t: 'Card grid', use: 'Shops and recipes. Every item gets the same room.', at: at([0, 0, 100, 12], [0, 15, 32, 35.5], [34, 15, 32, 35.5], [68, 15, 32, 35.5], [0, 53, 32, 35.5], [34, 53, 32, 35.5], [68, 53, 32, 35.5], [0, 91, 100, 9]) },
  masonry: { t: 'Masonry', use: 'Photo walls. Same width, different heights, no gaps.', at: at([0, 0, 100, 12], [0, 15, 32, 36], [34, 15, 32, 49], [68, 15, 32, 24], [0, 54, 32, 28], [34, 67, 32, 22], [68, 42, 32, 40], [0, 92, 100, 8]) },
  bento: { t: 'Bento grid', use: 'Showing features. The biggest box is the main one.', at: at([0, 0, 100, 12], [0, 15, 49, 44], [51, 15, 49, 27], [51, 45, 23.5, 41], [76.5, 45, 23.5, 19], [76.5, 67, 23.5, 19], [0, 62, 49, 24], [0, 89, 100, 11]) },
  asym: { t: 'Asymmetric', use: 'Portfolios and home pages. One heavy side, one light side.', at: at([0, 0, 30, 12], [0, 40, 38, 36], [34, 0, 66, 62], [41, 66, 28, 21], [71, 66, 29, 30], [0, 80, 18, 16], [20, 80, 18, 16], [41, 90, 28, 10]) },
  zigzag: { t: 'Zigzag', use: 'Explaining services. The picture swaps sides on every row.', at: at([0, 0, 100, 11], [0, 14, 49, 27], [51, 14, 49, 27], [51, 44, 49, 21], [0, 44, 49, 21], [0, 68, 49, 21], [51, 68, 49, 21], [0, 92, 100, 8]) },
  zpat: { t: 'Z pattern', use: 'Pages with few words. Put the button where the eye ends up.', at: at([0, 0, 100, 13], [0, 61, 58, 26], [0, 16, 100, 42], [0, 90, 23.5, 10], [25.5, 90, 23.5, 10], [51, 90, 23.5, 10], [76.5, 90, 23.5, 10], [60, 61, 40, 26]) },
  fpat: { t: 'F pattern', use: 'Pages full of text. Put the words that matter on the left.', at: at([0, 0, 100, 11], [0, 14, 100, 23], [79, 40, 21, 48], [0, 40, 76, 10], [0, 52.7, 76, 10], [0, 65.4, 76, 10], [0, 78, 76, 10], [0, 91, 100, 9]) },
}
const EYES: Record<string, { d: string; stops: [number, number][] }> = {
  zpat: { d: 'M26 6.5 H76 L6 74 H93', stops: [[26, 6.5], [76, 6.5], [6, 74], [93, 74]] },
  fpat: { d: 'M6 83 V25.5 H88 M6 45 H62', stops: [[6, 25.5], [88, 25.5], [6, 45], [62, 45], [6, 83]] },
}
const CARD = { a: [Wrench, 'Repairs', 'Flat tire, 12 dollars'], b: [Bike, 'Hire', 'City bikes by the day'], c: [MessageCircle, 'Reviews', 'Fixed while I waited'], d: [Clock, 'Hours', 'Open 9 to 6'] } as const
const CSS = `
.lay-b { position: absolute; container-type: size; }
.lay-p, .lay-i { position: absolute; inset: 0; border-radius: 7px; transform-origin: 0 0; }
.lay-p { background: var(--s1); box-shadow: 0 0 0 1px var(--line); }
.lay-i { display: flex; flex-direction: column; justify-content: center; gap: 2px; padding: 0 9px; overflow: hidden; font-size: 13px; line-height: 1.25; }
.lay-i small { font-size: 13px; color: var(--ink3); }
.lay-i .big { font: 700 clamp(15px, min(8.5cqw, 15cqh), 27px)/1.08 var(--display); letter-spacing: -.02em; }
@container (max-height: 62px) { .lay-i small { display: none; } .lay-go { display: none !important; } }
@container (max-width: 92px) { .lay-i { padding: 0 6px; } .lay-i small, .lay-i svg { display: none; } }
@container (min-width: 200px) and (max-height: 40px) { .lay-links { flex-direction: row !important; } }
.lay-t { display: grid; gap: 4px; justify-items: center; padding: 5px 2px 4px; border-radius: 9px; font-size: 13px; line-height: 1.2; font-weight: 500; white-space: nowrap; color: var(--ink2); transition: background 160ms, color 160ms; }
.lay-t svg { width: 48px; height: 28px; fill: var(--ink3); opacity: .55; }
.lay-t:hover { background: var(--s2); }
.lay-t[aria-pressed=true] { background: color-mix(in oklab, var(--c) 15%, var(--s1)); color: var(--ct); }
.lay-t[aria-pressed=true] svg { fill: var(--c); opacity: 1; }`
/** Pressing a control also picks the word it switches to. */
const name = (id: string, e: MouseEvent<HTMLElement>) => {
  const b = e.currentTarget
  b.dataset.w = id
  queueMicrotask(() => delete b.dataset.w)
}

export default function Layouts({ sel }: SceneProps) {
  const [now, setNow] = useState('split')
  const [low, setLow] = useState(false)
  const page = useRef<HTMLDivElement>(null)
  const old = useRef<Record<string, DOMRect>>({})
  const plates = () => [...(page.current?.querySelectorAll<HTMLElement>('.lay-p') ?? [])]
  const pick = (id: string) => {
    if (id === now) return
    for (const p of plates()) old.current[p.dataset.k!] = p.getBoundingClientRect()
    setNow(id)
  }
  useWhen(sel, Object.fromEntries(Object.keys(PLANS).map((k) => [k, () => pick(k)])))
  // Each block starts from where it was on screen and glides to its new place.
  useLayoutEffect(() => {
    const box = page.current!
    box.scrollTop = 0
    if (calm()) return
    const k = box.getBoundingClientRect().width / box.offsetWidth || 1
    for (const p of plates()) {
      const a = old.current[p.dataset.k!]
      if (!a) continue
      for (const x of [p, p.nextElementSibling!]) x.getAnimations().forEach((m) => m.cancel())
      const b = p.getBoundingClientRect()
      const move = `translate(${(a.x - b.x) / k}px, ${(a.y - b.y) / k}px)`
      const how = { duration: 400, easing: 'cubic-bezier(.3,.6,.15,1)' }
      p.animate([{ transform: `${move} scale(${a.width / b.width}, ${a.height / b.height})` }, { transform: 'none' }], how)
      p.nextElementSibling!.animate([{ transform: move, opacity: 0 }, { opacity: 0, offset: 0.12 }, { transform: 'none', opacity: 1 }], how)
    }
  }, [now])
  const plan = PLANS[now]
  const eye = EYES[now]
  /** In a zigzag two of the blocks turn into pictures, so every row has one. */
  const art: Partial<Record<Key, typeof Wrench>> = now === 'zigzag' ? { b: Wrench, d: MessageCircle } : {}
  const spot = (k: Key): CSSProperties => {
    const [x, y, w, h] = plan.at[k]
    return now === 'stickyside' && k === 'nav' ? { position: 'sticky', top: 0, width: w + '%', height: 'calc(100% / 1.5)' } : { left: x + '%', top: (plan.tall ? y / 1.5 : y) + '%', width: w + '%', height: (plan.tall ? h / 1.5 : h) + '%' }
  }
  return (
    <Col g={10} style={{ width: 'min(100%, 600px)' }}>
      <style>{CSS}</style>
      <div role="group" aria-label="Layouts" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(72px, 14%), 1fr))', gap: 4 }}>
        {Object.entries(PLANS).map(([k, p]) => (
          <button key={k} type="button" className="lay-t" aria-pressed={k === now} onClick={(e) => (name(k, e), pick(k))}>
            <svg viewBox="0 0 100 62" preserveAspectRatio="none" aria-hidden>
              {!EYES[k] && KEYS.map((b) => ((q) => <rect key={b} x={q[0]} y={(q[1] * 0.62) / (p.tall ? 1.5 : 1)} width={q[2]} height={(q[3] * 0.62) / (p.tall ? 1.5 : 1)} rx={2} />)(p.at[b]))}
              {EYES[k] && <path d={EYES[k].d} transform="scale(1 .62)" fill="none" stroke={k === now ? 'var(--c)' : 'var(--ink3)'} strokeWidth={7} strokeLinejoin="round" />}
            </svg>
            {p.t}
          </button>
        ))}
      </div>
      <div style={{ position: 'relative', height: 274, borderRadius: 13, background: 'var(--s2)', boxShadow: 'inset 0 0 0 1px var(--line2)' }}>
        <div ref={page} data-w={now} data-at="tr" onScroll={(e) => setLow(e.currentTarget.scrollTop > 60)} style={{ position: 'absolute', inset: 9, overflow: plan.tall ? 'auto' : 'hidden', borderRadius: 7, scrollbarWidth: 'none' }}>
          <div style={{ position: 'relative', height: plan.tall ? '150%' : '100%' }}>
            {KEYS.map((k) => (
              <div key={k} className="lay-b" style={spot(k)}>
                <div className="lay-p" data-k={k} style={k === 'photo' || art[k] ? { background: 'color-mix(in oklab, var(--c) 34%, var(--s1))' } : k === 'text' ? { background: 'color-mix(in oklab, var(--c) 10%, var(--s1))' } : k === 'foot' ? { background: now === 'zpat' ? 'var(--c)' : 'var(--s3)' } : undefined} />
                <div className="lay-i" style={k === 'photo' ? { padding: 0 } : k === 'nav' && plan.tall ? { justifyContent: 'flex-start', paddingTop: 10 } : eye && plan.at[k][0] === 0 && k !== 'nav' && k !== 'foot' && !(now === 'zpat' && k === 'a') ? { paddingLeft: `calc(${600 / plan.at[k][2]}cqw + 20px)` } : undefined}>
                  {k === 'nav' && (
                    <Row className="lay-links" j="space-between" g={plan.tall ? 9 : 10} a={plan.tall ? 'flex-start' : 'center'} style={{ flexDirection: plan.tall ? 'column' : 'row' }}>
                      <b>Spoke</b>
                      {(plan.tall ? ['Repairs', 'Hire', 'Shop', 'Hours'] : ['Sign in']).map((t) => (
                        <span key={t} style={{ color: 'var(--ink2)' }}>
                          {t}
                        </span>
                      ))}
                    </Row>
                  )}
                  {k === 'text' && <span className="big">Bikes, fixed by Friday</span>}
                  {k === 'text' && !eye && <span className="lay-go" style={{ alignSelf: 'flex-start', marginTop: 5, padding: '4px 10px', borderRadius: 7, background: 'var(--c)', color: 'var(--ci)', fontWeight: 600 }}>Book a repair</span>}
                  {k === 'photo' && (
                    <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%', display: 'block' }} fill="none" stroke="var(--ct)" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" aria-hidden>
                      <path d="M35 52 L49 30 H73 L84 52 M49 30 L60 52 L73 30 M60 52 H35 M46 24 H54 M49 30 L47 24 M73 30 L71 21 H78" />
                      <circle cx={35} cy={52} r={13} />
                      <circle cx={84} cy={52} r={13} />
                    </svg>
                  )}
                  {art[k] && ((I) => <I size={34} color="var(--ct)" style={{ alignSelf: 'center', display: 'block' }} aria-hidden />)(art[k]!)}
                  {k in CARD && !art[k] && (([I, t, s]) => (
                    <>
                      <Row g={6}>
                        <I size={15} color="var(--ct)" style={{ flex: 'none' }} aria-hidden />
                        <b style={{ fontWeight: 600 }}>{t}</b>
                      </Row>
                      <small>{s}</small>
                    </>
                  ))(CARD[k as keyof typeof CARD])}
                  {k === 'foot' && (now === 'zpat' ? <b style={{ color: 'var(--ci)', fontSize: 15 }}>Book it</b> : <span style={{ color: 'var(--ink2)' }}>14 Canal Street</span>)}
                </div>
              </div>
            ))}
          </div>
        </div>
        {eye && (
          <div key={now} aria-hidden style={{ position: 'absolute', inset: 9, pointerEvents: 'none' }}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="fadein" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
              <path d={eye.d} fill="none" stroke="var(--ink)" strokeWidth={26} strokeLinejoin="round" vectorEffect="non-scaling-stroke" strokeLinecap="round" opacity={0.17} />
            </svg>
            {/* The path shows where most eyes go, in order. */}
            {eye.stops.map(([x, y], i) => (
              <b key={i} className="fadein" style={{ position: 'absolute', left: `calc(${x}% - 13px)`, top: `calc(${y}% - 13px)`, width: 26, height: 26, borderRadius: '50%', background: 'var(--ink)', color: 'var(--bg)', fontSize: 14, lineHeight: '26px', textAlign: 'center', animationDelay: `${i * 130}ms`, animationFillMode: 'backwards' }}>
                {i + 1}
              </b>
            ))}
          </div>
        )}
        {plan.tall && (
          <Btn className="fadein" onClick={() => page.current!.scrollTo({ top: low ? 0 : 999, behavior: calm() ? 'instant' : 'smooth' })} style={{ position: 'absolute', right: 16, bottom: 16, minHeight: 34, padding: '0 12px', background: 'var(--ink)', color: 'var(--bg)', fontSize: 14 }}>
            {low ? <ArrowUp size={15} /> : <ArrowDown size={15} />} {low ? 'Back up' : 'Scroll the page'}
          </Btn>
        )}
      </div>
      <Tx s={14} style={{ minHeight: 38, color: 'var(--ink2)', textAlign: 'center' }}>
        {plan.use}
      </Tx>
    </Col>
  )
}
