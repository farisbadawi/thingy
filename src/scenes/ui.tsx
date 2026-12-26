import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, AlignCenter, AlignLeft, AlignRight, ArrowUp, Check, ChevronDown, ChevronLeft, ChevronRight, Copy, Heart, Inbox, Leaf, LoaderCircle, Menu, Minus, MoreHorizontal, Pencil, Plus, RefreshCw, Search, Share, SlidersHorizontal, Star, Trash2, WifiOff, X } from 'lucide-react'
import { Av, Btn, Bx, Col, Ic, L, Lines, Pic, Pick, Row, Tick, Tx, Win, useFlash, type SceneProps } from '../ui/kit'

const Field = ({ w, children, bad }: { w?: string; children: React.ReactNode; bad?: boolean }) => (
  <div className={'fieldbox' + (bad ? ' bad' : '')} data-w={w}>
    {children}
  </div>
)

function Page() {
  const [bar, setBar] = useState(true)
  return (
    <Win url="fernandfriends.com" style={{ maxWidth: 620 }}>
      <div style={{ height: 380, overflow: 'auto', scrollbarWidth: 'thin' }}>
        {bar && (
          <Row data-w="announce" data-at="t3" j="center" style={{ background: 'var(--c)', color: 'var(--ci)', padding: '6px 12px', fontSize: 13, fontWeight: 600 }}>
            Free delivery this week
            <button type="button" aria-label="Hide the news" onClick={() => setBar(false)} style={{ position: 'absolute', right: 12 }}>
              <X size={14} />
            </button>
          </Row>
        )}
        <Row data-w="header" data-at="b3" p="12px 20px" g={18} style={{ position: 'sticky', top: 0, zIndex: 2, background: 'var(--s1)', borderBottom: '1px solid var(--line)' }}>
          <Row data-w="logo" data-at="l" g={6} style={{ fontWeight: 700 }}>
            <Leaf size={18} color="var(--ct)" /> Fern
          </Row>
          <Row g={16} style={{ marginLeft: 'auto', fontSize: 14 }}>
            <span data-w="navlink" data-at="b">
              Plants
            </span>
            <span>Care</span>
            <span className="hide-s">About</span>
          </Row>
        </Row>
        <Row data-w="hero" data-at="tl" wrap g={20} p="26px 20px" style={{ position: 'relative' }}>
          <Col f="1 1 230px" g={11} a="flex-start">
            <div data-w="headline" data-at="tr" style={{ font: '700 31px/1.05 var(--display)', letterSpacing: '-.03em' }}>
              Plants that are hard to kill
            </div>
            <div data-w="sub" data-at="r" style={{ color: 'var(--ink2)' }}>
              Picked for dark flats and busy people.
            </div>
            <Btn v="main" data-w="cta" data-at="r">
              Find my plant
            </Btn>
          </Col>
          <Pic k={0} style={{ flex: '1 1 180px', height: 150, borderRadius: 14 }} />
        </Row>
        <div data-w="fold" data-at="r" style={{ margin: '0 20px', borderTop: '2px dashed var(--line2)', paddingTop: 3, fontSize: 12.5, color: 'var(--ink3)' }}>
          the bottom of the first screen
        </div>
        <Row data-w="proof" data-at="t" j="space-around" p="16px 20px" style={{ color: 'var(--ink3)', fontWeight: 700, fontSize: 14 }}>
          <span>Harbor</span>
          <span>Oak & Co</span>
          <span>Lumen</span>
          <span className="hide-s">Field Day</span>
        </Row>
        <Col data-w="section" data-at="l" p="22px 20px" g={14} style={{ background: 'var(--s2)' }}>
          <Tx b s={18}>
            How it works
          </Tx>
          <Row g={14} a="flex-start">
            {[1, 2, 3].map((n) => (
              <Col key={n} f={1} g={7}>
                <Av t={String(n)} s={26} />
                <L />
                <L w="70%" />
              </Col>
            ))}
          </Row>
        </Col>
        <Row data-w="footer" data-at="t" j="space-between" p="20px" style={{ background: 'var(--ink)', color: 'var(--bg)', fontSize: 13 }}>
          <b>Fern</b>
          <span>Delivery</span>
          <span>Returns</span>
          <span>Contact</span>
        </Row>
      </div>
    </Win>
  )
}

function Buttons() {
  const [busy, go] = useFlash(1600)
  const [like, setLike] = useState(false)
  const [al, setAl] = useState(0)
  const [menu, setMenu] = useState(false)
  return (
    <Bx p={24} g={22} style={{ width: 'min(100%, 540px)', position: 'relative' }}>
      <Row wrap g={12}>
        <Btn v="main" data-w="primary" data-at="t">
          Send
        </Btn>
        <Btn data-w="secondary" data-at="t">
          Preview
        </Btn>
        <Btn v="ghost" data-w="ghostbtn" data-at="t">
          Cancel
        </Btn>
        <Btn v="danger" data-w="danger" data-at="t">
          Delete
        </Btn>
        <Btn v="icon" data-w="iconbtn" data-at="t" aria-label="Like" onClick={() => setLike(!like)}>
          <Ic i={Heart} fill={like ? 'var(--c)' : 'none'} color={like ? 'var(--c)' : undefined} />
        </Btn>
      </Row>
      <Row wrap g={12} a="flex-start">
        {(
          [
            ['disabled', 'Not yet', { disabled: true }],
            ['hover', 'Mouse over', { style: { background: 'var(--s3)' } }],
            ['pressed', 'Held down', { style: { background: 'var(--s3)', transform: 'scale(.94)', boxShadow: 'inset 0 2px 5px rgba(0,0,0,.2)' } }],
            ['focus', 'Tab key', { style: { outline: '3px solid var(--c)', outlineOffset: 2 } }],
          ] as const
        ).map(([w, t, p]) => (
          <Btn key={w} data-w={w} data-at="t" {...p}>
            {t}
          </Btn>
        ))}
        <Btn v="main" data-w="loading" data-at="t" onClick={go} disabled={busy} style={{ minWidth: 104, opacity: 1 }}>
          {busy ? <LoaderCircle size={17} className="spin" /> : 'Save'}
        </Btn>
      </Row>
      <Row wrap g={16} style={{ paddingRight: 70 }}>
        <div style={{ position: 'relative' }}>
          <Row g={1} data-w="split" data-at="t">
            <Btn v="main" style={{ borderRadius: '10px 0 0 10px' }}>
              Publish
            </Btn>
            <Btn v="main" aria-label="More ways to publish" onClick={() => setMenu(!menu)} style={{ borderRadius: '0 10px 10px 0', padding: '0 9px' }}>
              <ChevronDown size={17} />
            </Btn>
          </Row>
          {menu && (
            <Bx p={6} g={2} className="fadein" style={{ position: 'absolute', top: 46, left: 0, zIndex: 3, width: 160 }}>
              <Btn v="ghost" onClick={() => setMenu(false)}>
                Schedule
              </Btn>
              <Btn v="ghost" onClick={() => setMenu(false)}>
                Save as draft
              </Btn>
            </Bx>
          )}
        </div>
        <Row g={0} data-w="group" data-at="t" style={{ borderRadius: 10, overflow: 'hidden', background: 'var(--s2)' }}>
          {[AlignLeft, AlignCenter, AlignRight].map((I, i) => (
            <Btn key={i} v="icon" aria-label={['Left', 'Center', 'Right'][i]} aria-pressed={al === i} onClick={() => setAl(i)} style={{ borderRadius: 0, width: 44, height: 40, background: al === i ? 'var(--s3)' : 'none' }}>
              <I size={18} />
            </Btn>
          ))}
        </Row>
      </Row>
      <Btn v="main" aria-label="New note" data-w="fab" data-at="tl" style={{ position: 'absolute', right: 18, bottom: 18, width: 56, height: 56, padding: 0, borderRadius: 99, boxShadow: '0 12px 24px -8px var(--c)' }}>
        <Plus size={24} />
      </Btn>
    </Bx>
  )
}

function Slider({ sel }: SceneProps) {
  const [v, setV] = useState(35)
  const [hit, setHit] = useState(false)
  const [snap, setSnap] = useState(false)
  const show = hit || sel === 'hit'
  const box = useRef<HTMLDivElement>(null)
  const [two, setTwo] = useState([30, 70])
  const pull = (e: React.PointerEvent, fn: (p: number) => void, end?: () => void) => {
    const R = (e.currentTarget as HTMLElement).closest('[data-track]')!.getBoundingClientRect()
    const to = (x: number) => fn(Math.max(0, Math.min(100, ((x - R.left) / R.width) * 100)))
    to(e.clientX)
    const move = (q: PointerEvent) => to(q.clientX)
    const up = () => (window.removeEventListener('pointermove', move), window.removeEventListener('pointerup', up), window.removeEventListener('pointercancel', up), end?.())
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }
  const live = useRef(v)
  live.current = v
  const knob = { position: 'absolute', top: '50%', width: 22, height: 22, margin: '-11px 0 0 -11px', borderRadius: 99, background: '#fff', boxShadow: '0 0 0 1px rgba(0,0,0,.16), 0 3px 9px rgba(0,0,0,.3)' } as const
  return (
    <Bx p="30px 34px 26px" g={16} style={{ width: 'min(100%, 520px)' }}>
      <Row j="space-between" a="flex-end">
        <div>
          <Tx m>Budget</Tx>
          <div data-w="value" data-at="r" style={{ font: '700 40px/1.1 var(--display)', letterSpacing: '-.03em', fontVariantNumeric: 'tabular-nums' }}>
            ${Math.round(5 + v * 0.95)}K
          </div>
        </div>
        <Col g={0} a="flex-end">
          <Tick on={hit} set={setHit}>
            Show the hit area
          </Tick>
          <Tick on={snap} set={setSnap} data-w="snap" data-at="l">
            Snap to the marks
          </Tick>
        </Col>
      </Row>
      <div ref={box} data-track onPointerDown={(e) => (setHit(hit), pull(e, setV, () => snap && setV(Math.round(live.current / 25) * 25)))} style={{ position: 'relative', height: 52, cursor: 'grab', touchAction: 'none' }}>
        <div data-w="track" data-at="r" style={{ position: 'absolute', left: 0, right: 0, top: 23, height: 7, borderRadius: 9, background: 'var(--s3)' }} />
        <div data-w="fill" data-at="t1" style={{ position: 'absolute', left: 0, width: v + '%', top: 23, height: 7, borderRadius: 9, background: 'var(--c)', transition: snap ? 'width 220ms var(--out)' : 'none' }} />
        <div style={{ position: 'absolute', left: v + '%', top: '50%', transition: snap ? 'left 220ms var(--spring)' : 'none' }}>
          <div data-w="hit" data-at="tr" style={{ position: 'absolute', width: 52, height: 52, margin: '-26px 0 0 -26px', borderRadius: 12, border: '2px dashed var(--c)', background: 'color-mix(in oklab, var(--c) 14%, transparent)', opacity: show ? 1 : 0.001, transition: 'opacity 200ms' }} />
          <div data-w="thumb" data-at="t" style={{ ...knob, top: 0 }} />
        </div>
      </div>
      <Row j="space-between" data-w="ticks" data-at="b1" style={{ marginTop: -12, padding: '0 1px' }}>
        {[0, 25, 50, 75, 100].map((t) => (
          <i key={t} style={{ width: 2, height: 9, background: 'var(--ink3)', opacity: 0.6 }} />
        ))}
      </Row>
      <Row j="space-between" data-w="min" data-at="l" style={{ color: 'var(--ink3)', fontSize: 14 }}>
        <span>$5K</span>
        <span>$100K</span>
      </Row>
      <Row g={24} wrap>
        <Row data-w="step" data-at="t" g={6}>
          <Btn v="icon" aria-label="One step down" onClick={() => setV(Math.max(0, v - 5))}>
            <Minus size={16} />
          </Btn>
          <Tx s={14}>5 at a time</Tx>
          <Btn v="icon" aria-label="One step up" onClick={() => setV(Math.min(100, v + 5))}>
            <Plus size={16} />
          </Btn>
        </Row>
        <div data-w="range" data-at="tr" data-track onPointerDown={(e) => pull(e, (p) => setTwo((t) => (Math.abs(p - t[0]) < Math.abs(p - t[1]) ? [p, t[1]] : [t[0], p])))} style={{ position: 'relative', flex: '1 1 150px', height: 40, cursor: 'grab', touchAction: 'none' }}>
          <div style={{ position: 'absolute', inset: '17px 0', borderRadius: 9, background: 'var(--s3)' }} />
          <div style={{ position: 'absolute', top: 17, bottom: 17, left: two[0] + '%', right: 100 - two[1] + '%', background: 'var(--c)' }} />
          {two.map((t, i) => (
            <div key={i} style={{ ...knob, left: t + '%' }} />
          ))}
        </div>
      </Row>
    </Bx>
  )
}

function Forms() {
  const [mail, setMail] = useState('mina@mail')
  const [bad, setBad] = useState(true)
  const [plan, setPlan] = useState(0)
  const [n, setN] = useState(2)
  const [on, setOn] = useState(true)
  const [ok, setOk] = useState(false)
  const [done, go] = useFlash(1800)
  const lab = { fontWeight: 600, fontSize: 14 } as const
  return (
    <Bx p={22} g={0} style={{ width: 'min(100%, 600px)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px 24px' }}>
      <Col g={5}>
        <span data-w="label" data-at="r" style={{ ...lab, alignSelf: 'flex-start' }}>
          Full name
        </span>
        <Field w="input">
          <input aria-label="Full name" placeholder="" defaultValue="Mina Park" />
        </Field>
      </Col>
      <Col g={5}>
        <span data-w="required" data-at="r" style={{ ...lab, alignSelf: 'flex-start' }}>
          Email <span style={{ color: 'var(--bad)' }}>*</span>
        </span>
        <Field bad={bad}>
          <input aria-label="Email" value={mail} onChange={(e) => (setMail(e.target.value), setBad(!/^\S+@\S+\.\S+$/.test(e.target.value)))} />
        </Field>
        {bad && (
          <span data-w="error" data-at="r" style={{ color: 'var(--bad)', fontSize: 13.5, alignSelf: 'flex-start' }}>
            Add the end of the address, like .com
          </span>
        )}
      </Col>
      <Col g={5}>
        <span style={lab}>Password</span>
        <Field>
          <input type="password" aria-label="Password" defaultValue="" placeholder="" />
        </Field>
        <span data-w="helper" data-at="r" style={{ color: 'var(--ink3)', fontSize: 13.5, alignSelf: 'flex-start' }}>
          At least 12 characters
        </span>
      </Col>
      <Col g={5}>
        <span style={lab}>Address</span>
        <Row className="fieldbox" data-w="autofill" data-at="tr" style={{ background: 'color-mix(in oklab, #facc15 24%, var(--s1))' }}>
          12 Harbor Street
        </Row>
        <Tx m s={13.5}>
          Filled in by your browser
        </Tx>
      </Col>
      <Row className="fieldbox" data-w="select" data-at="t" j="space-between" style={{ cursor: 'pointer' }}>
        Canada <ChevronDown size={16} />
      </Row>
      <Field>
        <span data-w="placeholder" data-at="r" style={{ color: 'var(--ink3)' }}>
          City, such as Vancouver
        </span>
      </Field>
      <Row g={14} data-w="radio" data-at="t">
        {['Monthly', 'Yearly'].map((t, i) => (
          <button key={t} type="button" role="radio" aria-checked={plan === i} onClick={() => setPlan(i)} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <i style={{ width: 19, height: 19, borderRadius: 99, border: plan === i ? '6px solid var(--c)' : '2px solid var(--ink3)', transition: 'border 160ms' }} />
            {t}
          </button>
        ))}
      </Row>
      <Row g={18}>
        <Row g={8}>
          Seats
          <Row g={0} className="stepper" data-w="stepper" data-at="t">
            <button type="button" aria-label="One fewer" onClick={() => setN(Math.max(1, n - 1))}>
              <Minus size={14} />
            </button>
            <b>{n}</b>
            <button type="button" aria-label="One more" onClick={() => setN(n + 1)}>
              <Plus size={14} />
            </button>
          </Row>
        </Row>
        <Row g={8} style={{ marginLeft: 'auto' }}>
          News
          <button type="button" className="sw" role="switch" aria-checked={on} aria-label="News" data-w="toggle" data-at="t" onClick={() => setOn(!on)}>
            <i />
          </button>
        </Row>
      </Row>
      <div className="fieldbox" data-w="textarea" data-at="tr" style={{ alignItems: 'flex-start', padding: '9px 12px', minHeight: 66 }}>
        <textarea rows={2} aria-label="Message" defaultValue="Anything else we should know?" style={{ resize: 'none' }} />
      </div>
      <Col g={9} j="space-between">
        <button type="button" role="checkbox" aria-checked={ok} data-w="checkbox" data-at="l" onClick={() => setOk(!ok)} style={{ display: 'flex', alignItems: 'center', gap: 9, alignSelf: 'flex-start' }}>
          <i style={{ display: 'grid', placeItems: 'center', width: 20, height: 20, borderRadius: 6, background: ok ? 'var(--c)' : 'none', border: ok ? 0 : '2px solid var(--ink3)', color: '#fff' }}>{ok && <Check size={14} strokeWidth={3.4} />}</i>
          I agree to the terms
        </button>
        <Btn v="main" data-w="submit" data-at="br" onClick={() => (bad ? setBad(true) : go())}>
          {done ? 'Account created' : 'Create account'}
        </Btn>
      </Col>
    </Bx>
  )
}

type Pop = 'modal' | 'drawer' | 'popover' | 'menu' | 'toast' | 'alert' | 'tooltip' | 'banner'
function Overlays({ sel }: SceneProps) {
  const [open, setOpen] = useState<Pop>('modal')
  useEffect(() => {
    const to: Record<string, Pop> = { scrim: 'modal', closebtn: 'modal', zindex: 'menu' }
    const p = sel && ((to[sel] ?? sel) as Pop)
    if (p && !(sel === 'scrim' && (open === 'alert' || open === 'drawer'))) setOpen(p)
  }, [sel]) // eslint-disable-line react-hooks/exhaustive-deps
  const over = open === 'modal' || open === 'drawer' || open === 'alert'
  return (
    <Col g={14} style={{ width: 'min(100%, 600px)' }}>
      <Pick v={open} set={setOpen} of={{ modal: 'Modal', alert: 'Confirm', drawer: 'Drawer', popover: 'Popover', menu: 'Menu', tooltip: 'Tooltip', toast: 'Toast', banner: 'Banner' }} style={{ alignSelf: 'center' }} />
      <Win bar={false} style={{ height: 330 }}>
        <div style={{ height: 330, position: 'relative', padding: 20 }}>
          {open === 'banner' && (
            <Row data-w="banner" data-at="b" className="fadein" p="9px 14px" style={{ margin: '-20px -20px 14px', background: '#fde68a', color: '#3b2a02', fontSize: 14, fontWeight: 600 }}>
              <AlertTriangle size={16} /> Your card was declined. <u>Update it</u>
            </Row>
          )}
          <Row j="space-between" style={{ position: 'relative' }}>
            <Tx b s={18}>
              Projects
            </Tx>
            <Row g={8}>
              <div style={{ position: 'relative' }}>
                <Btn v="icon" aria-label="Filter" onClick={() => setOpen('popover')}>
                  <SlidersHorizontal size={17} />
                </Btn>
                {open === 'tooltip' && (
                  <span data-w="tooltip" data-at="b" className="fadein" style={{ position: 'absolute', right: '50%', translate: '50% 0', top: 45, padding: '5px 10px', borderRadius: 7, background: 'var(--ink)', color: 'var(--bg)', fontSize: 13, whiteSpace: 'nowrap', zIndex: 2 }}>
                    Filter projects
                  </span>
                )}
                {open === 'popover' && (
                  <Bx data-w="popover" data-at="l" className="fadein" p={14} g={9} style={{ position: 'absolute', right: -4, top: 46, width: 190, zIndex: 2 }}>
                    <Tx b>Show</Tx>
                    {['Only mine', 'Shared'].map((t, i) => (
                      <Row key={t} j="space-between">
                        {t}
                        <span className="sw" aria-hidden role="switch" aria-checked={i === 0} style={{ scale: 0.8 }}>
                          <i />
                        </span>
                      </Row>
                    ))}
                  </Bx>
                )}
              </div>
              <div style={{ position: 'relative' }}>
                <Btn v="icon" aria-label="More" onClick={() => setOpen('menu')}>
                  <MoreHorizontal size={17} />
                </Btn>
                {open === 'menu' && (
                  <Bx data-w="menu" data-at="l" className="fadein" p={6} g={0} style={{ position: 'absolute', right: 0, top: 46, width: 160, zIndex: 2 }}>
                    {[
                      [Pencil, 'Rename'],
                      [Copy, 'Duplicate'],
                      [Trash2, 'Delete'],
                    ].map(([I, t], i) => (
                      <Btn key={t as string} v="ghost" onClick={() => i === 2 && setOpen('alert')} style={{ justifyContent: 'flex-start', padding: '0 10px', color: i === 2 ? 'var(--bad)' : undefined }}>
                        <Ic i={I as typeof X} s={16} /> {t as string}
                      </Btn>
                    ))}
                    <span data-w="zindex" data-at="b" style={{ position: 'absolute', bottom: -28, right: 0, fontSize: 12.5, fontFamily: 'var(--mono)', color: 'var(--ct)' }}>
                      on top of the cards
                    </span>
                  </Bx>
                )}
              </div>
            </Row>
          </Row>
          <Row g={14} wrap style={{ marginTop: 18 }}>
            {[0, 1, 2].map((i) => (
              <Bx key={i} p={12} g={9} f="1 1 130px">
                <Pic k={i} style={{ height: 84 }} />
                <L w="80%" />
                <L w="50%" />
              </Bx>
            ))}
          </Row>
          {over && <div data-w="scrim" data-at="l" className="fadein" onClick={() => setOpen('banner')} style={{ position: 'absolute', inset: 0, background: 'rgba(8,10,14,.48)', animationName: 'fade' }} />}
          {open === 'modal' && (
            <Bx data-w="modal" data-at="tl" className="fadein" p={20} g={13} style={{ position: 'absolute', inset: '50px 0 auto', margin: 'auto', width: 'min(300px, 84%)' }}>
              <Row j="space-between">
                <Tx b s={18}>
                  New project
                </Tx>
                <Btn v="icon" data-w="closebtn" data-at="r" aria-label="Close" onClick={() => setOpen('toast')}>
                  <X size={18} />
                </Btn>
              </Row>
              <Field>
                <input aria-label="Project name" placeholder="Name it" />
              </Field>
              <Lines n={2} />
              <Btn v="main" onClick={() => setOpen('toast')}>
                Create
              </Btn>
            </Bx>
          )}
          {open === 'alert' && (
            <Bx data-w="alert" data-at="t" className="fadein" p={20} g={12} style={{ position: 'absolute', inset: '78px 0 auto', margin: 'auto', width: 'min(300px, 84%)' }}>
              <Tx b s={18}>
                Delete “Kitchen”?
              </Tx>
              <Tx style={{ color: 'var(--ink2)' }}>This removes 12 files. You cannot undo it.</Tx>
              <Row j="flex-end" g={8}>
                <Btn onClick={() => setOpen('menu')}>Keep it</Btn>
                <Btn v="danger" onClick={() => setOpen('toast')}>
                  Delete
                </Btn>
              </Row>
            </Bx>
          )}
          {open === 'drawer' && (
            <Col data-w="drawer" data-at="l" p={20} g={14} style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 'min(230px, 66%)', background: 'var(--s1)', boxShadow: 'var(--lift)', animation: 'fromright 340ms var(--out)' }}>
              <Tx b s={18}>
                Your cart
              </Tx>
              {[2, 0].map((k) => (
                <Row key={k}>
                  <Pic k={k} style={{ width: 46, height: 46 }} />
                  <Col g={7} f={1}>
                    <L />
                    <L w="50%" />
                  </Col>
                </Row>
              ))}
              <Btn v="main" onClick={() => setOpen('toast')} style={{ marginTop: 'auto' }}>
                Check out
              </Btn>
            </Col>
          )}
          {open === 'toast' && (
            <div data-w="toast" data-at="t" className="toast fadein" style={{ position: 'absolute', bottom: 18, left: '50%', translate: '-50% 0' }}>
              <Check size={16} /> Saved <u style={{ marginLeft: 6 }}>Undo</u>
            </div>
          )}
        </div>
      </Win>
    </Col>
  )
}

function Nav({ sel }: SceneProps) {
  const [at, setAt] = useState(1)
  const [tab, setTab] = useState(0)
  const [pg, setPg] = useState(2)
  const [small, setSmall] = useState(false)
  const [pal, setPal] = useState(false)
  const showPal = pal || sel === 'palette'
  return (
    <Col g={12} style={{ width: 'min(100%, 620px)' }}>
      <Tick on={small} set={setSmall} style={{ alignSelf: 'center' }}>
        Small screen
      </Tick>
      <Win bar={false} style={{ maxWidth: small ? 360 : 620, margin: 'auto', transition: 'max-width 420ms var(--out)' }}>
        <Row p="10px 14px" g={12} style={{ borderBottom: '1px solid var(--line)' }}>
          <Btn v="icon" data-w="hamburger" data-at="b" aria-label="Menu" onClick={() => setSmall(!small)}>
            <Menu size={18} />
          </Btn>
          <Row className="fieldbox" data-w="search" data-at="b" f={1} style={{ minHeight: 36, color: 'var(--ink3)' }}>
            <Search size={15} /> Search
          </Row>
          <button type="button" data-w="palette" data-at="b" onClick={() => setPal(!pal)}>
            <kbd>⌘K</kbd>
          </button>
        </Row>
        <Row a="stretch" g={0} style={{ minHeight: 318, position: 'relative' }}>
          {!small && (
            <Col data-w="sidebar" data-at="r" g={3} p={10} style={{ width: 128, borderRight: '1px solid var(--line)' }}>
              {['Home', 'Orders', 'People', 'Files'].map((t, i) => (
                <button key={t} type="button" data-w={i === at ? 'active' : undefined} data-at="tr" onClick={() => setAt(i)} style={{ padding: '7px 10px', borderRadius: 8, textAlign: 'left', fontWeight: i === at ? 650 : 450, background: i === at ? 'color-mix(in oklab, var(--c) 16%, transparent)' : 'none', color: i === at ? 'var(--ct)' : undefined }}>
                  {t}
                </button>
              ))}
            </Col>
          )}
          <Col f={1} p="14px 18px" g={13}>
            <Row data-w="breadcrumb" data-at="r" g={6} style={{ color: 'var(--ink3)', fontSize: 13.5, alignSelf: 'flex-start' }}>
              Home <ChevronRight size={13} /> {['Home', 'Orders', 'People', 'Files'][at]} <ChevronRight size={13} /> <b style={{ color: 'var(--ink)' }}>#1042</b>
            </Row>
            <Row data-w="tabs" data-at="r" g={18} style={{ borderBottom: '1px solid var(--line)' }}>
              {['Details', 'Notes', 'History'].map((t, i) => (
                <button key={t} type="button" onClick={() => setTab(i)} style={{ paddingBottom: 7, marginBottom: -1, fontWeight: tab === i ? 650 : 450, borderBottom: `2.5px solid ${tab === i ? 'var(--c)' : 'transparent'}` }}>
                  {t}
                </button>
              ))}
            </Row>
            <Row data-w="wizard" data-at="t3" g={6} style={{ fontSize: 13 }}>
              {['Paid', 'Packed', 'Sent'].map((t, i) => (
                <Row key={t} g={6} f={i < 2 ? 1 : undefined}>
                  <i style={{ display: 'grid', placeItems: 'center', width: 21, height: 21, borderRadius: 99, fontStyle: 'normal', fontWeight: 700, fontSize: 12, background: i <= tab ? 'var(--c)' : 'var(--s3)', color: i <= tab ? 'var(--ci)' : undefined, transition: 'background 200ms' }}>{i + 1}</i>
                  {t}
                  {i < 2 && <L h={2} s={{ flex: 1 }} />}
                </Row>
              ))}
            </Row>
            <Lines n={2 + tab} />
            <Row j="space-between" wrap g={8} style={{ marginTop: 'auto' }}>
              <Row data-w="pagination" data-at="t" g={3}>
                {[1, 2, 3].map((n) => (
                  <button key={n} type="button" onClick={() => setPg(n)} style={{ width: 30, height: 30, borderRadius: 8, fontWeight: 600, background: pg === n ? 'var(--c)' : 'none', color: pg === n ? 'var(--ci)' : undefined }}>
                    {n}
                  </button>
                ))}
                <ChevronRight size={16} />
              </Row>
              <Row data-w="infinite" data-at="t" g={6} style={{ color: 'var(--ink3)', fontSize: 13 }}>
                <LoaderCircle size={14} className="spin" /> Loading more
              </Row>
              <Btn v="icon" data-w="backtop" data-at="t" aria-label="Back to top">
                <ArrowUp size={17} />
              </Btn>
            </Row>
          </Col>
          {showPal && (
            <Bx className="fadein" p={10} g={4} style={{ position: 'absolute', inset: '18px 0 auto', margin: 'auto', width: 'min(280px, 88%)', zIndex: 3 }}>
              <Tx m style={{ padding: '4px 8px' }}>
                Jump to or do anything
              </Tx>
              {['Go to Orders', 'New invoice', 'Dark mode'].map((t, i) => (
                <div key={t} style={{ padding: '7px 10px', borderRadius: 8, background: i ? undefined : 'color-mix(in oklab, var(--c) 16%, transparent)' }}>
                  {t}
                </div>
              ))}
            </Bx>
          )}
        </Row>
      </Win>
    </Col>
  )
}

const GOODS = [
  ['Clay pot with a very long name that never seems to end', 'Mar 4', '4.8'],
  ['Desk fern', 'Mar 2', '4.6'],
  ['Moss ball', 'Feb 27', '4.9'],
  ['Tall palm', 'Feb 20', '4.2'],
]
function Cards({ sel }: SceneProps) {
  const [view, setView] = useState<'gridview' | 'listview' | 'masonry' | 'carousel'>('gridview')
  useEffect(() => {
    if (sel === 'gridview' || sel === 'listview' || sel === 'masonry' || sel === 'carousel') setView(sel)
  }, [sel])
  const [save, setSave] = useState(2)
  const [f, setF] = useState(0)
  const rail = useRef<HTMLDivElement>(null)
  const list = view === 'listview'
  return (
    <Col g={14} style={{ width: 'min(100%, 580px)' }}>
      <Row j="space-between" wrap>
        <Row g={6}>
          {['All', 'Small', 'Sunny'].map((t, i) => (
            <button type="button" key={t} className="chip" data-w={i === 1 ? 'chip' : undefined} data-at="t" aria-pressed={f === i} onClick={() => setF(i)}>
              {t}
            </button>
          ))}
        </Row>
        <Pick v={view} set={setView} of={{ gridview: 'Grid', listview: 'List', masonry: 'Masonry', carousel: 'Carousel' }} />
        <span className="bell" data-w="badge" data-at="br">
          <Heart size={19} aria-hidden />
          <i>{save}</i>
        </span>
      </Row>
      <div data-w={view} data-at="l" style={{ position: 'relative' }}>
        <div
          ref={rail}
          style={list ? { display: 'grid', gap: 8 } : view === 'carousel' ? { display: 'flex', gap: 14, overflowX: 'auto', scrollbarWidth: 'none', scrollSnapType: 'x mandatory', padding: 2 } : view === 'masonry' ? { columns: 3, columnGap: 14 } : { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14 }}
        >
          {GOODS.slice(0, list || view === 'carousel' ? 4 : 3).map(([name, date, star], i) => (
            <Bx key={name} data-w={i === 0 ? 'card' : undefined} data-at="tl" p={11} g={9} className="fadein" style={{ flexDirection: list ? 'row' : 'column', alignItems: list ? 'center' : undefined, breakInside: 'avoid', marginBottom: view === 'masonry' ? 14 : 0, flex: view === 'carousel' ? '0 0 190px' : undefined, scrollSnapAlign: 'start' }}>
              <Pic k={i} data-w={i === 0 ? 'thumbnail' : undefined} data-at="t" style={{ height: list ? 44 : view === 'masonry' ? [150, 90, 118][i] : 104, width: list ? 62 : undefined, flex: 'none' }} />
              <Col g={2} f={list ? 1 : undefined}>
                <Row j="space-between" g={6}>
                  <b data-w={i === 0 ? 'truncate' : undefined} data-at="r" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
                    {name}
                  </b>
                </Row>
                <span data-w={i === 1 ? 'meta' : undefined} data-at="r" style={{ color: 'var(--ink3)', fontSize: 13.5, alignSelf: 'flex-start' }}>
                  {date}, 3 min
                </span>
              </Col>
              <Row j="space-between">
                <Row g={6}>
                  <Av t={'MKJA'[i]} s={24} data-w={i === 1 ? 'avatar' : undefined} data-at="b" />
                  <Row g={3} data-w={i === 2 ? 'rating' : undefined} data-at="b" style={{ fontSize: 13.5, fontWeight: 600 }}>
                    <Star size={13} fill="currentColor" /> {star}
                  </Row>
                </Row>
                <button type="button" aria-label="More" data-w={i === 0 ? 'kebab' : undefined} data-at="b" onClick={() => setSave(save + 1)} style={{ display: 'grid', placeItems: 'center', width: 28, height: 28 }}>
                  <MoreHorizontal size={17} />
                </button>
              </Row>
            </Bx>
          ))}
        </div>
        {view === 'carousel' && (
          <Row j="flex-end" g={6} style={{ marginTop: 10 }}>
            <Btn v="icon" aria-label="Back" onClick={() => rail.current?.scrollBy({ left: -204, behavior: 'smooth' })}>
              <ChevronLeft size={18} />
            </Btn>
            <Btn v="icon" aria-label="Forward" onClick={() => rail.current?.scrollBy({ left: 204, behavior: 'smooth' })}>
              <ChevronRight size={18} />
            </Btn>
          </Row>
        )}
      </div>
    </Col>
  )
}

type S = 'skeleton' | 'spinner' | 'progress' | 'empty' | 'errorstate' | 'offline' | 'partial' | 'success'
function States({ sel }: SceneProps) {
  const [s, setS] = useState<S>('skeleton')
  const [like, setLike] = useState(false)
  const [n, setN] = useState(34)
  useEffect(() => {
    const to: Record<string, S> = { shimmer: 'skeleton', retry: 'errorstate', optimistic: 'success' }
    if (sel) setS((to[sel] ?? sel) as S)
  }, [sel])
  useEffect(() => {
    if (s !== 'progress') return
    const t = setInterval(() => setN((x) => (x >= 100 ? 0 : x + 2)), 90)
    return () => clearInterval(t)
  }, [s])
  const mid = { flex: 1, alignItems: 'center', justifyContent: 'center', textAlign: 'center' } as const
  return (
    <Col g={14} style={{ width: 'min(100%, 470px)' }}>
      <Pick v={s} set={setS} of={{ skeleton: 'Loading', spinner: 'Waiting', progress: 'Uploading', empty: 'Empty', partial: 'One item', errorstate: 'Failed', offline: 'Offline', success: 'Worked' }} style={{ alignSelf: 'center', justifyContent: 'center' }} />
      <Win title="Messages" style={{ maxWidth: 400, margin: 'auto' }}>
        <Col p={18} g={14} style={{ height: 280 }}>
          {s === 'offline' && (
            <Row data-w="offline" data-at="b" className="fadein" j="center" p="7px" style={{ margin: '-18px -18px 0', background: 'var(--ink)', color: 'var(--bg)', fontSize: 13.5, fontWeight: 600 }}>
              <WifiOff size={15} /> You are offline. Showing saved messages.
            </Row>
          )}
          {s === 'skeleton' && (
            <Col data-w="skeleton" data-at="tl" g={18}>
              {[0, 1, 2, 3].map((i) => (
                <Row key={i} data-w={i === 1 ? 'shimmer' : undefined} data-at="r" className="shim" style={{ borderRadius: 8 }}>
                  <L w={42} h={42} />
                  <Col g={9} f={1}>
                    <L w="46%" h={10} />
                    <L w={['88%', '72%', '80%', '64%'][i]} h={10} />
                  </Col>
                </Row>
              ))}
            </Col>
          )}
          {s === 'spinner' && (
            <Col style={mid}>
              <span data-w="spinner" data-at="t">
                <LoaderCircle size={42} className="spin" color="var(--c)" />
              </span>
            </Col>
          )}
          {s === 'progress' && (
            <Col style={mid} g={12}>
              <Tx b>Uploading garden.mov</Tx>
              <div data-w="progress" data-at="t" style={{ width: '78%', height: 10, borderRadius: 9, background: 'var(--s3)', overflow: 'hidden' }}>
                <div style={{ width: n + '%', height: '100%', background: 'var(--c)', transition: 'width 90ms linear' }} />
              </div>
              <Tx m style={{ fontVariantNumeric: 'tabular-nums' }}>
                {n}%
              </Tx>
            </Col>
          )}
          {s === 'empty' && (
            <Col data-w="empty" data-at="t" style={mid} g={10}>
              <Inbox size={44} color="var(--ct)" strokeWidth={1.6} />
              <Tx b s={17}>
                No messages yet
              </Tx>
              <Tx m>When someone writes to you, it shows up here.</Tx>
              <Btn v="main">Write the first one</Btn>
            </Col>
          )}
          {s === 'errorstate' && (
            <Col data-w="errorstate" data-at="t" style={mid} g={10}>
              <AlertTriangle size={42} color="var(--bad)" strokeWidth={1.7} />
              <Tx b s={17}>
                We could not load your messages
              </Tx>
              <Tx m>The server did not answer in time.</Tx>
              <Btn data-w="retry" data-at="r" onClick={() => setS('skeleton')}>
                <RefreshCw size={16} /> Retry
              </Btn>
            </Col>
          )}
          {(s === 'success' || s === 'offline' || s === 'partial') &&
            [0, 1, 2].slice(0, s === 'partial' ? 1 : 3).map((i) => (
              <Row key={i} className="fadein" data-w={s === 'partial' ? 'partial' : undefined} data-at="b">
                <Av t={s === 'partial' ? '?' : 'NTR'[i]} s={42} />
                <Col g={1} f={1}>
                  <b>{['Noor', 'Tomas', 'Rin'][i]}</b>
                  <Tx m>{['See you at six', 'Sent the photos', 'That works'][i]}</Tx>
                </Col>
                {i === 0 && s === 'success' && (
                  <Btn v="icon" aria-label="Like" data-w="optimistic" data-at="t" onClick={() => setLike(!like)}>
                    <Ic i={Heart} fill={like ? 'var(--c)' : 'none'} color={like ? 'var(--c)' : undefined} />
                  </Btn>
                )}
              </Row>
            ))}
          {s === 'success' && (
            <Row data-w="success" data-at="t" className="fadein" j="center" p="10px" style={{ marginTop: 'auto', borderRadius: 10, background: 'color-mix(in oklab, var(--ok) 16%, var(--s1))', color: 'var(--ok)', fontWeight: 650 }}>
              <Check size={18} /> All caught up
            </Row>
          )}
        </Col>
      </Win>
    </Col>
  )
}

const ORDERS = [
  ['1042', 'Noor', 84, 'Paid'],
  ['1041', 'Tomas', 32, 'Pending'],
  ['1040', 'Rin', 210, 'Paid'],
  ['1039', 'Ada', 56, 'Failed'],
  ['1038', 'Leo', 120, 'Paid'],
] as const
function Table() {
  const [by, setBy] = useState<1 | 2>(2)
  const [up, setUp] = useState(false)
  const [picked, setPicked] = useState<string[]>(['1040'])
  const [paid, setPaid] = useState(false)
  const [tight, setTight] = useState(false)
  const rows = useMemo(() => ORDERS.filter((o) => !paid || o[3] === 'Paid').sort((a, b) => (a[by] > b[by] ? 1 : -1) * (up ? 1 : -1)), [by, up, paid])
  const pad = { padding: `${tight ? 4 : 9}px 12px`, transition: 'padding 240ms var(--out)' }
  const box = (on: boolean, fn: () => void, w?: string) => (
    <button type="button" role="checkbox" aria-checked={on} aria-label="Pick" data-w={w} data-at="l" onClick={fn} style={{ display: 'grid', placeItems: 'center', width: 18, height: 18, borderRadius: 5, background: on ? 'var(--c)' : 'none', border: on ? 0 : '2px solid var(--ink3)', color: 'var(--ci)' }}>
      {on && <Check size={13} strokeWidth={3.5} />}
    </button>
  )
  return (
    <Col g={12} style={{ width: 'min(100%, 580px)' }}>
      <Row wrap j="space-between">
        <button type="button" className="chip" data-w="filter" data-at="t" aria-pressed={paid} onClick={() => setPaid(!paid)}>
          <SlidersHorizontal size={14} /> Only paid
        </button>
        <Tick on={tight} set={setTight} data-w="density" data-at="t">
          Compact rows
        </Tick>
        <Btn data-w="export" data-at="t">
          <Share size={15} /> Export
        </Btn>
      </Row>
      <Bx g={0} style={{ overflow: 'auto', height: 268 }}>
        <table className="tb">
          <thead data-w="stickyhead" data-at="tl" style={{ position: 'sticky', top: 0, background: 'var(--s2)', zIndex: 1 }}>
            <tr>
              <th style={pad}>{box(picked.length === rows.length, () => setPicked(picked.length ? [] : rows.map((r) => r[0])))}</th>
              <th style={pad}>
                <span data-w="colhead" data-at="t">
                  Order
                </span>
              </th>
              {([1, 2] as const).map((k) => (
                <th key={k} style={{ ...pad, textAlign: k === 2 ? 'right' : 'left' }}>
                  <button type="button" data-w={k === 2 ? 'sort' : undefined} data-at="t" onClick={() => (by === k ? setUp(!up) : setBy(k))} style={{ fontWeight: 600, display: 'inline-flex', gap: 4, alignItems: 'center' }}>
                    {k === 1 ? 'Name' : 'Amount'}
                    <ArrowUp size={13} style={{ opacity: by === k ? 1 : 0.25, rotate: up ? '0deg' : '180deg', transition: 'rotate 240ms var(--out)' }} />
                  </button>
                </th>
              ))}
              <th style={pad}>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((o, i) => (
              <tr key={o[0]} data-w={i === 1 ? 'row' : undefined} data-at="r" style={{ background: picked.includes(o[0]) ? 'color-mix(in oklab, var(--c) 10%, transparent)' : undefined }}>
                <td style={pad}>{box(picked.includes(o[0]), () => setPicked(picked.includes(o[0]) ? picked.filter((x) => x !== o[0]) : [...picked, o[0]]), i === 0 ? 'rowselect' : undefined)}</td>
                <td style={pad}>#{o[0]}</td>
                <td style={pad}>
                  <span data-w={i === 2 ? 'cell' : undefined} data-at="r">
                    {o[1]}
                  </span>
                </td>
                <td style={{ ...pad, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>${o[2]}</td>
                <td style={pad}>
                  <b data-w={i === 0 ? 'status' : undefined} data-at="r" style={{ padding: '2px 9px', borderRadius: 6, fontSize: 13, color: { Paid: 'var(--ok)', Pending: 'light-dark(#8a5a00, #ffc95c)', Failed: 'var(--bad)' }[o[3]], background: { Paid: 'color-mix(in oklab, var(--ok) 15%, transparent)', Pending: 'color-mix(in oklab, #d99000 18%, transparent)', Failed: 'color-mix(in oklab, var(--bad) 13%, transparent)' }[o[3]] }}>
                    {o[3]}
                  </b>
                </td>
              </tr>
            ))}
            <tr data-w="total" data-at="l" style={{ fontWeight: 700 }}>
              <td style={pad} />
              <td style={pad}>Total</td>
              <td style={pad} />
              <td style={{ ...pad, textAlign: 'right' }}>${rows.reduce((s, r) => s + r[2], 0)}</td>
              <td style={pad} />
            </tr>
          </tbody>
        </table>
      </Bx>
      <Row data-w="bulk" data-at="t" j="space-between" p="8px 8px 8px 16px" style={{ alignSelf: 'center', width: 300, borderRadius: 12, background: 'var(--ink)', color: 'var(--bg)', opacity: picked.length ? 1 : 0.35, transition: 'opacity 200ms' }}>
        {picked.length} picked
        <Btn disabled={!picked.length} style={{ background: 'color-mix(in oklab, var(--bg) 18%, transparent)', minHeight: 34 }}>
          <Trash2 size={15} /> Delete
        </Btn>
      </Row>
    </Col>
  )
}

const D = [38, 52, 47, 66, 88, 72]
const E = [30, 41, 44, 50, 58, 61]
function Charts({ sel }: SceneProps) {
  const [k, setK] = useState<'bar' | 'line' | 'donut'>('bar')
  const [h, setH] = useState(4)
  useEffect(() => {
    if (sel === 'bar' || sel === 'line' || sel === 'donut') setK(sel)
    else if (sel && k === 'donut' && !['stat', 'sparkline', 'legend'].includes(sel)) setK('bar')
  }, [sel]) // eslint-disable-line react-hooks/exhaustive-deps
  const X = (i: number) => 66 + i * 78
  const Y = (v: number) => 210 - v * 1.75
  const path = (a: number[]) => a.map((v, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(v)}`).join(' ')
  return (
    <Bx p={20} g={12} style={{ width: 'min(100%, 560px)' }}>
      <Row j="space-between" wrap a="flex-start">
        <Row g={14}>
          <Col data-w="stat" data-at="tl" g={0}>
            <Tx m>Orders</Tx>
            <Row g={8} a="baseline">
              <b style={{ font: '700 32px/1.1 var(--display)', letterSpacing: '-.03em' }}>363</b>
              <Tx b style={{ color: 'var(--ok)' }}>
                up 28%
              </Tx>
            </Row>
          </Col>
          <svg data-w="sparkline" data-at="t" width="76" height="34" viewBox="0 0 76 34" aria-hidden>
            <path d="M2 28 L14 22 L26 25 L38 14 L50 17 L62 6 L74 9" fill="none" stroke="var(--c)" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
        </Row>
        <Pick v={k} set={setK} of={{ bar: 'Bars', line: 'Line', donut: 'Donut' }} />
      </Row>
      <Row data-w="legend" data-at="l" g={14} style={{ fontSize: 13.5, alignSelf: 'flex-start' }}>
        <Row g={6}>
          <i style={{ width: 11, height: 11, borderRadius: 3, background: 'var(--c)' }} /> {k === 'donut' ? 'Paid' : 'This year'}
        </Row>
        <Row g={6}>
          <i style={{ width: 11, height: 11, borderRadius: 3, background: 'var(--s3)' }} /> {k === 'donut' ? 'Free' : 'Last year'}
        </Row>
      </Row>
      {k === 'donut' ? (
        <svg viewBox="0 0 520 240" className="fadein" style={{ width: '100%' }} role="img" aria-label="64 percent paid">
          <g data-w="donut" data-at="tr" transform="rotate(-90 260 120)">
            <circle cx="260" cy="120" r="78" fill="none" stroke="var(--s3)" strokeWidth="34" />
            <circle cx="260" cy="120" r="78" fill="none" stroke="var(--c)" strokeWidth="34" strokeDasharray={`${490 * 0.64} 490`} />
          </g>
          <text x="260" y="131" textAnchor="middle" fontSize="32" fontWeight="700" fill="var(--ink)">
            64%
          </text>
        </svg>
      ) : (
        <svg viewBox="0 0 520 240" className="fadein" style={{ width: '100%', overflow: 'visible' }} role="img" aria-label="Orders per month">
          <g data-w="gridline" data-at="r">
            {[25, 50, 75, 100].map((v) => (
              <line key={v} x1="40" x2="500" y1={Y(v)} y2={Y(v)} stroke="var(--line)" strokeWidth="1.5" />
            ))}
          </g>
          <g data-w="yaxis" data-at="tl" fontSize="13" fill="var(--ink3)" textAnchor="end">
            {[0, 50, 100].map((v) => (
              <text key={v} x="32" y={Y(v) + 4}>
                {v}
              </text>
            ))}
          </g>
          <g data-w="xaxis" data-at="br" fontSize="13" fill="var(--ink3)" textAnchor="middle">
            <line x1="40" x2="500" y1="210" y2="210" stroke="var(--line2)" strokeWidth="1.5" />
            {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((m, i) => (
              <text key={m} x={X(i)} y="230">
                {m}
              </text>
            ))}
          </g>
          <g data-w={k} data-at="bl">
            {k === 'bar' ? (
              D.map((v, i) => (
                <g key={i} onPointerEnter={() => setH(i)}>
                  <rect x={X(i) - 22} y={Y(E[i])} width="20" height={210 - Y(E[i])} rx="3" fill="var(--s3)" />
                  <rect data-w={i === 0 ? 'datapoint' : undefined} data-at="t" x={X(i) + 1} y={Y(v)} width="20" height={210 - Y(v)} rx="3" fill="var(--c)" opacity={h === i ? 1 : 0.72} />
                </g>
              ))
            ) : (
              <>
                <path d={path(E)} fill="none" stroke="var(--s3)" strokeWidth="4" strokeLinejoin="round" />
                <path data-w="series" data-at="r" d={path(D)} fill="none" stroke="var(--c)" strokeWidth="4" strokeLinejoin="round" />
                {D.map((v, i) => (
                  <circle key={i} data-w={i === 0 ? 'datapoint' : undefined} data-at="t" cx={X(i)} cy={Y(v)} r={h === i ? 7.5 : 5.5} fill="var(--c)" stroke="var(--s1)" strokeWidth="3" onPointerEnter={() => setH(i)} />
                ))}
              </>
            )}
          </g>
          {k === 'bar' && <rect data-w="series" data-at="t" x={X(1) + 1} y={Y(D[1])} width="20" height={210 - Y(D[1])} fill="transparent" onPointerEnter={() => setH(1)} />}
          <g data-w="annotation" data-at="l">
            <text x={X(3) - 18} y="26" fontSize="13.5" fontWeight="650" fill="var(--ink)" textAnchor="end">
              Spring sale
            </text>
            <path d={`M${X(3) - 12} 22 Q${X(4) - 30} 20 ${X(4) - 4} ${Y(D[4]) - 6}`} fill="none" stroke="var(--ink)" strokeWidth="1.6" />
          </g>
          <g data-w="charttip" data-at="r" style={{ transition: 'transform 260ms var(--out)', transform: `translate(${Math.min(X(h) + 30, 418)}px, ${Math.max(10, Y(D[h]) - 6)}px)` }}>
            <rect width="86" height="32" rx="8" fill="var(--ink)" />
            <text x="43" y="21" fontSize="13.5" fontWeight="650" fill="var(--bg)" textAnchor="middle">
              {D[h]} orders
            </text>
          </g>
        </svg>
      )}
    </Bx>
  )
}

export default { page: Page, buttons: Buttons, slider: Slider, forms: Forms, overlays: Overlays, nav: Nav, cards: Cards, states: States, table: Table, charts: Charts }
