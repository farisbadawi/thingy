import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as PE } from 'react'
import { BatteryFull, Bell, Camera, ChevronLeft, Copy, Droplet, Leaf, Lock, LockOpen, Mail, MessageCircle, Moon, Plus, Share, Truck, Wifi } from 'lucide-react'
import { Av, Btn, Bx, Col, L, Phone, Pic, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

type Place = 'lock' | 'home' | 'app' | 'plant'
const glass: CSSProperties = { background: 'color-mix(in oklab, var(--s1) 90%, transparent)', borderRadius: 16, boxShadow: '0 0 0 1px var(--line)' }
const THIRSTY = ['Desk fern', 'Tall palm', 'Moss ball']
const AppIcon = ({ s = 26 }: { s?: number }) => <i style={{ display: 'grid', placeItems: 'center', flex: 'none', width: s, height: s, borderRadius: s * 0.27, background: 'var(--c)', color: 'var(--ci)' }}><Leaf size={s * 0.55} /></i>
const layer = (on: boolean, from: string): CSSProperties => ({ position: 'absolute', transform: on ? 'none' : from, opacity: on ? 1 : 0, visibility: on ? 'visible' : 'hidden', transition: `transform 320ms var(--out), opacity 200ms, visibility 0s ${on ? 0 : 320}ms` })

/** Opens the right state when a word is picked from the list, but never undoes what a press inside the scene just did. */
function usePicked(sel: string | null, map: Record<string, () => void>) {
  const mine = useRef(-1e9)
  const now = () => void (mine.current = performance.now())
  useWhen(sel, Object.fromEntries(Object.entries(map).map(([k, f]) => [k, () => performance.now() - mine.current > 300 && f()])))
  return { onPointerUpCapture: now, onClickCapture: now }
}

export default function Outside({ sel }: SceneProps) {
  const [place, setPlace] = useState<Place>('lock')
  const [at, setAt] = useState('Desk fern')
  const [list, setList] = useState(THIRSTY)
  const [open, setOpen] = useState(false)
  const [acts, setActs] = useState(false)
  const [van, setVan] = useState(12)
  const [fresh, setFresh] = useState(false)
  const [menu, setMenu] = useState(false)
  const [share, setShare] = useState(false)
  const [ask, setAsk] = useState(false)
  const [may, setMay] = useState(true)
  const [quiet, setQuiet] = useState(false)
  const [say, setSay] = useState('Swipe up on the phone, or press Unlock.')
  const from = useRef<{ x: number; y: number } | null>(null)
  const held = useRef(0)
  useEffect(() => () => clearTimeout(held.current), [])
  const to = (p: Place, t = '') => (setPlace(p), setMenu(false), setShare(false), setAsk(false), t && setSay(t))
  const plant = (t: string, name = 'Desk fern') => (setAt(name), to('plant', t))
  const lock = (f?: () => void) => () => (place === 'lock' ? f?.() : (to('lock', 'Swipe up on the phone, or press Unlock.'), f?.()))
  const home = () => to('home', 'Press the leaf to open it, or hold it.')
  const full = () => list.length > 1 || setList(THIRSTY)
  const own = usePicked(sel, {
    lockscreen: lock(), lockwidget: lock(), liveactivity: lock(), notifgroup: () => (place === 'lock' && list.length > 1) || lock(() => (full(), setOpen(false)))(), notifaction: lock(() => (list.length || setList(THIRSTY), setActs(true))),
    homewidget: () => place === 'home' || home(), appicon: () => place === 'home' || home(), appbadge: () => (list.length || setList(THIRSTY), place === 'home' || home()), quickaction: () => (place === 'home' || home(), setMenu(true)),
    sharesheet: () => share || (plant('Pick a person or an app.'), setShare(true)), deeplinko: () => place === 'plant' || plant('Opened right at one plant.'), notifpermission: () => ask || (to('app', 'The phone asks. The app has to wait.'), setAsk(true)),
  })
  const drop = (t: string) => (setList(list.filter((x) => x !== t)), setActs(false), setSay(t + ' is done. The app never opened.'))
  const tap = (t: string) => (acts ? setActs(false) : list.length > 1 && !open ? (setOpen(true), setSay('Press one, or swipe the top one left.')) : plant(`Straight to ${t}, not the first screen.`, t))
  const send = () => {
    if (!may) return setSay('Nothing arrives. They said no.')
    const t = [...THIRSTY, 'Fig tree', 'Snake plant'].find((x) => !list.includes(x))
    if (t) setList([t, ...list])
    setSay(quiet ? 'It arrived without a sound. Focus is on.' : t ? `Ding. ${t} needs water.` : 'Ding. They already have five of these.')
  }
  const down = (e: PE) => (from.current = { x: e.clientX, y: e.clientY })
  const lift = (e: PE, onLeft?: () => void) => {
    const a = from.current
    if (!a) return
    const [dx, dy] = [e.clientX - a.x, e.clientY - a.y]
    if (onLeft && dx < -30 && Math.abs(dx) > Math.abs(dy)) onLeft()
    else if (dy < -45 && place === 'lock') to('home', 'Unlocked. Now press the leaf, or hold it.')
    else return
    from.current = null
  }
  const wide = { left: 9, right: 9 }
  const shown = open ? list.slice(0, 3) : list.slice(0, 1)
  return (
    <Row {...own} wrap g="14px 30px" j="center" style={{ width: 'min(100%, 560px)' }}>
      <Phone>
        <Row j="space-between" p="7px 20px 0" style={{ height: 30, fontSize: 13, fontWeight: 650, flex: 'none', position: 'relative', zIndex: 3 }}>9:41<Row g={3}>{quiet && <Moon size={13} fill="currentColor" />}<Wifi size={14} /> <BatteryFull size={17} /></Row></Row>
        <div data-w={place === 'lock' ? 'lockscreen' : undefined} data-at="tl" onPointerDown={(e) => (down(e), (e.target as Element).closest('button') || e.currentTarget.setPointerCapture(e.pointerId))} onPointerUp={(e) => lift(e)} style={{ ...layer(place === 'lock', 'translateY(-60px)'), inset: 0, touchAction: 'none', background: 'color-mix(in oklab, var(--c) 26%, var(--s1))' }}>
          <div style={{ textAlign: 'center', paddingTop: 34, font: '700 50px/1 var(--display)', letterSpacing: '-.03em' }}>9:41</div>
          <Row data-w={place === 'lock' ? 'lockwidget' : undefined} data-at="r" g={6} style={{ width: 'max-content', margin: '8px auto 0', height: 34, padding: '0 12px', borderRadius: 99, background: 'color-mix(in oklab, var(--s1) 60%, transparent)', fontSize: 13, fontWeight: 650 }}><Droplet size={16} color="var(--ct)" />{list.length} thirsty</Row>
          <Col data-w={place === 'lock' ? 'liveactivity' : undefined} data-at="l" p="9px 12px" g={7} style={{ ...glass, position: 'absolute', ...wide, top: 144 }}>
            <Row j="space-between" style={{ fontSize: 13 }}><b>Your fern is coming</b><b style={{ color: 'var(--ct)' }}>{van ? van + ' min' : 'here'}</b></Row>
            <div style={{ position: 'relative', height: 20 }}><i style={{ position: 'absolute', left: 0, right: 0, top: 9, height: 4, borderRadius: 9, background: 'var(--s3)' }} /><div style={{ position: 'absolute', inset: '0 22px 0 0', transform: `translateX(${100 - (van / 12) * 100}%)`, transition: 'transform 400ms var(--out)' }}><Truck size={20} color="var(--ct)" style={{ background: 'var(--s1)' }} /></div></div>
          </Col>
          <div data-w={place === 'lock' && list.length > 1 ? 'notifgroup' : undefined} data-at="br" style={{ position: 'absolute', ...wide, top: 226, height: open ? 176 : 66 }}>
            {list.length > 1 && !open && <i style={{ ...glass, position: 'absolute', inset: '10px 10px 0', height: 58, opacity: 0.75 }} />}
            {!list.length && <Tx s={13} style={{ display: 'block', textAlign: 'center', paddingTop: 18 }}>No messages</Tx>}
            {shown.map((t, i) => (
              <div key={t} style={{ position: 'absolute', left: 0, right: 0, top: i * 60 }}>
                {i === 0 && (
                  <Row g={5} data-w={acts && place === 'lock' ? 'notifaction' : undefined} data-at="tr" style={{ position: 'absolute', right: 0, top: 0, height: 56, visibility: acts ? 'visible' : 'hidden' }}>
                    <button type="button" onClick={() => drop(t)} style={{ ...glass, height: 56, width: 54, fontSize: 13, fontWeight: 650 }}>Done</button>
                    <button type="button" onClick={() => (setActs(false), setSay('It will come back in an hour.'))} style={{ ...glass, height: 56, width: 54, fontSize: 13, fontWeight: 650 }}>In 1 h</button>
                  </Row>
                )}
                <Row g={8} p="0 10px" onPointerDown={(e) => (e.stopPropagation(), down(e))} onPointerUp={(e) => (e.stopPropagation(), lift(e, () => i === 0 && setActs(true)))} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && tap(t)} onClick={() => from.current && tap(t)} style={{ ...glass, background: 'var(--s1)', position: 'relative', height: 56, cursor: 'pointer', transform: i === 0 && acts ? 'translateX(-118px)' : 'none', transition: 'transform 260ms var(--out)', userSelect: 'none' }}>
                  <AppIcon /><span style={{ fontSize: 13, lineHeight: 1.3 }}><b>{t} needs water</b><br /><Tx m s={13}>{list.length > 1 && !open ? `and ${list.length - 1} more` : 'swipe left or press'}</Tx></span>
                </Row>
              </div>
            ))}
          </div>
        </div>
        <Col g={16} style={{ ...layer(place === 'home', 'translateY(60px)'), inset: 0, padding: '46px 16px 0', background: 'color-mix(in oklab, var(--c) 26%, var(--s1))' }}>
          <Bx data-w={place === 'home' ? 'homewidget' : undefined} data-at="tr" p="12px 14px" g={3}><Tx m s={13}>Water next</Tx><b style={{ font: '700 21px/1.1 var(--display)' }}>{list[0] ?? 'Nobody'}</b><Tx s={13} m>{fresh ? 'updated just now' : 'updated at 8:00'}</Tx></Bx>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 13 }}>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => i ? <i key={i} style={{ aspectRatio: 1, borderRadius: 12, background: 'var(--s3)' }} /> : (
              <div key={i} style={{ position: 'relative' }}>
                <button type="button" aria-label="Fern. Press to open, hold for shortcuts" data-w={place === 'home' ? 'appicon' : undefined} data-at="bl" onPointerDown={() => (held.current = window.setTimeout(() => ((held.current = 0), setMenu(true)), 420))} onPointerUp={() => clearTimeout(held.current)} onClick={() => (held.current || !menu) && to('app', 'Opened on the first screen. The number is gone.')} style={{ width: '100%', aspectRatio: 1, display: 'grid', touchAction: 'none' }}><AppIcon s={42} /></button>
                {list.length > 0 && <i className="bdg" data-w={place === 'home' ? 'appbadge' : undefined} data-at="tr" style={{ fontStyle: 'normal', pointerEvents: 'none' }}>{list.length}</i>}
              </div>
            ))}
          </div>
          <Bx data-w={menu ? 'quickaction' : undefined} data-at="br" g={0} style={{ ...layer(menu, 'scale(.9)'), transformOrigin: 'top left', left: 16, top: 206, width: 164, overflow: 'hidden' }}>
            {([['Add a plant', Plus], ['Water all', Droplet]] as const).map(([t, I], i) => <button key={t} type="button" onClick={() => (i && setList([]), to(i ? 'home' : 'app', i ? 'All watered, from the icon.' : 'Opened, ready to add a plant.'))} style={{ display: 'flex', justifyContent: 'space-between', padding: '11px 13px', fontSize: 14, borderTop: i ? '1px solid var(--line)' : 0 }}>{t}<I size={16} /></button>)}
          </Bx>
        </Col>
        <Col g={11} style={{ ...layer(place === 'app' || place === 'plant', 'scale(.94)'), inset: 0, padding: '38px 14px 0', background: 'var(--s1)' }}>
          <Row j="space-between" style={{ height: 30 }}><button type="button" aria-label="Go to the home screen" onClick={() => to('home', 'Press the leaf, or hold it.')}><ChevronLeft size={21} color="var(--ct)" /></button><b>{place === 'plant' ? at : 'My plants'}</b><button type="button" aria-label="Share" onClick={() => (setPlace('plant'), setShare(true))}><Share size={19} color="var(--ct)" /></button></Row>
          {place === 'plant' ? (
            <><Tx mono s={13} data-w="deeplinko" data-at="b" style={{ alignSelf: 'center', color: 'var(--ct)', fontVariantLigatures: 'none' }}>fern://plants/{at.toLowerCase().replace(' ', '-')}</Tx><Pic k={0} style={{ height: 130 }} /><Tx b>Give it one cup of water</Tx><L w="90%" /><L w="60%" /></>
          ) : (
            THIRSTY.map((t, i) => <Row key={t} style={{ height: 50, borderBottom: '1px solid var(--line)' }}><Pic k={i} style={{ width: 36, height: 36 }} />{t}</Row>)
          )}
          <Col data-w={share ? 'sharesheet' : undefined} data-at="tr" g={12} p="14px 14px 26px" style={{ ...layer(share, 'translateY(110%)'), left: 0, right: 0, bottom: 0, background: 'var(--s2)', borderRadius: '20px 20px 0 0' }}>
            <Row j="space-between">{['Noor', 'Sam', 'Ana', 'Leo'].map((p) => <button key={p} type="button" onClick={() => (setShare(false), setSay('Sent the fern to ' + p + '.'))} style={{ fontSize: 13, display: 'grid', justifyItems: 'center', gap: 3 }}><Av t={p[0]} s={38} />{p}</button>)}</Row>
            <Row j="space-between">{[MessageCircle, Mail, Camera, Copy].map((I, i) => <button key={i} type="button" aria-label={['Message', 'Mail', 'Save picture', 'Copy link'][i]} onClick={() => (setShare(false), setSay(['Opened Messages.', 'Opened Mail.', 'Picture saved.', 'Link copied.'][i]))} style={{ display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 11, background: 'var(--s1)' }}><I size={19} /></button>)}</Row>
          </Col>
        </Col>
        <Col data-w={ask ? 'notifpermission' : undefined} data-at="tr" g={0} style={{ ...layer(ask, 'scale(.94)'), left: 18, right: 18, top: 130, borderRadius: 18, background: 'var(--s2)', boxShadow: '0 0 0 1px var(--line2), 0 24px 50px -12px rgba(0,0,0,.45)', textAlign: 'center', overflow: 'hidden', zIndex: 5 }}>
          <Tx s={14} style={{ padding: 15 }}><b>Fern wants to send you notifications</b><br />Only when a plant is thirsty.</Tx>
          <Row g={0} style={{ borderTop: '1px solid var(--line2)' }}>{['Do not allow', 'Allow'].map((t, i) => <button key={t} type="button" onClick={() => (setMay(!!i), setAsk(false), setSay(i ? 'Good. Now messages can arrive.' : 'No more messages. Only the phone settings can undo it.'))} style={{ flex: 1, height: 42, fontSize: 13.5, fontWeight: i ? 700 : 500, color: 'var(--ct)', borderLeft: i ? '1px solid var(--line2)' : 0 }}>{t}</button>)}</Row>
        </Col>
        <i style={{ position: 'absolute', left: '50%', bottom: 7, width: 88, height: 5, marginLeft: -44, borderRadius: 9, background: 'var(--ink)', pointerEvents: 'none' }} />
      </Phone>
      <Col g={8} style={{ flex: '1 1 220px', maxWidth: 290 }}>
        <Btn v="main" onClick={() => (place === 'lock' ? to('home', 'Press the leaf to open it, or hold it.') : to('lock', 'Locked. The app is closed.'))}>{place === 'lock' ? <LockOpen size={16} /> : <Lock size={16} />} {place === 'lock' ? 'Unlock' : 'Lock the phone'}</Btn>
        <Row g={8}><Btn onClick={send} style={{ flex: 1, padding: 0 }}><Bell size={16} /> Send a message</Btn><Btn onClick={() => (setVan(van ? van - 4 : 12), setSay('The card changed by itself. No new message.'))} style={{ flex: 1, padding: 0 }}><Truck size={16} /> Move the van</Btn></Row>
        <Row g={8}><Btn data-w="silentpush" data-at="tr" onClick={() => (setFresh(true), setSay('Nothing showed. Only the box on the home screen is newer.'))} style={{ flex: 1, padding: 0 }}>Send a hidden one</Btn><Btn onClick={() => (to('app', 'The phone asks. The app has to wait.'), setAsk(true))} style={{ flex: 1, padding: 0 }}>May I send?</Btn></Row>
        <Tick on={quiet} set={setQuiet} data-w="focusmode" data-at="r">Do not disturb me</Tick>
        <Tx s={14} role="status" style={{ height: 40, color: 'var(--ink2)' }}>{say}</Tx>
      </Col>
    </Row>
  )
}
