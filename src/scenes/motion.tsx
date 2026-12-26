import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { ArrowDown, Heart, Lock, MessageCircle, PartyPopper, Play, Vibrate } from 'lucide-react'
import { calm } from '../lib'
import { Btn, Bx, Col, Dial, Ic, L, Lines, Pic, Pick, Row, Tick, Tx, Win, useWhen, type SceneProps } from '../ui/kit'

const EASE: Record<string, (t: number) => number> = { linear: (t) => t, easein: (t) => t ** 3, easeout: (t) => 1 - (1 - t) ** 3, easeinout: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2) }
const N = 60
function Easing({ sel }: SceneProps) {
  const [k, setK] = useState<'linear' | 'easein' | 'easeout' | 'easeinout' | 'spring'>('easeout')
  const [ms, setMs] = useState(900)
  const [wait, setWait] = useState(0)
  const [st, setSt] = useState(180)
  const [da, setDa] = useState(12)
  const [jank, setJank] = useState(false)
  const [run, setRun] = useState(0)
  const a = useRef<HTMLDivElement>(null)
  const b = useRef<HTMLDivElement>(null)
  const dot = useRef<SVGCircleElement>(null)
  useWhen(sel, { linear: () => setK('linear'), easein: () => setK('easein'), easeout: () => setK('easeout'), easeinout: () => setK('easeinout'), spring: () => setK('spring'), overshoot: () => (setK('spring'), setDa(9)), stiffness: () => setK('spring'), damping: () => setK('spring'), jank: () => (setK('linear'), setJank(true)), delay: () => setWait(400) })
  const pts = useMemo(() => {
    if (k !== 'spring') return Array.from({ length: N + 1 }, (_, i) => EASE[k](i / N))
    let [x, v] = [0, 0]
    const out = [0]
    for (let i = 0; i < N; i++) {
      for (let s = 0; s < 20; s++) ((v += (st * (1 - x) - da * v) * (1.4 / N / 20)), (x += v * (1.4 / N / 20)))
      out.push(x)
    }
    return out
  }, [k, st, da])
  const go = () => setRun((r) => r + 1)
  useEffect(() => {
    const t = setTimeout(go, 160)
    return () => clearTimeout(t)
  }, [k, ms, wait, st, da, jank])
  useEffect(() => {
    if (!run || calm()) return
    const t0 = performance.now()
    let id = 0
    const step = (now: number) => {
      // The page can remove this scene one frame before the cleanup below runs.
      if (!a.current || !b.current || !dot.current) return
      let t = Math.max(0, Math.min(1, (now - t0 - wait) / ms))
      if (jank) t = Math.floor(t * 7) / 7
      const y = pts[Math.round(t * N)]
      a.current.style.left = `calc(${y * 86}% )`
      b.current.style.left = `calc(${t * 86}% )`
      dot.current.setAttribute('cx', String(20 + t * 210))
      dot.current.setAttribute('cy', String(140 - y * 100))
      if (now - t0 < wait + ms + 60) id = requestAnimationFrame(step)
    }
    id = requestAnimationFrame(step)
    return () => cancelAnimationFrame(id)
  }, [run]) // eslint-disable-line react-hooks/exhaustive-deps
  const lane = (ref: typeof a, t: string, on: boolean, w: string) => (
    <div data-w={w} data-at="tr" style={{ position: 'relative', height: 46, borderRadius: 12, background: 'var(--s2)' }}>
      <Tx m s={13} style={{ position: 'absolute', right: 12, top: 13 }}>
        {t}
      </Tx>
      <div ref={ref} style={{ position: 'absolute', left: 0, top: 5, width: 36, height: 36, borderRadius: 10, marginLeft: 5, background: on ? 'var(--c)' : 'var(--ink3)' }} />
    </div>
  )
  const spring = k === 'spring'
  return (
    <Col g={16} style={{ width: 'min(100%, 560px)' }}>
      <Pick v={k} set={setK} of={{ linear: 'Linear', easein: 'Ease in', easeout: 'Ease out', easeinout: 'In and out', spring: 'Spring' }} style={{ alignSelf: 'center', justifyContent: 'center' }} />
      <Row wrap g={24}>
        <svg viewBox="0 0 250 160" style={{ flex: '1 1 230px', maxWidth: 280, overflow: 'visible' }} role="img" aria-label="Position over time">
          <path d="M20 10V140H240" fill="none" stroke="var(--line2)" strokeWidth="2" />
          <path d="M20 40H240" stroke="var(--line2)" strokeWidth="1.5" strokeDasharray="4 5" />
          <path data-w={spring ? 'spring' : k} data-at="c" d={pts.map((y, i) => `${i ? 'L' : 'M'}${20 + (i / N) * 210} ${140 - y * 100}`).join(' ')} fill="none" stroke="var(--c)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          {spring && <ellipse data-w="overshoot" data-at="t" cx={20 + (pts.indexOf(Math.max(...pts)) / N) * 210} cy={140 - Math.max(...pts) * 100 + 4} rx="22" ry="12" fill="transparent" />}
          <circle ref={dot} cx="20" cy="140" r="7" fill="var(--s1)" stroke="var(--c)" strokeWidth="4" />
          <text x="240" y="157" textAnchor="end" fontSize="12" fill="var(--ink3)">
            time
          </text>
        </svg>
        <Col f="1 1 200px" g={4}>
          <Dial t="Duration" w="duration" at="r" v={ms} set={setMs} min={150} max={2400} step={50} unit="ms" />
          <Dial t="Delay" w="delay" at="r" v={wait} set={setWait} min={0} max={1200} step={100} unit="ms" />
          {spring ? (
            <>
              <Dial t="Stiffness" w="stiffness" at="r" v={st} set={setSt} min={40} max={500} step={10} />
              <Dial t="Damping" w="damping" at="r" v={da} set={setDa} min={3} max={40} />
            </>
          ) : (
            <Tick on={jank} set={setJank} data-w="jank" data-at="r">
              Drop frames
            </Tick>
          )}
        </Col>
      </Row>
      {lane(a, { linear: 'linear', easein: 'ease in', easeout: 'ease out', easeinout: 'ease in and out', spring: 'spring' }[k], true, 'curve')}
      {lane(b, 'constant speed', false, 'plain')}
      <Btn v="main" onClick={go} style={{ alignSelf: 'center' }}>
        <Play size={16} fill="currentColor" /> Race again
      </Btn>
    </Col>
  )
}

const KINDS = { fade: 'Fade', slide: 'Slide', scalein: 'Scale', stagger: 'Stagger', crossfade: 'Crossfade', shared: 'Shared element', collapse: 'Expand', flip: 'Flip' }
type Kind = keyof typeof KINDS
function Transitions({ sel }: SceneProps) {
  const [k, setK] = useState<Kind>('stagger')
  const [on, setOn] = useState(true)
  const [loop, setLoop] = useState(false)
  const [less, setLess] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const head = useRef<HTMLElement>(null)
  const play = (dir: boolean, kind = k) => {
    setOn(dir)
    const el = box.current
    if (!el || calm()) return
    const parts = [...el.querySelectorAll<HTMLElement>('[data-tile]')]
    const from: Record<string, Keyframe> = { fade: { opacity: 0 }, slide: { opacity: 0, transform: 'translateX(120px)' }, scalein: { opacity: 0, transform: 'scale(.6)' }, stagger: { opacity: 0, transform: 'translateY(34px)' }, flip: { transform: 'rotateY(180deg)' } }
    const start = from[kind]
    const ms = dir ? 480 : 260
    if (start)
      parts.forEach((p, i) => {
        p.getAnimations().forEach((x) => x.cancel())
        const f = less ? { opacity: 0 } : start
        const end = { opacity: 1, transform: 'none' }
        p.animate(dir ? [f, end] : [end, f], { duration: ms, delay: kind === 'stagger' ? i * 90 : 0, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both', iterations: loop ? Infinity : 1, direction: loop ? 'alternate' : 'normal' })
      })
    head.current?.animate([{ left: dir ? '0%' : '100%' }, { left: dir ? '100%' : '0%' }], { duration: ms + (kind === 'stagger' ? 270 : 0), fill: 'forwards', easing: 'linear', iterations: loop ? Infinity : 1, direction: loop ? 'alternate' : 'normal' })
  }
  useWhen(sel, { ...Object.fromEntries(Object.keys(KINDS).map((x) => [x, () => setK(x as Kind)])), enter: () => play(true), exit: () => play(false), loop: () => setLoop(true), reduced: () => setLess(true) })
  useEffect(() => {
    const t = setTimeout(() => play(true), 60)
    return () => clearTimeout(t)
  }, [k, loop, less]) // eslint-disable-line react-hooks/exhaustive-deps
  const tr = less ? 'none' : 'all 460ms var(--out)'
  const tiles = (n: number) =>
    Array.from({ length: n }, (_, i) => (
      <div key={k + i} data-tile style={{ flex: 1, maxWidth: n === 1 ? 210 : undefined }}>
        <Bx p={10} g={9}>
          <Pic k={i} style={{ height: 96 }} />
          <L w="80%" />
          <L w="50%" />
        </Bx>
      </div>
    ))
  return (
    <Col g={14} style={{ width: 'min(100%, 560px)' }}>
      <Pick v={k} set={setK} of={KINDS} style={{ justifyContent: 'center' }} />
      <div ref={box} data-w={k} data-at="tl" style={{ position: 'relative', height: 214, borderRadius: 16, background: 'var(--s2)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, padding: 18, overflow: 'hidden', perspective: 900 }}>
        {k === 'stagger' && tiles(4)}
        {(k === 'fade' || k === 'slide' || k === 'scalein' || k === 'flip') && tiles(1)}
        {k === 'crossfade' && [0, 2].map((i) => <Pic key={i} k={i} style={{ position: 'absolute', inset: 18, opacity: (i === 0) === on ? 1 : 0, transition: 'opacity 600ms', borderRadius: 12 }} />)}
        {k === 'shared' && (
          <>
            <div onClick={() => setOn(!on)} style={{ position: 'absolute', cursor: 'pointer', left: on ? 18 : 32, top: on ? 18 : 74, width: on ? 'calc(100% - 36px)' : 66, height: on ? 178 : 66, transition: tr }}>
              <Pic k={0} style={{ height: '100%' }} />
            </div>
            <Col g={10} style={{ position: 'absolute', left: 116, right: 34, top: 88, opacity: on ? 0 : 1, transition: 'opacity 200ms' }}>
              <L />
              <L w="60%" />
            </Col>
          </>
        )}
        {k === 'collapse' && (
          <Bx p={16} g={0} style={{ width: 300, alignSelf: 'flex-start' }}>
            <Row j="space-between" onClick={() => setOn(!on)} style={{ cursor: 'pointer' }}>
              <b>Can I return it?</b>
              <ArrowDown size={17} style={{ rotate: on ? '180deg' : '0deg', transition: tr }} />
            </Row>
            <div style={{ display: 'grid', gridTemplateRows: on ? '1fr' : '0fr', transition: less ? 'none' : 'grid-template-rows 380ms var(--out)' }}>
              <div style={{ overflow: 'hidden' }}>
                <p style={{ paddingTop: 10 }}>Yes, for 30 days. We pay for the box and the stamp, and you get your money back.</p>
              </div>
            </div>
          </Bx>
        )}
      </div>
      <div data-w="keyframes" data-at="t" style={{ position: 'relative', height: 30, margin: '0 20px' }}>
        <i style={{ position: 'absolute', inset: '14px 0', background: 'var(--line2)' }} />
        {[0, 50, 100].map((x) => (
          <i key={x} style={{ position: 'absolute', left: x + '%', top: 9, width: 12, height: 12, margin: '0 -6px', rotate: '45deg', background: 'var(--s1)', border: '2.5px solid var(--c)' }} />
        ))}
        <i ref={head} style={{ position: 'absolute', left: on ? '100%' : 0, top: 2, bottom: 2, width: 3, marginLeft: -1, borderRadius: 3, background: 'var(--ink)' }} />
      </div>
      <Row wrap j="center" g="10px 18px">
        <Btn v="main" data-w="enter" data-at="l" onClick={() => play(true)}>
          Bring it in
        </Btn>
        <Btn data-w="exit" data-at="r" onClick={() => play(false)}>
          Send it away
        </Btn>
        <Tick on={loop} set={setLoop} data-w="loop" data-at="t">
          Loop
        </Tick>
        <Tick on={less} set={setLess} data-w="reduced" data-at="r">
          Reduced motion
        </Tick>
      </Row>
    </Col>
  )
}

function Micro({ sel }: SceneProps) {
  const [like, setLike] = useState(0)
  const [bad, setBad] = useState(0)
  const [n, setN] = useState(1284)
  const [txt, setTxt] = useState('Hi! How can I help?')
  const [party, setParty] = useState(0)
  const rip = useRef<HTMLButtonElement>(null)
  const type = () => {
    const full = 'Hi! How can I help?'
    if (calm()) return
    let i = 0
    const t = setInterval(() => (setTxt(full.slice(0, ++i)), i >= full.length && clearInterval(t)), 45)
  }
  const count = () => {
    if (calm()) return
    const t0 = performance.now()
    const f = (now: number) => {
      const t = Math.min(1, (now - t0) / 900)
      setN(Math.round(1284 * (1 - (1 - t) ** 3)))
      if (t < 1) requestAnimationFrame(f)
    }
    requestAnimationFrame(f)
  }
  const wave = (x = 60, y = 22) => {
    if (calm()) return
    const s = document.createElement('i')
    s.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:20px;height:20px;margin:-10px;border-radius:50%;background:currentColor;pointer-events:none`
    rip.current!.append(s)
    s.animate([{ transform: 'scale(0)', opacity: 0.45 }, { transform: 'scale(16)', opacity: 0 }], { duration: 650, easing: 'ease-out' }).onfinish = () => s.remove()
  }
  useWhen(sel, { shake: () => setBad((b) => b + 1), countup: count, typewriter: type, confetti: () => setParty((p) => p + 1), ripple: () => wave(), micro: () => setLike((l) => l + 1) })
  const lean = (e: React.PointerEvent<HTMLElement>, f: (x: number, y: number) => string) => {
    const r = e.currentTarget.getBoundingClientRect()
    ;(e.currentTarget.firstElementChild as HTMLElement).style.transform = f((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5)
  }
  const still = (e: React.PointerEvent<HTMLElement>) => ((e.currentTarget.firstElementChild as HTMLElement).style.transform = '')
  const cell: CSSProperties = { display: 'grid', placeItems: 'center', minHeight: 102, position: 'relative' }
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, width: 'min(100%, 600px)' }}>
      <div style={cell}>
        <button type="button" key={like} data-w="micro" data-at="r" aria-label="Like" onClick={() => setLike(like + 1)} style={{ animation: like ? 'heart 520ms var(--spring)' : undefined }}>
          <Ic i={Heart} s={44} fill={like % 2 ? 'var(--c)' : 'none'} color={like % 2 ? 'var(--c)' : 'var(--ink2)'} />
        </button>
      </div>
      <div style={cell}>
        <Bx p={14} g={8} data-w="lift" data-at="tr" className="lifts" style={{ width: 128 }}>
          <b>Hover me</b>
          <L w="70%" />
        </Bx>
      </div>
      <div style={cell}>
        <Btn v="main" data-w="press" data-at="t" className="squish">
          Hold me down
        </Btn>
      </div>
      <div style={cell}>
        <button ref={rip} type="button" className="b" data-w="ripple" data-at="t" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); wave(e.clientX - r.left, e.clientY - r.top) }} style={{ position: 'relative', overflow: 'hidden', padding: '0 28px', color: 'var(--ct)' }}>
          Ripple
        </button>
      </div>
      <div style={cell}>
        <Row key={bad} data-w="shake" data-at="tr" className="fieldbox bad" onClick={() => setBad(bad + 1)} style={{ width: 138, cursor: 'pointer', animation: bad ? 'nope 380ms' : undefined }}>
          <Lock size={15} /> wrong one
        </Row>
      </div>
      <div style={{ ...cell, perspective: 500 }} onPointerMove={(e) => lean(e, (x, y) => `rotateY(${x * 34}deg) rotateX(${-y * 34}deg)`)} onPointerLeave={still}>
        <div data-w="tilt" data-at="tr" style={{ width: 118, height: 84, transition: 'transform 180ms var(--out)' }}>
          <Pic k={2} style={{ height: '100%', boxShadow: 'var(--lift)' }} />
        </div>
      </div>
      <div style={cell}>
        <button type="button" data-w="countup" data-at="r" onClick={count} style={{ font: '700 34px/1 var(--display)', fontVariantNumeric: 'tabular-nums', letterSpacing: '-.03em' }}>
          {n.toLocaleString()}
        </button>
      </div>
      <div style={cell}>
        <button type="button" data-w="typewriter" data-at="t" onClick={type} style={{ width: 144, minHeight: 44, textAlign: 'left', padding: '9px 13px', borderRadius: 13, background: 'var(--s2)' }}>
          {txt}
        </button>
      </div>
      <div style={cell}>
        <Btn data-w="confetti" data-at="t" onClick={() => setParty(party + 1)}>
          <PartyPopper size={18} /> Finished
        </Btn>
        {party > 0 && !calm() && (
          <div key={party} style={{ position: 'absolute', left: '50%', top: '50%', pointerEvents: 'none' }}>
            {Array.from({ length: 26 }, (_, i) => (
              <i key={i} style={{ position: 'absolute', width: 8, height: 5, background: ['var(--c)', '#facc15', '#2563eb', '#15803d'][i % 4], '--x': `${Math.cos(i * 2.4) * (40 + ((i * 37) % 60))}px`, '--y': `${Math.sin(i * 2.4) * 50 - 40}px`, '--r': `${i * 90}deg`, animation: 'party 1100ms cubic-bezier(.2,.7,.4,1) forwards' } as CSSProperties} />
            ))}
          </div>
        )}
      </div>
      <div style={cell}>
        <Row g={9}>
          <i data-w="pulse" data-at="l" style={{ width: 13, height: 13, borderRadius: 99, background: '#dc2626', animation: 'beat 1.4s ease-in-out infinite' }} /> <b>Live</b>
        </Row>
      </div>
      <div style={cell} onPointerMove={(e) => lean(e, (x, y) => `translate(${x * 34}px, ${y * 34}px)`)} onPointerLeave={still}>
        <div data-w="magnetic" data-at="tr" className="b main" style={{ transition: 'transform 220ms var(--out)' }}>
          Come near
        </div>
      </div>
      <div style={cell}>
        <Btn v="icon" data-w="haptic" data-at="r" aria-label="Vibrate" onClick={(e) => (navigator.vibrate?.(12), e.currentTarget.animate([{ translate: '0' }, { translate: '-2px' }, { translate: '2px' }, { translate: '0' }], { duration: 70, iterations: 2 }))} style={{ width: 52, height: 52 }}>
          <Vibrate size={24} />
        </Btn>
      </div>
    </div>
  )
}

function Scroll({ sel }: SceneProps) {
  const box = useRef<HTMLDivElement>(null)
  const [y, setY] = useState(0)
  const [hijack, setHijack] = useState(false)
  const [n, setN] = useState(0)
  useWhen(sel, { hijack: () => setHijack(true), parallax: () => box.current?.scrollTo({ top: 0 }), scrub: () => box.current?.scrollTo({ top: 560 }) })
  useEffect(() => {
    const el = box.current!
    // The bad idea on purpose: swallow the wheel and move by our own amount.
    const wheel = (e: WheelEvent) => hijack && (e.preventDefault(), el.scrollBy({ top: Math.sign(e.deltaY) * 3 }))
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [hijack])
  const max = 1010
  const turn = Math.max(0, Math.min(1, (y - 400) / 300))
  return (
    <Col g={12} style={{ width: 'min(100%, 520px)' }}>
      <Win url="hills.studio">
        <i data-w="progress" data-at="tr" style={{ position: 'absolute', zIndex: 5, left: 0, right: 0, top: 0, height: 4, background: 'var(--s2)' }}>
          <i style={{ display: 'block', height: '100%', width: `${Math.min(100, (y / max) * 100)}%`, background: 'var(--c)' }} />
        </i>
        <div ref={box} onScroll={(e) => setY(e.currentTarget.scrollTop)} style={{ height: 338, overflowY: 'auto', overflowX: 'hidden', position: 'relative', scrollbarWidth: 'thin' }}>
          <div data-w="parallax" data-at="tr" style={{ position: 'relative', height: 236, overflow: 'hidden', background: 'color-mix(in oklab, var(--c) 14%, var(--s1))' }}>
            <svg viewBox="0 0 500 236" preserveAspectRatio="xMidYMax slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', transform: `translateY(${y * 0.5}px)` }} aria-hidden>
              <circle cx="370" cy="74" r="34" fill="color-mix(in oklab, var(--c) 45%, var(--s1))" />
              <path d="M0 170 L120 70 L220 150 L330 60 L500 180 V236 H0Z" fill="color-mix(in oklab, var(--c) 34%, var(--s1))" />
            </svg>
            <svg viewBox="0 0 500 236" preserveAspectRatio="xMidYMax slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden>
              <path d="M0 200 Q130 130 260 190 T500 170 V240 H0Z" fill="color-mix(in oklab, var(--c) 72%, var(--s1))" />
            </svg>
            <b style={{ position: 'absolute', left: 20, top: 24, font: '700 32px/1 var(--display)', letterSpacing: '-.03em' }}>Hills</b>
            <Btn data-w="smooth" data-at="r" onClick={() => box.current?.scrollTo({ top: 640, behavior: calm() ? 'auto' : 'smooth' })} style={{ position: 'absolute', left: 20, top: 70, background: 'var(--s1)' }}>
              Glide down <ArrowDown size={15} />
            </Btn>
          </div>
          <Row data-w="sticky" data-at="b3" j="space-between" p="10px 20px" style={{ position: 'sticky', top: 0, zIndex: 3, background: 'var(--s1)', borderBottom: '1px solid var(--line)', fontWeight: 650 }}>
            Contents <Tx m s={13}>stays here</Tx>
          </Row>
          <div data-w="marquee" data-at="t1" onClick={() => setN(n + 1)} style={{ overflow: 'hidden', padding: '16px 0', background: 'var(--s2)' }}>
            <div className="drift" style={{ display: 'flex', width: 'max-content', gap: 44, fontWeight: 700, color: 'var(--ink3)' }}>
              {[0, 1].flatMap((i) => ['Harbor', 'Lumen', 'Oak & Co', 'Field Day', 'Tern', 'Moss'].map((t) => <span key={t + i}>{t}</span>))}
            </div>
          </div>
          <Row data-w="snapx" data-at="b1" g={12} p="16px 20px" style={{ overflowX: 'auto', scrollSnapType: 'x mandatory', scrollPadding: 20, scrollbarWidth: 'none' }}>
            {[0, 1, 2, 3].map((i) => (
              <Pic key={i} k={i} style={{ flex: '0 0 72%', height: 118, scrollSnapAlign: 'start' }} />
            ))}
          </Row>
          <div data-w="pinned" data-at="t3" style={{ height: 560, background: 'var(--s2)', position: 'relative' }}>
            <div style={{ position: 'sticky', top: 44, height: 280, display: 'grid', placeItems: 'center', perspective: 700 }}>
              <div data-w="scrub" data-at="r" style={{ width: 116, height: 190, borderRadius: 22, background: '#17191d', padding: 7, transform: `rotateY(${turn * 180}deg) scale(${0.9 + turn * 0.15})` }}>
                <div style={{ height: '100%', borderRadius: 16, background: 'var(--c)', display: 'grid', placeItems: 'center', color: 'var(--ci)', font: '700 26px/1 var(--display)', transform: turn > 0.5 ? 'scaleX(-1)' : undefined }}>{Math.round(turn * 100)}%</div>
              </div>
            </div>
          </div>
          <Col p={20} g={14} data-w="reveal" data-at="tr" style={{ opacity: y > 780 || sel === 'reveal' ? 1 : 0.05, transform: y > 780 || sel === 'reveal' ? 'none' : 'translateY(30px)', transition: 'all 600ms var(--out)' }}>
            <b style={{ fontSize: 20 }}>I waited for you to get here</b>
            <Lines n={3} />
          </Col>
        </div>
        <Btn v="main" data-w="fixed" data-at="tl" aria-label="Chat" style={{ position: 'absolute', right: 18, bottom: 14, width: 48, height: 48, padding: 0, borderRadius: 99, zIndex: 4 }}>
          <MessageCircle size={21} />
        </Btn>
      </Win>
      <Tick on={hijack} set={setHijack} data-w="hijack" data-at="r" style={{ alignSelf: 'center' }}>
        Hijack the scroll wheel
      </Tick>
    </Col>
  )
}
export default { easing: Easing, transitions: Transitions, micro: Micro, scroll: Scroll }
