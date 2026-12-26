import { useRef, useState } from 'react'
import { ArrowRight, Check, ChevronDown, Minus } from 'lucide-react'
import { Av, Btn, Col, Pic, Pick, Row, Tx, type SceneProps } from '../../ui/kit'
import { calm } from '../../lib'

const BLOCKS = [['Promise', 38], ['Benefits', 34], ['Praise', 22], ['Prices', 40], ['Compare', 28], ['Questions', 30], ['Free gift', 22], ['Last push', 24]] as const
const PLANS = [
  { n: 'Solo', p: 0, of: ['1 cafe', '5 people'] },
  { n: 'Team', p: 25, of: ['3 cafes', '40 people'] },
  { n: 'Chain', p: 60, of: ['Any number', 'Phone help'] },
]
const ROWS: [string, boolean, boolean, boolean][] = [['Free to start', true, true, true], ['Swap shifts by text', true, false, false], ['Spots double shifts', true, false, false], ['Works with no internet', false, true, true]]
const ASKED = [['Can I cancel any time?', 'Yes, with one click in Settings. You keep the plan until the month ends.'], ['Do my staff need an app?', 'No. They get their shifts by text and answer with yes or no.'], ['Can I bring my old rota?', 'Yes. Upload the spreadsheet and we turn it into your first week.']]
const CSS = `.la{display:grid;grid-template-columns:104px minmax(0,1fr);height:402px}
.la-m{display:flex;flex-direction:column;gap:5px;padding:12px 10px;background:color-mix(in oklab,var(--s2) 60%,var(--s1));border-right:1px solid var(--line)}
.la-m button{display:flex;align-items:center;padding:0 8px;border-radius:6px;background:var(--s3);font-size:13px;font-weight:550;color:var(--ink2);transition:background 180ms,color 180ms}
.la-m button[aria-current]{background:var(--c);color:var(--ci)}
.la-p{position:relative;overflow:auto;scrollbar-width:thin}
.la-p>section{padding:24px 22px;border-bottom:1px solid var(--line)}
.la h3{margin:0;font:700 21px/1.1 var(--display);letter-spacing:-.025em}
.la-b{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:92px;gap:10px;margin-top:14px}
.la-b>div{display:flex;flex-direction:column;justify-content:flex-end;gap:2px;padding:12px;border-radius:13px;background:var(--s2);font-size:14.5px;font-weight:650;line-height:1.2;overflow:hidden}
.la-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-top:14px}
.la-c{display:grid;grid-template-columns:minmax(0,1fr) 58px 58px 58px;align-items:center;font-size:14px}
.la-c>*{display:flex;align-items:center;justify-content:center;height:36px;border-top:1px solid var(--line)}
.la-c>:nth-child(4n+1){justify-content:flex-start}
@container stage (max-width:520px){.la{grid-template-columns:minmax(0,1fr);height:470px}.la-m{display:none}.la-p>section{padding:22px 14px}.la-c{grid-template-columns:minmax(0,1fr) 48px 48px 48px}.la-g{gap:6px}}`

export default function Landing(_: SceneProps) {
  const [year, setYear] = useState<'Monthly' | 'Yearly'>('Monthly')
  const [open, setOpen] = useState(0)
  const [plan, setPlan] = useState('')
  const [mail, setMail] = useState('')
  const [sent, setSent] = useState(false)
  const [at, setAt] = useState(0)
  const page = useRef<HTMLDivElement>(null)
  const parts = () => [...page.current!.querySelectorAll('section')]
  const to = (i: number) => page.current!.scrollTo({ top: parts()[i].offsetTop - 44, behavior: calm() ? 'instant' : 'smooth' })
  const seen = () => setAt(Math.max(0, page.current!.scrollTop + page.current!.clientHeight >= page.current!.scrollHeight - 4 ? 7 : parts().findLastIndex((s) => s.offsetTop - 130 <= page.current!.scrollTop)))
  const mark = (v: boolean, k: string) => <span key={k}>{v ? <Check size={17} strokeWidth={3} color="var(--ok)" aria-label="Yes" /> : <Minus size={16} color="var(--ink3)" aria-label="No" />}</span>
  return (
    <div className="win" style={{ width: 'min(100%, 590px)' }}>
      <style>{CSS}</style>
      <div className="la">
        <nav className="la-m" aria-label="Blocks of this page">{BLOCKS.map(([n, h], i) => <button key={n} type="button" aria-current={at === i || undefined} onClick={() => to(i)} style={{ flex: `${h} 0 0` }}>{n}</button>)}</nav>
        <div className="la-p" ref={page} onScroll={seen}>
          <Row g={14} p="0 14px" style={{ position: 'sticky', top: 0, zIndex: 2, height: 44, background: 'var(--s1)', borderBottom: '1px solid var(--line)', fontSize: 14, fontWeight: 550 }}>
            <b style={{ font: '750 18px/1 var(--display)', letterSpacing: '-.03em', marginRight: 'auto' }}>rota</b>
            {([['Why', 1], ['Prices', 3], ['Questions', 5]] as const).map(([t, i]) => <button key={t} type="button" onClick={() => to(i)} style={{ minHeight: 32 }}>{t}</button>)}
          </Row>
          <section style={{ paddingBottom: 16 }}>
            <Col g={12} a="flex-start">
              <div data-w="valueprop" data-at="tr" style={{ font: '700 30px/1.04 var(--display)', letterSpacing: '-.035em', maxWidth: 360 }}>Plan a week of cafe shifts in 10 minutes</div>
              <Tx s={15.5} style={{ color: 'var(--ink2)' }}>No spreadsheet. No group chat at midnight.</Tx>
              <Btn v="main" onClick={() => to(3)}>Start free <ArrowRight size={16} /></Btn>
              <span data-w="riskrev" data-at="r" style={{ fontSize: 14, color: 'var(--ink2)' }}>Free for 14 days. No card. Leave any time.</span>
            </Col>
            <Row data-w="logowall" data-at="t" j="space-between" g={10} style={{ marginTop: 22, padding: '10px 0', borderTop: '1px solid var(--line)', color: 'var(--ink3)', whiteSpace: 'nowrap', overflow: 'hidden' }}>
              <b style={{ font: '700 15px var(--display)' }}>Oat House</b><b style={{ font: '600 13px var(--mono)' }}>north/quay</b><b style={{ font: 'italic 700 16px Georgia, serif' }}>Little Owl</b><b className="hide-s" style={{ font: '800 14px var(--sans)' }}>FieldDay</b>
            </Row>
          </section>
          <section>
            <h3>What changes for you</h3>
            <div className="la-b" data-w="bento" data-at="tr">
              <div style={{ gridColumn: 'span 2', gridRow: 'span 2', position: 'relative', padding: 0 }}>
                <Col g={6} p="14px 14px 0" f={1}>{[[0, 2, 'Ana'], [1, 2, 'Theo'], [3, 1, 'Priya']].map(([s, w, n]) => <div key={n} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5 }}>{[0, 1, 2, 3].map((d) => <i key={d} style={{ height: 24, borderRadius: 5, background: d >= +s && d < +s + +w ? 'var(--c)' : 'var(--s3)', opacity: d >= +s && d < +s + +w ? 1 : 0.6 }} />)}</div>)}</Col>
                <Col g={1} p="0 14px 12px" data-w="benefit" data-at="r" style={{ alignSelf: 'flex-start' }}><b style={{ fontSize: 17, fontWeight: 650 }}>Nobody gets booked twice</b><Tx m s={13} style={{ fontWeight: 400 }}>because it checks for clashes</Tx></Col>
              </div>
              <div>Swap by text</div>
              <div style={{ background: 'var(--c)', color: 'var(--ci)' }}><b style={{ font: '700 25px/1 var(--display)' }}>4 h</b>saved a week</div>
              <div>Pay ready on Friday</div>
              <div style={{ gridColumn: 'span 2' }}>Your team sees next week by Sunday noon</div>
            </div>
          </section>
          <section data-w="testimonial" data-at="tr">
            <Row g={13} a="flex-start"><Av t="O" s={42} /><Col g={6}><Tx s={17} style={{ lineHeight: 1.35 }}>“Sunday night used to be two hours of rota. Now it is ten minutes and a cup of tea.”</Tx><Tx m s={14}>Odile Marsh, owner of Oat House</Tx></Col></Row>
          </section>
          <section>
            <Row j="space-between" wrap g={8}><h3>Prices</h3><Pick data-w="billing" data-at="l" v={year} set={setYear} of={{ Monthly: 'Monthly', Yearly: 'Yearly, save 20%' }} /></Row>
            <div className="la-g" data-w="pricing" data-at="bl">
              {PLANS.map((p) => {
                const best = p.n === 'Team'
                return (
                  <Col key={p.n} g={4} p="12px 10px" data-w={best ? 'featured' : undefined} data-at="t" style={{ borderRadius: 13, boxShadow: best ? 'inset 0 0 0 2.5px var(--c)' : 'inset 0 0 0 1px var(--line2)' }}>
                    <Tx b s={15}>{p.n}</Tx>
                    <b style={{ font: '700 27px/1.1 var(--display)', letterSpacing: '-.03em', fontVariantNumeric: 'tabular-nums' }}>${year === 'Yearly' ? p.p * 0.8 : p.p}</b>
                    <Tx m s={13} style={{ height: 36, lineHeight: 1.3 }}>{!p.p ? 'forever' : year === 'Yearly' ? `a month, $${p.p * 9.6} a year` : 'a month'}</Tx>
                    {p.of.map((t) => <Tx key={t} s={13.5} style={{ whiteSpace: 'nowrap' }}>{t}</Tx>)}
                    <Btn v={best ? 'main' : 'quiet'} onClick={() => setPlan(p.n)} style={{ minHeight: 36, padding: 0, marginTop: 6, fontSize: 14 }}>{plan === p.n ? <><Check size={16} /> Picked</> : 'Pick'}</Btn>
                  </Col>
                )
              })}
            </div>
            <Tx s={13.5} style={{ display: 'block', marginTop: 10, textAlign: 'center', color: 'var(--ct)', fontWeight: 600 }}>Most cafes pick Team</Tx>
          </section>
          <section>
            <h3>How we compare</h3>
            <div className="la-c" data-w="compare" data-at="tr" style={{ marginTop: 10 }}>
              <b /><b style={{ color: 'var(--ct)' }}>Rota</b><b style={{ fontWeight: 550 }}>Sheet</b><b style={{ fontWeight: 550 }}>Paper</b>
              {ROWS.flatMap(([t, ...v]) => [<span key={t}>{t}</span>, ...v.map((x, i) => mark(x, t + i))])}
            </div>
          </section>
          <section>
            <h3>Questions people ask</h3>
            <Col g={0} data-w="faq" data-at="tr" style={{ height: 194, marginTop: 8 }}>
              {ASKED.map(([q, a], i) => (
                <div key={q} style={{ borderTop: i ? '1px solid var(--line)' : 0 }}>
                  <button type="button" aria-expanded={open === i} onClick={() => setOpen(i)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', height: 44, fontWeight: 600, textAlign: 'left' }}>{q}<ChevronDown size={17} style={{ transition: 'transform 240ms var(--out)', transform: open === i ? 'rotate(180deg)' : 'none' }} /></button>
                  {open === i && <Tx className="fadein" style={{ display: 'block', height: 54, color: 'var(--ink2)' }}>{a}</Tx>}
                </div>
              ))}
            </Col>
          </section>
          <section data-w="leadmagnet" data-at="tr" style={{ background: 'color-mix(in oklab, var(--c) 9%, var(--s1))' }}>
            <Row g={14}>
              <Pic k={2} className="hide-s" style={{ width: 74, height: 92, flex: 'none' }} />
              <Col g={9} f={1}><h3>Free: a blank rota to print</h3><Row g={8}><div className="fieldbox" style={{ flex: 1, minWidth: 0 }}><input type="email" aria-label="Your email" placeholder="you@cafe.com" value={mail} onChange={(e) => (setMail(e.target.value), setSent(false))} /></div><Btn v="main" disabled={!mail.includes('@')} onClick={() => setSent(true)} style={{ width: 88, padding: 0 }}>{sent ? <Check size={18} /> : 'Send it'}</Btn></Row><Tx m s={13.5} role="status">{sent ? 'On its way. (Not really, this is practice.)' : 'We send it once, then a tip a month.'}</Tx></Col>
            </Row>
          </section>
          <section data-w="closing" data-at="tl" style={{ padding: '40px 20px', border: 0, textAlign: 'center' }}>
            <h3 style={{ fontSize: 25, marginBottom: 14 }}>Next Sunday could be free</h3>
            <Btn v="main" onClick={() => to(3)}>Start free <ArrowRight size={16} /></Btn>
          </section>
        </div>
      </div>
    </div>
  )
}
