import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { ChevronDown, Pointer } from 'lucide-react'
import { Av, Btn, Col, Pic, Row, Tx, Win, useWhen, type SceneProps } from '../../ui/kit'
import { calm } from '../../lib'

/* --x and --y say where the pointer is inside a tile, from 0 to 1. Only the inside moves, so the tile never slips away from the pointer. */
const CSS = `
.ho { position: relative; --x: .85; --y: .15; touch-action: pan-y; -webkit-user-select: none; user-select: none; }
.ho-t { height: 126px; border-radius: 12px; }
.ho-in { height: 100%; border-radius: 12px; overflow: hidden; background: color-mix(in oklab, var(--c) 9%, var(--s1)); box-shadow: 0 0 0 1px var(--line), 0 2px 5px -2px rgba(0,0,0,.2); display: grid; place-items: center; transition: transform 420ms var(--out); }
.ho-in svg.pot { width: 74px; height: 82px; }
.ho-sh { position: absolute; inset: 8px 8px 0; border-radius: 12px; box-shadow: 0 20px 26px -8px rgba(0,0,0,.42); opacity: 0; transition: opacity 260ms; }
.ho-name { position: absolute; left: 10px; bottom: 7px; font-size: 13px; font-weight: 600; }
.ho[data-hot] .tilt { transform: perspective(520px) rotateX(calc((.5 - var(--y)) * 22deg)) rotateY(calc((var(--x) - .5) * 22deg)); transition-duration: 130ms; }
.ho[data-hot] .lift { transform: translateY(-9px); transition-duration: 220ms; }
.ho[data-hot] .ho-sh { opacity: 1; }
.ho-cap { position: absolute; inset: auto 0 0; padding: 8px 10px 9px; background: var(--ink); color: var(--bg); font-size: 13px; line-height: 1.3; font-weight: 600; transform: translateY(101%); transition: transform 300ms var(--out); }
.ho[data-hot] .ho-cap { transform: none; }
.ho-zoom { position: absolute; inset: 0; border-radius: 0; transition: transform 700ms var(--out); }
.ho[data-hot] .ho-zoom { transform: scale(1.14); }
.ho-line { position: absolute; left: 0; right: 0; bottom: 1px; height: 2px; border-radius: 2px; background: var(--c); transform: scaleX(0); transform-origin: 100% 50%; transition: transform 260ms var(--out); }
.ho[data-hot] .ho-line { transform: none; transform-origin: 0 50%; }
.ho-pop { position: absolute; z-index: 5; opacity: 0; visibility: hidden; transform: translateY(-5px); transition: opacity 140ms, transform 200ms var(--out), visibility 0s 140ms; }
.ho[data-hot] .ho-pop { opacity: 1; visibility: visible; transform: none; transition-delay: 380ms, 380ms, 380ms; }
.ho[data-hot] .ho-wait { transform: none; transform-origin: 0 50%; transition: transform 380ms linear; }
.ho-spot { position: absolute; left: -130px; top: -130px; width: 260px; height: 260px; border-radius: 50%; background: radial-gradient(circle, rgba(255,190,130,.5), rgba(255,170,110,0) 68%); opacity: 0; transform: translate(calc(var(--x) * var(--w)), calc(var(--y) * var(--h))); transition: opacity 300ms; }
.ho[data-hot] .ho-spot { opacity: 1; }
.ho-mag { transition: transform 420ms var(--spring); }
.ho[data-hot] .ho-mag { transform: translate(calc((var(--x) - .5) * 26px), calc((var(--y) - .5) * 22px)); transition: transform 110ms ease-out; }
.ho-cur { position: absolute; left: -29px; top: -29px; width: 58px; height: 58px; transform: translate(calc(var(--x) * var(--w)), calc(var(--y) * var(--h))); pointer-events: none; }
.ho-cur b { display: grid; place-items: center; height: 100%; border-radius: 50%; background: var(--c); color: var(--ci); font-size: 14px; opacity: 0; transform: scale(.3); transition: transform 260ms var(--out), opacity 160ms; }
.ho[data-hot] .ho-cur b { opacity: 1; transform: none; }
.ho-hand { position: absolute; left: calc(50% - 11px); top: calc(100% - 13px); opacity: 0; transform: translateY(8px); transition: opacity 160ms, transform 240ms var(--out); pointer-events: none; }
.ho[data-hot] .ho-hand { opacity: 1; transform: none; }
.ho-dot { position: absolute; left: -7px; top: -7px; width: 14px; height: 14px; border-radius: 50%; opacity: 0; pointer-events: none; }
@container stage (max-width: 520px) { .ho-t { height: 104px; } .ho-p { height: 92px !important; } .ho-in svg.pot { height: 72px; } }
@media (hover: hover) { .ho-none { cursor: none; } }`
const POTS = ['M26 8h22l-3 13c14 8 17 22 14 34-2 11-9 17-22 17S17 66 15 55c-3-12 0-26 14-34z', 'M14 18h40v42q0 10-10 10H24q-10 0-10-10zM54 28h6q9 0 9 11t-9 11h-6', 'M7 32h60c0 22-12 32-20 34v6H27v-6C19 64 7 54 7 32z']
const Pot = ({ n }: { n: number }) => (
  <svg className="pot" viewBox="0 0 76 80" aria-hidden>
    <path d={POTS[n]} fill={n === 1 ? 'none' : 'var(--c)'} stroke={n === 1 ? 'var(--ct)' : 'none'} strokeWidth={7} />
    {n === 1 && <path d="M14 18h40v42q0 10-10 10H24q-10 0-10-10z" fill="var(--ct)" />}
    <path d={['M15 46c12 6 32 6 44 0l1 8c-12 7-34 7-46 0z', 'M14 34h40v9H14z', 'M8 40h58l-3 9H11z'][n]} fill="color-mix(in oklab, var(--c) 35%, white)" />
  </svg>
)
const GLAZE = ['#c2541c', '#e0a43a', '#4f7d5c', '#3c6e91', '#8c4a6e']

export default function Hover({ sel }: SceneProps) {
  const [hot, setHot] = useState<string | null>(null)
  const mouse = useRef(false)
  const box = useRef<HTMLDivElement>(null)
  const last = useRef([0, 0, 0])
  const [can] = useState(() => matchMedia('(hover: hover)').matches)
  // Picked from the list, with no mouse here: show the effect as if the pointer were on it.
  useWhen(sel, Object.fromEntries(['tilt', 'lift', 'revealx', 'imgzoom', 'underline', 'intent', 'hovercard', 'spotlight', 'magnetic', 'cursor', 'trail', 'pointer'].map((k) => [k, () => mouse.current || setHot(k)])))
  useEffect(() => {
    const el = box.current!
    const size = () => el.querySelectorAll<HTMLElement>('[data-size]').forEach((q) => (q.style.setProperty('--w', q.offsetWidth + 'px'), q.style.setProperty('--h', q.offsetHeight + 'px')))
    size()
    const ro = new ResizeObserver(size)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const dot = (el: HTMLElement, x: number, y: number) => {
    const all = el.querySelectorAll<HTMLElement>('.ho-dot')
    const d = all[last.current[2]++ % all.length]
    const at = `translate(${x}px, ${y}px)`
    d.style.background = GLAZE[last.current[2] % 5]
    d.animate([{ opacity: 1, transform: at + ' scale(1)' }, { opacity: 0, transform: at + ' scale(.2)' }], { duration: calm() ? 200 : 700, easing: 'ease-out' })
  }
  const track = (id: string) => (e: PointerEvent<HTMLElement>) => {
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const [x, y] = [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]
    el.style.setProperty('--x', x.toFixed(3))
    el.style.setProperty('--y', y.toFixed(3))
    if ((e.type === 'pointerdown' || e.pointerType === 'mouse') && (e.target as Element).closest('.ho') === el) setHot(id)
    if (id !== 'trail') return
    const [px, py] = [x * el.offsetWidth, y * el.offsetHeight]
    if (e.type === 'pointerdown') for (let i = 0; i < 6; i++) dot(el, px + Math.cos(i * 1.05) * 24, py + Math.sin(i * 1.05) * 14)
    else if (Math.hypot(px - last.current[0], py - last.current[1]) > 13) (dot(el, px, py), (last.current[0] = px), (last.current[1] = py))
  }
  /** A mouse turns an effect on by being there. A finger turns it on with a press, and it stays until the next press. */
  const on = (id: string, at?: string) => ({
    'data-w': id,
    'data-at': at,
    'data-hot': hot === id || (id === 'spotlight' && hot === 'magnetic') ? '' : undefined,
    onPointerEnter: (e: PointerEvent<HTMLElement>) => e.pointerType === 'mouse' && track(id)(e),
    onPointerLeave: (e: PointerEvent<HTMLElement>) => e.pointerType === 'mouse' && setHot((h) => (h === id ? null : h)),
    onPointerMove: track(id),
    onPointerDown: track(id),
  })
  const tile = (id: string, at: string, body: ReactNode) => <div className="ho ho-t" {...on(id, at)}>{body}</div>
  return (
    <div ref={box} onPointerEnter={(e) => e.pointerType === 'mouse' && ((mouse.current = true), setHot(null))} onPointerLeave={() => (mouse.current = false)} style={{ width: 'min(100%, 600px)' }}>
      <style>{CSS}</style>
      <Win bar={false} style={{ overflow: 'visible' }}>
        <Row g={20} p="9px 16px" style={{ borderBottom: '1px solid var(--line)', fontSize: 15 }}>
          <b style={{ font: '700 18px/1 var(--display)', marginRight: 'auto' }}>Kiln</b>
          <span className="ho" {...on('intent', 'l')} style={{ padding: '6px 0', cursor: 'default' }}>
            <Row g={4}>Shop <ChevronDown size={15} aria-hidden /></Row>
            <i className="ho-line ho-wait" />
            <span className="ho-pop" style={{ left: -12, top: 36, width: 128, padding: 6, borderRadius: 10, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line), var(--lift)' }}>
              {['Vases', 'Mugs', 'Bowls'].map((t) => <span key={t} style={{ display: 'block', padding: '5px 9px' }}>{t}</span>)}
            </span>
          </span>
          <span className="ho" {...on('underline', 'b')} style={{ padding: '6px 0', cursor: 'pointer' }}>Classes<i className="ho-line" /></span>
        </Row>
        <Col g={12} p="14px 16px 14px">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(124px, 1fr))', gap: 12 }}>
            {tile('tilt', 'tl', <div className="ho-in tilt"><Pot n={0} /></div>)}
            {tile('lift', 'tl', <><i className="ho-sh" /><div className="ho-in lift"><Pot n={1} /></div></>)}
            {tile('revealx', 'tl', <div className="ho-in" style={{ position: 'relative' }}><Pot n={2} /><div className="ho-cap">Salad bowl, $46<br />3 left</div></div>)}
            {tile('imgzoom', 'tl', <div className="ho-in" style={{ position: 'relative' }}><Pic k={1} className="ho-zoom" /></div>)}
          </div>
          <Row wrap g={12} a="stretch">
            <div className="ho ho-p" data-size="" {...on('spotlight', 'tl')} style={{ flex: '1 1 250px', height: 112, borderRadius: 12, overflow: 'hidden', background: '#1d1714', color: '#f6ece2' }}>
              <i className="ho-spot" />
              <Row j="space-between" p="0 0 0 16px" style={{ position: 'relative', height: '100%' }}>
                <Col g={3}>
                  <Tx b s={18}>Night firing</Tx>
                  <Tx s={14} style={{ color: '#cdbdb0' }}>Friday at 9</Tx>
                </Col>
                <div className="ho" {...on('magnetic', 'r')} style={{ padding: '30px 24px' }}>
                  <div className="ho-mag"><Btn v="main">Book</Btn></div>
                </div>
              </Row>
            </div>
            <div className="ho ho-p ho-none" data-size="" {...on('cursor', 'tr')} style={{ flex: '1 1 200px', height: 112, borderRadius: 12, overflow: 'hidden' }}>
              <Pic k={3} style={{ height: '100%', borderRadius: 0 }} />
              <span className="ho-cur"><b>View</b></span>
            </div>
          </Row>
          <Row wrap g={12} a="stretch">
            <div className="ho" {...on('trail', 'l')} style={{ flex: '1 1 250px', height: 48, borderRadius: 12, background: 'var(--s2)', overflow: 'hidden' }}>
              <Tx s={14} style={{ position: 'absolute', left: 16, top: 14, color: 'var(--ink2)' }}>Try our glaze colors</Tx>
              {Array.from({ length: 22 }, (_, i) => <i key={i} className="ho-dot" />)}
            </div>
            <Row g={16} j="space-between" style={{ flex: '1 1 200px' }}>
              <span className="ho" {...on('hovercard', 't')} style={{ fontSize: 15, fontWeight: 600, textDecoration: 'underline', textDecorationStyle: 'dotted', textUnderlineOffset: 4 }}>
                Ana Ruiz
                <span className="ho-pop" style={{ left: -8, bottom: 30, width: 186, padding: 12, borderRadius: 12, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line), var(--lift)', fontWeight: 400 }}>
                  <Row g={10}><Av t="A" /><Col g={0}><Tx b>Ana Ruiz</Tx><Tx s={13} m>Potter, 12 years</Tx></Col></Row>
                </span>
              </span>
              <span className="ho" {...on('pointer', 'r')}>
                <Btn onClick={() => setHot('pointer')}>Gift card</Btn>
                <Pointer className="ho-hand" size={23} fill="var(--s1)" aria-hidden />
              </span>
            </Row>
          </Row>
        </Col>
        <Row data-w="hovermedia" data-at="r" g={8} wrap p="8px 16px" style={{ borderTop: '1px solid var(--line)', fontSize: 13.5 } as CSSProperties}>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 13 }}>@media (hover: hover)</span>
          <span style={{ color: can ? 'var(--ok)' : 'var(--ink2)', fontWeight: 600 }}>{can ? 'Yes, this device can hover' : 'No hover here, so press the tiles'}</span>
        </Row>
      </Win>
    </div>
  )
}
