import { useState } from 'react'
import { ArrowRight, Bell, Check, ChevronDown, Droplet, Plus, Sprout } from 'lucide-react'
import { Btn, Col, Phone, Pic, Pick, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'

type Step = 0 | 1 | 2 | 3 | 4
const STEPS = ['Welcome', 'One question', 'Reminders', 'First look', 'First jobs']
const CSS = `.on-l{display:grid;gap:4px;width:206px}
.on-l button{display:grid;grid-template-columns:30px 1fr;align-items:center;gap:11px;height:58px;padding:0 12px;border-radius:12px;text-align:left}
.on-l button:hover{background:var(--s2)}
.on-l button[aria-current]{background:var(--s1);box-shadow:0 0 0 1px var(--line),var(--lift)}
.on-n{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--s3);font-size:14px;font-weight:650}
.on-l button[aria-current] .on-n{background:var(--c);color:var(--ci)}
.on-o{display:flex;align-items:center;justify-content:space-between;height:42px;padding:0 13px;border-radius:10px;box-shadow:inset 0 0 0 1.5px var(--line2);font-size:14.5px;font-weight:550}
.on-o[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--c);color:var(--ct)}
.on-m{display:grid;grid-template-rows:0fr;opacity:0;transition:opacity 240ms}
.on-m[data-on]{opacity:1}
@container stage (max-width:520px){.on-l{display:none}}`

export default function Onboarding({ sel }: SceneProps) {
  const [at, setAt] = useState<Step>(0)
  const [many, setMany] = useState('')
  const [more, setMore] = useState(false)
  const [extra, setExtra] = useState<string[]>([])
  const [past, setPast] = useState<Record<number, 'Done' | 'Skipped'>>({})
  const [ask, setAsk] = useState(false)
  const [stop, setStop] = useState<0 | 1 | 2>(0)
  const [did, setDid] = useState<string[]>([])
  const [guest, setGuest] = useState(false)
  const next = (how: 'Done' | 'Skipped') => (setPast({ ...past, [at]: how }), setAsk(false), setStop(0), setAt(Math.min(4, at + 1) as Step))
  const jump = (n: Step) => (setAsk(false), setStop(0), setAt(n))
  const wet = did.includes('Water Fern')
  const alerts = past[2] === 'Done' || did.includes('Turn on reminders')
  const ticked = (j: string) => (j === 'Turn on reminders' ? alerts : did.includes(j))
  const setup = () => at !== 1 && at !== 2 && jump(1)
  useWhen(sel, { welcome: () => jump(0), guest: () => jump(0), wizard: setup, dots: setup, skip: setup, personal: () => jump(1), disclosure: () => jump(1), priming: () => jump(2), sample: () => at < 3 && jump(4), coach: () => jump(3), tour: () => jump(3), checklist: () => jump(4), aha: () => (jump(4), wet || setDid([...did, 'Water Fern'])) }, true)
  const plus = <Btn v="icon" aria-label="Add a plant" onClick={() => at === 4 && setDid([...new Set([...did, 'Add a plant'])])} style={{ position: 'relative', borderRadius: 99, background: 'var(--c)', color: 'var(--ci)', zIndex: at === 3 && !stop ? 2 : 0 }}><Plus size={20} /></Btn>
  const count = 1 + +did.includes('Add a plant')
  const lit = { position: 'absolute', borderRadius: 14, boxShadow: '0 0 0 600px rgba(8,10,14,.62)', pointerEvents: 'none', zIndex: 1 } as const
  return (
    <Row g={44} j="center" style={{ width: 'min(100%, 590px)' }}>
      <style>{CSS}</style>
      <div className="on-l">
        {STEPS.map((s, i) => (
          <button key={s} type="button" aria-current={i === at || undefined} onClick={() => jump(i as Step)}>
            <span className="on-n">{past[i] === 'Done' && i !== at ? <Check size={15} strokeWidth={3} /> : i + 1}</span>
            <span style={{ lineHeight: 1.2 }}><b style={{ fontWeight: 600 }}>{s}</b><Tx m s={13} style={{ display: 'block' }}>{past[i] ?? (i === at ? 'You are here' : 'Not yet')}</Tx></span>
          </button>
        ))}
      </div>
      <Col g={12} a="center">
        <div className="only-s"><Pick v={String(at + 1)} set={(v) => jump((+v - 1) as Step)} of={['1', '2', '3', '4', '5'] as const} /></div>
        <Phone>
          {at === 0 && (
            <Col data-w="welcome" data-at="tl" key="0" g={12} p="42px 20px 18px" style={{ height: '100%' }}>
              <Pic k={0} style={{ height: 128, borderRadius: 16 }} />
              <Row g={6}><Sprout size={19} color="var(--ct)" /><Tx b s={15}>Sprout</Tx></Row>
              <div style={{ font: '700 26px/1.08 var(--display)', letterSpacing: '-.03em' }}>Keep your plants alive</div>
              <Col g={6} style={{ marginTop: 'auto' }}>
                <Btn v="main" onClick={() => next('Done')}>Get started</Btn>
                <Btn v="ghost" data-w="guest" data-at="tr" onClick={() => (setGuest(true), setPast({ 0: 'Done', 1: 'Skipped', 2: 'Skipped' }), setAt(3))} style={{ fontSize: 14 }}>Try it without an account</Btn>
              </Col>
            </Col>
          )}
          {(at === 1 || at === 2) && (
            <Col data-w="wizard" data-at="tl" key="1" g={11} p="18px 18px 14px" style={{ height: '100%' }}>
              <Row j="space-between" style={{ height: 30 }}>
                <Row g={6} data-w="dots" data-at="r">{[1, 2].map((n) => <i key={n} style={{ width: 24, height: 8, borderRadius: 9, transformOrigin: n === 1 ? '0 50%' : '100% 50%', background: n === at ? 'var(--c)' : 'var(--s3)' }} />)}</Row>
                <button type="button" data-w="skip" data-at="r" onClick={() => next('Skipped')} style={{ minHeight: 30, fontSize: 14.5, fontWeight: 600, color: 'var(--ink2)' }}>Skip</button>
              </Row>
              {at === 1 ? (
                <>
                  <Col g={9} data-w="personal" data-at="r">
                    <div style={{ font: '700 21px/1.12 var(--display)', letterSpacing: '-.02em' }}>How many plants do you have?</div>
                    {['1 to 3', '4 to 10', 'It is a jungle'].map((t) => <button key={t} type="button" className="on-o" aria-pressed={many === t} onClick={() => setMany(t)}>{t}{many === t && <Check size={17} strokeWidth={3} />}</button>)}
                  </Col>
                  <Col g={6} data-w="disclosure" data-at="r">
                    <button type="button" aria-expanded={more} onClick={() => setMore(!more)} style={{ display: 'flex', alignItems: 'center', gap: 5, minHeight: 30, fontSize: 14, fontWeight: 600, color: 'var(--ct)' }}><ChevronDown size={16} style={{ transition: 'transform 220ms var(--out)', transform: more ? 'rotate(180deg)' : 'none' }} /> More options</button>
                    <Row g={6} style={{ height: 32, opacity: more ? 1 : 0, transform: more ? 'none' : 'translateY(-6px)', transition: 'opacity 220ms, transform 220ms var(--out)', visibility: more ? 'visible' : 'hidden' }}>{['I have pets', 'Low light'].map((t) => <button key={t} type="button" className="chip" aria-pressed={extra.includes(t)} onClick={() => setExtra(extra.includes(t) ? extra.filter((x) => x !== t) : [...extra, t])} style={{ padding: '0 10px', fontSize: 13.5 }}>{t}</button>)}</Row>
                  </Col>
                </>
              ) : (
                <Col data-w="priming" data-at="r" g={11} a="center" style={{ textAlign: 'center', paddingTop: 18 }}>
                  <div style={{ display: 'grid', placeItems: 'center', width: 78, height: 78, borderRadius: 24, background: 'color-mix(in oklab, var(--c) 15%, var(--s1))', color: 'var(--ct)' }}><Bell size={34} /></div>
                  <div style={{ font: '700 21px/1.12 var(--display)', letterSpacing: '-.02em' }}>We tell you when a plant is thirsty</div>
                  <Tx style={{ color: 'var(--ink2)' }}>About 2 short messages a week. Nothing else, ever.</Tx>
                </Col>
              )}
              <Btn v="main" disabled={at === 1 && !many} onClick={() => (at === 1 ? next('Done') : setAsk(true))} style={{ marginTop: 'auto' }}>{at === 1 ? 'Next' : 'Turn on reminders'}</Btn>
              {ask && (
                <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'rgba(8,10,14,.5)', animation: 'fade 160ms' }}>
                  <Col g={0} className="fadein" style={{ width: 196, borderRadius: 16, background: 'var(--s1)', textAlign: 'center', overflow: 'hidden' }}>
                    <Tx style={{ padding: '15px 14px 13px' }}><b>Sprout wants to send you notifications</b></Tx>
                    <Row g={0} style={{ borderTop: '1px solid var(--line2)' }}>{(['No', 'Allow'] as const).map((t) => <button key={t} type="button" onClick={() => next(t === 'No' ? 'Skipped' : 'Done')} style={{ flex: 1, height: 42, color: 'var(--ct)', fontWeight: t === 'No' ? 500 : 700, borderLeft: t === 'No' ? 0 : '1px solid var(--line2)' }}>{t}</button>)}</Row>
                  </Col>
                </div>
              )}
            </Col>
          )}
          {at > 2 && (
            <Col key="3" g={11} p="18px 16px 14px" style={{ position: 'relative', height: '100%' }}>
              <Row j="space-between"><div><Tx m s={13} style={{ display: 'block' }}>{guest ? 'Guest' : 'Hello'}{many === 'It is a jungle' ? ', jungle keeper' : ''}</Tx><b style={{ font: '700 21px/1.1 var(--display)', letterSpacing: '-.02em' }}>{count} {count === 1 ? 'plant' : 'plants'}</b></div>{plus}</Row>
              <div data-w="sample" data-at="bl" style={{ position: 'relative', borderRadius: 14, background: 'var(--s2)', padding: 8, zIndex: at === 3 && stop === 1 ? 2 : 0 }}>
                <Row g={10}>
                  <Pic k={1} style={{ width: 52, height: 54, flex: 'none' }} />
                  <Col g={0} f={1}><Tx b s={15}>Fern</Tx><Tx m s={13}>Example</Tx><Tx s={13} style={{ color: wet ? 'var(--ok)' : 'var(--ink2)' }}>{wet ? 'Happy' : 'Thirsty today'}</Tx></Col>
                  <Btn v="icon" aria-label="Water Fern" onClick={() => at === 4 && setDid([...new Set([...did, 'Water Fern'])])} style={{ background: wet ? 'var(--c)' : 'var(--s1)', color: wet ? 'var(--ci)' : 'var(--ct)' }}><Droplet size={18} fill={wet ? 'currentColor' : 'none'} /></Btn>
                </Row>
              </div>
              {at === 3 && stop < 2 && (
                <>
                  <i style={{ ...lit, ...(stop ? { left: 12, right: 12, top: 65, height: 78 } : { right: 11, top: 14, width: 48, height: 48, borderRadius: 99 }) }} />
                  <Col data-w="coach" data-at="tl" key={stop} g={9} p={14} className="fadein" style={{ position: 'absolute', zIndex: 3, left: 16, right: 16, top: stop ? 156 : 76, borderRadius: 14, background: 'var(--s1)' }}>
                    <i style={{ position: 'absolute', top: -6, right: stop ? 24 : 14, width: 13, height: 13, rotate: '45deg', background: 'var(--s1)' }} />
                    <Tx b s={16}>{stop ? 'Press the drop when you water' : 'Add your first plant here'}</Tx>
                    <Tx s={14} style={{ color: 'var(--ink2)' }}>{stop ? 'We work out the next time for you.' : 'Take a photo. We find its name.'}</Tx>
                    <Row j="space-between" data-w="tour" data-at="b"><Tx m s={13.5}>{stop + 1} of 2</Tx><Btn v="main" onClick={() => (stop ? next('Done') : setStop(1))} style={{ minHeight: 34, padding: '0 13px', fontSize: 14 }}>{stop ? 'Done' : 'Next'} <ArrowRight size={15} /></Btn></Row>
                  </Col>
                </>
              )}
              {at === 4 && (
                <Col data-w="checklist" data-at="r" g={2} style={{ padding: '10px 12px', borderRadius: 14, boxShadow: 'inset 0 0 0 1px var(--line2)' }}>
                  <Row j="space-between" style={{ height: 26 }}><Tx b>First jobs</Tx><Tx m s={13.5}>{['Water Fern', 'Turn on reminders', 'Add a plant'].filter(ticked).length} of 3</Tx></Row>
                  {['Water Fern', 'Turn on reminders', 'Add a plant'].map((j) => <button key={j} type="button" aria-pressed={ticked(j)} onClick={() => setDid([...new Set([...did, j])])} style={{ display: 'flex', alignItems: 'center', gap: 9, height: 34, fontSize: 14.5, color: ticked(j) ? 'var(--ink3)' : 'var(--ink)' }}><i style={{ display: 'grid', placeItems: 'center', width: 20, height: 20, borderRadius: 99, background: ticked(j) ? 'var(--ok)' : 'none', color: 'var(--s1)', boxShadow: ticked(j) ? 'none' : 'inset 0 0 0 1.5px var(--ink3)' }}>{ticked(j) && <Check size={13} strokeWidth={3.5} />}</i>{j}</button>)}
                </Col>
              )}
              {at === 4 && wet && <Col data-w="aha" data-at="tr" className="fadein" g={2} p="11px 14px" style={{ marginTop: 'auto', borderRadius: 14, background: 'var(--c)', color: 'var(--ci)' }}><b style={{ font: '700 18px/1.15 var(--display)' }}>Safe for 6 days</b><span style={{ fontSize: 14 }}>Next drink: Friday.</span></Col>}
            </Col>
          )}
        </Phone>
      </Col>
    </Row>
  )
}
