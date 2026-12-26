import { useState } from 'react'
import { ArrowLeft, Check, Minus, Plus, ShoppingBag, X } from 'lucide-react'
import { Btn, Col, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'

const COLORS = { Clay: '#bb6a48', Moss: '#6d8250', Ink: '#46536a' }
type Color = keyof typeof COLORS
const SHOES: { n: string; p: number; was?: number; c: Color; boot?: boolean }[] = [{ n: 'Mill', p: 96, was: 120, c: 'Clay' }, { n: 'Harbor', p: 110, c: 'Ink' }, { n: 'Quarry', p: 148, c: 'Moss', boot: true }, { n: 'Lane', p: 84, c: 'Moss' }, { n: 'Fell', p: 162, was: 180, c: 'Clay', boot: true }, { n: 'Ferry', p: 90, c: 'Ink' }]
const LEFT: Record<number, number> = { 39: 8, 40: 6, 41: 3, 42: 0, 43: 12, 44: 2 }
type Item = { id: string; t: string; sub: string; p: number; n: number; c?: Color; boot?: boolean }
const Shoe = ({ c, boot, lined, s }: { c: Color; boot?: boolean; lined?: boolean; s?: React.CSSProperties }) => (
  <svg viewBox="0 0 120 72" aria-hidden style={{ display: 'block', width: '100%', ...s }}>
    <path d={boot ? 'M24 7 H52 L53 27 C64 34 92 33 102 47 V53 H22 C20 38 25 24 24 7Z' : 'M15 53 C13 40 17 27 21 21 C29 25 37 24 42 19 C50 29 60 33 72 35 C88 37 102 40 104 53Z'} fill={COLORS[c]} style={{ transition: 'fill 200ms' }} />
    <path d={boot ? 'M54 28 L46 33 M61 32 L52 38 M69 34 L60 41' : 'M47 24 L40 31 M54 29 L47 36 M62 32 L55 39'} stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".85" />
    {lined && <path d={boot ? 'M22 9 Q38 1 54 9' : 'M20 23 Q31 30 43 20'} stroke="#f3e7d3" strokeWidth="7" strokeLinecap="round" fill="none" />}
    <path d="M12 52 H106 Q109 63 99 63 H19 Q10 63 12 52Z" fill="#efe6d8" stroke="rgba(0,0,0,.14)" />
  </svg>
)
const money = (n: number) => '$' + (n % 1 ? n.toFixed(2) : n)
const CSS = `.st{position:relative;height:376px;overflow:hidden}
.st-l{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 14px;padding:16px 18px}
.st-l button{display:grid;gap:3px;text-align:left}
.st-i{display:grid;place-items:center;border-radius:12px;background:var(--s2);padding:10px 16px}
.st-l .st-i{height:112px}
.st-l button:hover .st-i{background:var(--s3)}
.st-d{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.12fr);gap:22px;padding:14px 18px}
.st-z{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
.st-z button{height:38px;border-radius:9px;box-shadow:inset 0 0 0 1.5px var(--line2);font-weight:600;font-size:14.5px}
.st-z button:hover{background:var(--s2)}
.st-z [aria-pressed=true]{box-shadow:inset 0 0 0 2.5px var(--c);color:var(--ct)}
.st-z [aria-disabled]{color:var(--ink3);background:linear-gradient(to top right,transparent 48.5%,var(--line2) 49%,var(--line2) 51%,transparent 51.5%);cursor:not-allowed}
@container stage (max-width:520px){.st{height:516px}.st-l .st-i{height:104px}.st-l{grid-template-columns:repeat(2,minmax(0,1fr));padding:14px}.st-d{grid-template-columns:minmax(0,1fr);gap:10px;padding:10px 14px}.st-d .st-i{height:132px!important}.st-d .st-i svg{width:56%!important}}`

export default function Store({ sel }: SceneProps) {
  const [view, setView] = useState<'all' | 'one'>('one')
  const [which, setWhich] = useState(0)
  const [color, setColor] = useState<Color>('Clay')
  const [size, setSize] = useState(0)
  const [lined, setLined] = useState(false)
  const [note, setNote] = useState('')
  const [open, setOpen] = useState(false)
  const [cart, setCart] = useState<Item[]>([])
  const [code, setCode] = useState('')
  const [off, setOff] = useState<0 | 1 | -1>(0)
  const [paid, setPaid] = useState(false)
  const shoe = SHOES[which]
  const price = shoe.p + (lined ? 18 : 0)
  const sku = `${shoe.n.slice(0, 3)}-${color.slice(0, 3)}`.toUpperCase()
  const put = (x: Omit<Item, 'n'>) => (setPaid(false), setCart((l) => (l.some((i) => i.id === x.id) ? l.map((i) => (i.id === x.id ? { ...i, n: i.n + 1 } : i)) : [x, ...l].slice(0, 6) as Item[]).map((i) => ({ ...i, n: i.n ?? 1 }))))
  const add = (s = size) => (put({ id: `${sku}-${s}${lined ? '-L' : ''}`, t: shoe.n + (lined ? ', lined' : ''), sub: `${color}, ${s}`, p: price, c: color, boot: shoe.boot }), setOpen(true))
  const step = (id: string, by: number) => setCart((l) => l.map((i) => (i.id === id ? { ...i, n: i.n + by } : i)).filter((i) => i.n > 0))
  const full = () => (cart.length ? setOpen(true) : add(size || 41))
  const page = () => (setOpen(false), setView('one'))
  useWhen(sel, { listing: () => (setOpen(false), setView('all')), detail: page, swatch: page, variantpick: page, soldout: page, sku: page, upsell: page, addcart: page, compareat: () => (page(), shoe.was || setWhich(0)), stock: () => (page(), setSize(41), setNote('')), cart: full, lineitem: full, freeship: full, promo: full, crosssell: full }, true)
  const sum = cart.reduce((s, i) => s + i.p * i.n, 0)
  const cut = off === 1 ? Math.round(sum * 10) / 100 : 0
  const count = cart.reduce((s, i) => s + i.n, 0)
  const socks = cart.some((i) => i.id === 'SOCK')
  const few = size && LEFT[size] < 5
  return (
    <div className="win" style={{ width: 'min(100%, 590px)' }}>
      <style>{CSS}</style>
      <div className="st">
        <Row g={16} p="0 18px" style={{ height: 50, borderBottom: '1px solid var(--line)' }}>
          <b style={{ font: '750 20px/1 var(--display)', letterSpacing: '-.04em' }}>cobble</b>
          <button type="button" onClick={() => setView('all')} style={{ display: 'flex', alignItems: 'center', gap: 5, minHeight: 32, fontSize: 14.5, fontWeight: 550 }}>{view === 'one' && <ArrowLeft size={15} />}All shoes</button>
          <button type="button" aria-label={`Cart, ${count} items`} onClick={() => setOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: 7, minHeight: 34, marginLeft: 'auto', fontSize: 14.5, fontWeight: 600 }}><ShoppingBag size={18} /> Cart {count}</button>
        </Row>
        {view === 'all' ? (
          <div className="st-l" data-w="listing" data-at="tl">
            {SHOES.map((s, i) => (
              <button key={s.n} type="button" onClick={() => (setWhich(i), setColor(s.c), setSize(0), setLined(false), setNote(''), setView('one'))}>
                <span className="st-i"><Shoe c={s.c} boot={s.boot} s={{ maxWidth: 122 }} /></span>
                <Row j="space-between" style={{ fontSize: 14.5 }}><b style={{ fontWeight: 600 }}>{s.n}</b><span>{s.was && <s style={{ color: 'var(--ink3)', marginRight: 5 }}>${s.was}</s>}${s.p}</span></Row>
              </button>
            ))}
          </div>
        ) : (
          <div className="st-d" data-w="detail" data-at="bl">
            <Col g={8}>
              <div className="st-i" style={{ height: 256 }}><Shoe c={color} boot={shoe.boot} lined={lined} /></div>
              <span data-w="sku" data-at="r" style={{ alignSelf: 'flex-start', font: '500 13px/1.4 var(--mono)', color: 'var(--ink3)' }}>{sku}{size ? '-' + size : ''}{lined ? '-L' : ''}</span>
            </Col>
            <Col g={11}>
              <Row j="space-between" a="baseline">
                <b style={{ font: '700 25px/1.1 var(--display)', letterSpacing: '-.03em' }}>{shoe.n}</b>
                <Row g={8} a="baseline" style={{ fontVariantNumeric: 'tabular-nums' }}>{shoe.was && <s data-w="compareat" data-at="l" style={{ fontSize: 16, color: 'var(--ink3)' }}>${shoe.was + (lined ? 18 : 0)}</s>}<b style={{ fontSize: 21, fontWeight: 700 }}>${price}</b></Row>
              </Row>
              <Row g={9}>
                {(Object.keys(COLORS) as Color[]).map((c) => <button key={c} type="button" data-w={c === 'Clay' ? 'swatch' : undefined} data-at="l" aria-label={c} aria-pressed={c === color} onClick={() => setColor(c)} style={{ width: 30, height: 30, borderRadius: 99, background: COLORS[c], boxShadow: c === color ? '0 0 0 3px var(--s1), 0 0 0 5px var(--c)' : 'inset 0 0 0 1px rgba(0,0,0,.2)' }} />)}
                <Tx s={14.5} style={{ marginLeft: 4 }}>{color}</Tx>
              </Row>
              <div className="st-z" data-w="variantpick" data-at="tr" role="group" aria-label="Size">
                {Object.keys(LEFT).map(Number).map((z) => <button key={z} type="button" data-w={LEFT[z] ? undefined : 'soldout'} data-at="t" aria-pressed={z === size} aria-disabled={!LEFT[z] || undefined} onClick={() => (LEFT[z] ? (setSize(z), setNote('')) : setNote('42 is sold out. Back in May.'))}>{z}</button>)}
              </div>
              <div style={{ height: 20, marginTop: -4 }}>{note ? <Tx s={14} role="status" style={{ color: 'var(--ink2)' }}>{note}</Tx> : few ? <span data-w="stock" data-at="r" className="fadein" style={{ display: 'inline-block', fontSize: 14, fontWeight: 600, color: 'var(--bad)' }}>Only {LEFT[size]} left in {size}</span> : size ? <Tx s={14} style={{ color: 'var(--ok)', fontWeight: 600 }}>In stock</Tx> : <Tx m>Runs true to size</Tx>}</div>
              <button type="button" role="checkbox" aria-checked={lined} data-w="upsell" data-at="r" onClick={() => setLined(!lined)} style={{ display: 'flex', alignItems: 'center', gap: 11, minHeight: 56, padding: '0 14px', borderRadius: 11, textAlign: 'left', background: lined ? 'color-mix(in oklab, var(--c) 11%, var(--s1))' : 'none', boxShadow: `inset 0 0 0 ${lined ? '2px var(--c)' : '1.5px var(--line2)'}` }}>
                <i style={{ display: 'grid', placeItems: 'center', flex: 'none', width: 20, height: 20, borderRadius: 6, background: lined ? 'var(--c)' : 'none', color: 'var(--ci)', boxShadow: lined ? 'none' : 'inset 0 0 0 1.5px var(--ink3)' }}>{lined && <Check size={14} strokeWidth={3} />}</i>
                <span style={{ lineHeight: 1.25, fontSize: 14.5 }}><b style={{ fontWeight: 600 }}>Make it the lined one</b><Tx m s={13} style={{ display: 'block' }}>Warm wool inside, $18 more</Tx></span>
              </button>
              <Btn v={size ? 'main' : 'quiet'} data-w="addcart" data-at="br" disabled={!size} onClick={() => add()} style={{ minHeight: 46, opacity: 1, color: size ? undefined : 'var(--ink3)' }}>{size ? `Add to cart, $${price}` : 'Pick a size'}</Btn>
            </Col>
          </div>
        )}
        {open && (
          <>
            <button type="button" aria-label="Close the cart" onClick={() => setOpen(false)} style={{ position: 'absolute', inset: 0, zIndex: 2, background: 'rgba(8,10,14,.46)', animation: 'fade 180ms', cursor: 'default' }} />
            <Col data-w="cart" data-at="l" g={9} p="12px 16px 14px" style={{ position: 'absolute', zIndex: 3, top: 0, right: 0, bottom: 0, width: 'min(300px, 90%)', background: 'var(--s1)', animation: 'fromright 320ms var(--out)' }}>
              <Row j="space-between"><Tx b s={17}>Your cart</Tx><Btn v="icon" className="ghost" aria-label="Close" onClick={() => setOpen(false)} style={{ width: 32, height: 32 }}><X size={18} /></Btn></Row>
              <Col g={5} data-w="freeship" data-at="r"><Tx s={13.5}>{sum >= 120 ? <b style={{ color: 'var(--ok)' }}>Delivery is free</b> : <><b>{money(120 - sum)}</b> more for free delivery</>}</Tx><div style={{ height: 6, borderRadius: 9, background: 'var(--s3)', overflow: 'hidden' }}><i style={{ display: 'block', height: '100%', borderRadius: 9, background: sum >= 120 ? 'var(--ok)' : 'var(--c)', transformOrigin: '0 0', transform: `scaleX(${Math.min(1, sum / 120)})`, transition: 'transform 340ms var(--out)' }} /></div></Col>
              <div style={{ flex: 1, minHeight: 0, overflow: 'auto', scrollbarWidth: 'thin' }}>
                {cart.map((i, n) => (
                  <Row key={i.id} data-w={n ? undefined : 'lineitem'} data-at="tl" g={9} style={{ height: 54, borderTop: n ? '1px solid var(--line)' : 0 }}>
                    <span style={{ display: 'grid', placeItems: 'center', width: 46, height: 40, borderRadius: 8, background: 'var(--s2)', padding: 5, flex: 'none' }}>{i.c ? <Shoe c={i.c} boot={i.boot} /> : <i style={{ width: 13, height: 26, borderRadius: '4px 4px 8px 8px', background: 'var(--ink3)' }} />}</span>
                    <Col g={0} f={1}><Tx b s={14} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{i.t}</Tx><Tx m s={13}>{i.sub}</Tx></Col>
                    <Row g={0}>{([[-1, Minus], [1, Plus]] as const).map(([by, I], k) => <Row g={0} key={by}>{k === 1 && <b style={{ width: 18, textAlign: 'center', fontSize: 14 }}>{i.n}</b>}<button type="button" aria-label={by > 0 ? 'One more' : 'One less'} onClick={() => step(i.id, by)} style={{ display: 'grid', placeItems: 'center', width: 26, height: 30 }}><I size={14} /></button></Row>)}</Row>
                    <Tx s={14} style={{ width: 34, textAlign: 'right' }}>${i.p * i.n}</Tx>
                  </Row>
                ))}
                {!cart.length && <Tx m style={{ display: 'block', padding: '18px 0' }}>{paid ? 'Ordered. Nothing was charged, this is practice.' : 'Nothing in here yet.'}</Tx>}
              </div>
              <Row data-w="crosssell" data-at="tl" j="space-between" p="7px 7px 7px 12px" style={{ borderRadius: 10, background: 'var(--s2)' }}><span style={{ fontSize: 14, lineHeight: 1.25 }}><b style={{ fontWeight: 600 }}>Wool socks</b>, $12</span><Btn onClick={() => put({ id: 'SOCK', t: 'Wool socks', sub: 'One size', p: 12 })} disabled={socks} style={{ minHeight: 32, width: 72, padding: 0, fontSize: 14, background: 'var(--s1)' }}>{socks ? 'Added' : 'Add'}</Btn></Row>
              <Row g={7} data-w="promo" data-at="r"><div className={'fieldbox' + (off < 0 ? ' bad' : '')} style={{ flex: 1, minWidth: 0, minHeight: 36 }}><input aria-label="Promo code" placeholder="Try MILL10" value={code} onChange={(e) => (setCode(e.target.value.toUpperCase()), setOff(0))} onKeyDown={(e) => e.key === 'Enter' && setOff(code === 'MILL10' ? 1 : -1)} style={{ fontSize: 14 }} /></div><Btn onClick={() => setOff(code === 'MILL10' ? 1 : -1)} style={{ minHeight: 36, padding: '0 12px', fontSize: 14 }}>{off > 0 ? <Check size={17} /> : 'Use'}</Btn></Row>
              <Row j="space-between"><Tx s={14} role="status" style={{ color: off < 0 ? 'var(--bad)' : 'var(--ok)' }}>{off < 0 ? 'Not a code we know' : cut ? `You save ${money(cut)}` : ''}</Tx><b style={{ fontSize: 18 }}>{money(sum - cut)}</b></Row>
              <Btn v="main" disabled={!cart.length} onClick={() => (setCart([]), setPaid(true))}>Check out</Btn>
            </Col>
          </>
        )}
      </div>
    </div>
  )
}
