import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as PE } from 'react'
import { Download, Play, Scissors, Square, Trash2 } from 'lucide-react'
import { Btn, Col, Dial, Pick, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

type Shot = 'baker' | 'bread' | 'oven'
type Clip = { id: number; shot: Shot; from: number; to: number }
const FPS = 24
const LONG = 13
const FADE = 0.7
const CLIPS: Clip[] = [{ id: 1, shot: 'baker', from: 0, to: 7 }, { id: 2, shot: 'bread', from: 0, to: 5 }]
const NAMES: Record<Shot, string> = { baker: 'Rosa talks', bread: 'Slicing', oven: 'Oven' }
const HUE: Record<Shot, string> = { baker: '#c9583f', bread: '#b0812c', oven: '#6a63b5' }
const CODECS = { h264: ['H.264', 10], h265: ['H.265', 6], prores: ['ProRes', 147] } as const
const spans = (list: Clip[]) => { let at = 0; return list.map((c) => ({ ...c, at, end: (at += c.to - c.from) })) }

/** Draws one frame of a shot, 320 by 180. The same time always gives the same picture. */
function frame(g: CanvasRenderingContext2D, shot: Shot, t: number, zoom: number) {
  const box = (c: string, x: number, y: number, w: number, h: number, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill() }
  const oval = (c: string, x: number, y: number, a: number, b: number, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill() }
  g.save()
  if (shot === 'baker') {
    box('#d8cdbd', 0, 0, 320, 180); box('#c3b49e', 0, 132, 320, 48)
    for (const y of [30, 74]) { box('#8a6a4c', 214, y + 26, 92, 6); for (let i = 0; i < 4; i++) oval(['#c98a45', '#b97836'][i % 2], 226 + i * 22, y + 19, 11, 8) }
    const [lean, arm] = [Math.sin(t * 1.1) * 13, Math.sin(t * 2.3) * 20]
    g.translate(118 + lean, 0)
    box('#e9e4da', -44, 108, 88, 90, 24); box('#4f6d8c', -26, 124, 52, 60, 6)
    g.strokeStyle = '#e9e4da'; g.lineWidth = 18; g.lineCap = 'round'
    g.beginPath(); g.moveTo(38, 124); g.quadraticCurveTo(72, 138, 70, 112 + arm); g.stroke()
    oval('#c68f68', 70, 104 + arm, 10, 11)
    box('#c68f68', -11, 92, 22, 24, 6); oval('#c68f68', 0, 74, 26, 31); oval('#2f2320', 0, 50, 29, 17); oval('#2f2320', -24, 66, 8, 20)
    box('#f7f4ee', -24, 30, 48, 18, 8)
    oval('#2a1c18', -9, 74, 2.8, 3.6); oval('#2a1c18', 11, 74, 2.8, 3.6); oval('#8c3b34', 1, 90, 8, 1.5 + Math.abs(Math.sin(t * 7) * Math.sin(t * 2.9)) * 6)
  } else if (shot === 'bread') {
    g.translate(160, 90); g.scale(zoom, zoom); g.translate(-160, -90)
    box('#8b6242', 0, 0, 320, 180); for (let i = 0; i < 5; i++) box('#7d5638', 0, 18 + i * 38, 320, 3)
    const k = (t % 2.5) / 2.5
    const cut = Math.min(3, Math.floor(t / 2.5) + 1)
    oval('#5c3f2a', 170, 122, 104, 22); oval('#c07f3a', 168, 100, 96, 42); oval('#d79a4d', 160, 88, 80, 26)
    for (let i = 0; i < 4; i++) { g.strokeStyle = '#f0c98a'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(118 + i * 28, 74); g.lineTo(130 + i * 28, 98); g.stroke() }
    for (let i = 0; i < cut; i++) { oval('#b57434', 58 - i * 13, 112 + i * 5, 14, 30, 0.16); oval('#f4e2bd', 56 - i * 13, 112 + i * 5, 10, 25, 0.16) }
    const y = 26 + Math.sin(k * Math.PI) * 58
    box('#dfe3e8', 78, y - 10, 13, 72, 4); box('#3a2a22', 75, y - 40, 18, 34, 5)
  } else {
    box('#33363d', 0, 0, 320, 180); box('#1b1c20', 44, 34, 232, 116, 12); box('#6b2f14', 52, 42, 216, 100, 8)
    const up = Math.min(1, t / 3) * 14
    for (const x of [104, 160, 216]) { box('#a8743c', x - 24, 124 - 18 - up, 48, 20 + up, 13); box('#d29a55', x - 18, 126 - 18 - up, 34, 6, 3) }
    box('#8f969f', 56, 126, 208, 4); box('#c9ced6', 70, 14, 180, 8, 4)
    g.fillStyle = `rgba(255,150,50,${0.16 + Math.sin(t * 5) * 0.03})`; g.fillRect(52, 42, 216, 100)
  }
  g.restore()
}

export default function Video({ sel }: SceneProps) {
  const [clips, setClips] = useState(CLIPS)
  const [pick, setPick] = useState<number | null>(1)
  const [now, setNow] = useState(1.5)
  const [playing, setPlaying] = useState(false)
  const [over, setOver] = useState(8.6)
  const [fade, setFade] = useState(true)
  const [title, setTitle] = useState(true)
  const [safe, setSafe] = useState(false)
  const [warm, setWarm] = useState(0)
  const [zoom, setZoom] = useState(1.5)
  const [codec, setCodec] = useState<keyof typeof CODECS>('h264')
  const [out, setOut] = useState<'no' | 'busy' | 'done'>('no')
  const [note, setNote] = useState('Drag the line on the timeline, then press Cut.')
  const cv = useRef<HTMLCanvasElement>(null)
  const line = useRef<HTMLDivElement>(null)
  const grab = useRef<{ x: number; at: number } | null>(null)
  const list = spans(clips)
  const total = list.at(-1)?.end ?? 0
  const at = Math.min(now, Math.max(0, total - 0.01))
  const seams = list.slice(1).map((c, i) => ({ t: c.at, jump: c.shot === list[i].shot && c.from - list[i].to > 0.2, soft: c.shot !== list[i].shot }))
  const jump = seams.find((s) => s.jump)
  useEffect(() => {
    const g = cv.current!.getContext('2d')!
    g.setTransform(2, 0, 0, 2, 0, 0)
    g.globalAlpha = 1
    const show = (c: (typeof list)[number], t: number) => frame(g, c.shot, c.from + t - c.at, 1 + (zoom - 1) * Math.max(0, Math.min(1, (c.from + t - c.at - 0.6) / 3.6)))
    const c = list.find((q) => at < q.end)
    if (!c) return void ((g.fillStyle = '#111'), g.fillRect(0, 0, 320, 180))
    show(c, at)
    const next = list[list.indexOf(c) + 1]
    if (fade && next && next.shot !== c.shot && c.end - at < FADE) ((g.globalAlpha = 1 - (c.end - at) / FADE), show({ ...next, at: c.end - FADE }, at), (g.globalAlpha = 1))
    if (at >= over && at < over + 2.6) frame(g, 'oven', at - over, 1)
    if (warm) ((g.globalCompositeOperation = 'soft-light'), (g.fillStyle = warm > 0 ? `rgba(255,140,30,${warm / 110})` : `rgba(20,110,210,${-warm / 110})`), g.fillRect(0, 0, 320, 180), (g.globalCompositeOperation = 'source-over'))
    if (title && at > 0.6 && at < 4) {
      g.fillStyle = '#be123c'; g.fillRect(20, 132, 4, 30)
      g.fillStyle = 'rgba(16,17,20,.86)'; g.fillRect(24, 132, 122, 30)
      g.fillStyle = '#fff'; g.font = '700 13px system-ui'; g.fillText('Rosa', 32, 145); g.font = '11px system-ui'; g.fillText('Baker, Corner Loaf', 32, 157)
    }
  })
  useEffect(() => {
    if (!playing) return
    let raf = 0
    const t0 = performance.now() - at * 1000
    const go = (n: number) => {
      const t = Math.floor(((n - t0) / 1000) * FPS) / FPS
      if (t >= total) return (setNow(0), setPlaying(false))
      setNow(t)
      raf = requestAnimationFrame(go)
    }
    raf = requestAnimationFrame(go)
    return () => cancelAnimationFrame(raf)
  }, [playing]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (out !== 'busy') return
    const id = setTimeout(() => setOut('done'), 1300)
    return () => clearTimeout(id)
  }, [out])
  const scrub = (e: PE) => {
    if (!e.buttons) return
    const r = line.current!.getBoundingClientRect()
    setPlaying(false)
    setNow(Math.round(Math.max(0, Math.min(total, ((e.clientX - r.left) / r.width) * LONG)) * FPS) / FPS)
  }
  const split = () => {
    const c = list.find((q) => at > q.at + 0.15 && at < q.end - 0.15)
    if (!c || clips.length > 6) return setNote('Move the line to the middle of a clip first.')
    const mid = c.from + at - c.at
    const id = Math.max(...clips.map((q) => q.id)) + 1
    setClips(clips.flatMap((q) => (q.id === c.id ? [{ ...q, to: mid }, { ...q, id, from: mid }] : [q])))
    setPick(id)
    setNote('Now it is two clips. Cut again, then delete the piece in between.')
  }
  const remove = () => {
    if (clips.length < 2 || pick === null) return
    const next = clips.filter((q) => q.id !== pick)
    setClips(next)
    setPick(null)
    setOut('no')
    setNote(spans(next).some((c, i, a) => i && c.shot === a[i - 1].shot && c.from > a[i - 1].to + 0.2) ? 'A jump cut: Rosa leaps. Drag the Oven clip over it to hide it.' : 'The gap closed by itself. Everything after it moved up.')
  }
  useWhen(sel, {
    jumpcut: () => jump || (setClips([{ id: 1, shot: 'baker', from: 0, to: 2.6 }, { id: 3, shot: 'baker', from: 4.2, to: 7 }, CLIPS[1]]), setNow(2.6)),
    transitionv: () => (setFade(true), seams.some((q) => q.soft) || setClips(CLIPS)), lowerthird: () => (setTitle(true), setPlaying(false), setNow(1.5)), safeareav: () => setSafe(true), keyframev: () => clips.some((c) => c.shot === 'bread') || setClips(CLIPS),
  })
  const pc = (t: number) => `${(t / LONG) * 100}%`
  const bar = (from: number, to: number, c: string): CSSProperties => ({ position: 'absolute', top: 2, bottom: 2, left: pc(from), width: `calc(${pc(to - from)} - 2px)`, borderRadius: 6, background: c, color: '#fff', fontSize: 13, fontWeight: 600, padding: '0 8px', overflow: 'hidden', whiteSpace: 'nowrap', textAlign: 'left', textOverflow: 'ellipsis' })
  const lane: CSSProperties = { position: 'relative', height: 32, borderRadius: 6, background: 'var(--s2)' }
  const bread = list.find((c) => c.shot === 'bread')
  const f = Math.round(at * FPS)
  const two = (n: number) => String(n).padStart(2, '0')
  const size = (CODECS[codec][1] * total) / 8
  const slide = (e: PE) => { if (grab.current) setOver(Math.max(0, Math.min(LONG - 2.6, grab.current.at + ((e.clientX - grab.current.x) / line.current!.getBoundingClientRect().width) * LONG))) }
  return (
    <Col g={9} style={{ width: 'min(100%, 604px)' }}>
      <style>{'.say2{display:block;height:21px}@container stage (max-width:520px){.say2{height:42px}.codecs .pick button{padding:0 8px}}'}</style>
      <Row wrap g={14} a="stretch">
        <div style={{ position: 'relative', flex: '1 1 300px', maxWidth: 326, aspectRatio: '16/9', borderRadius: 10, overflow: 'hidden', background: '#111' }}>
          <canvas ref={cv} width={640} height={360} role="img" aria-label="The film at this moment" style={{ display: 'block', width: '100%', height: '100%' }} />
          {title && at > 0.6 && at < 4 && <div data-w="lowerthird" data-at="r" style={{ position: 'absolute', left: '6.2%', top: '73%', width: '39.5%', height: '17%' }} />}
          {safe && <div data-w="safeareav" data-at="tl" style={{ position: 'absolute', inset: '5%', border: '1.5px dashed #fff', mixBlendMode: 'difference' }} />}
        </div>
        <Col f="1 1 200px" g={12} j="center">
          <Row j="space-between" g={10}>
            <Btn v="main" aria-label={playing ? 'Stop' : 'Play'} onClick={() => setPlaying(!playing)} style={{ width: 46, padding: 0 }}>{playing ? <Square size={15} fill="currentColor" /> : <Play size={16} fill="currentColor" />}</Btn>
            <Tx mono s={16} data-w="timecode" data-at="t">00:{two(Math.floor(at / 60))}:{two(Math.floor(f / FPS) % 60)}:{two(f % FPS)}</Tx>
          </Row>
          <Row wrap g="12px 18px">
          <Dial t="Cold to warm" w="colorgrading" at="tl" v={warm} set={setWarm} min={-60} max={60} />
          <Dial t="Zoom at key 2" v={zoom} set={(v) => (setZoom(v), setPlaying(false), bread && setNow(Math.min(bread.end - 0.1, bread.at + 4.3 - bread.from)))} min={1} max={2.2} step={0.1} unit="×" />
          </Row>
        </Col>
      </Row>
      <Row wrap g="0 22px">
        <Tick on={title} set={setTitle}>Name on screen</Tick>
        <Tick on={safe} set={setSafe} data-w={safe ? undefined : 'safeareav'} data-at="t">Safe edge</Tick>
        <Tick on={fade} set={setFade} data-w={fade ? undefined : 'transitionv'} data-at="t">Blend the shots</Tick>
      </Row>
      <div data-w="timelinev" data-at="bl" style={{ padding: '6px 8px 8px', borderRadius: 11, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line2)' }}>
        <div ref={line} style={{ position: 'relative', display: 'grid', gap: 4 }}>
          <div onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), scrub(e))} onPointerMove={scrub} style={{ position: 'relative', height: 22, cursor: 'ew-resize', touchAction: 'none', background: `repeating-linear-gradient(90deg, var(--line2) 0 1.5px, transparent 1.5px calc(100% / ${LONG}))` }}>
            {[0, 4, 8, 12].map((s) => <Tx key={s} s={13} m style={{ position: 'absolute', left: `calc(${pc(s)} + 5px)`, top: 1, pointerEvents: 'none' }}>{s}s</Tx>)}
          </div>
          <div data-w="trackv" data-at="r" style={lane}>
            {title && <div style={{ ...bar(0.6, 4, '#4c5563'), lineHeight: '28px' }}>Name</div>}
            <button type="button" data-w="broll" data-at="t" onPointerDown={(e) => ((grab.current = { x: e.clientX, at: over }), e.currentTarget.setPointerCapture(e.pointerId))} onPointerMove={slide} onPointerUp={() => (grab.current = null)} onKeyDown={(e) => { const d = { ArrowLeft: -0.25, ArrowRight: 0.25 }[e.key]; if (d) (e.preventDefault(), setOver((v) => Math.max(0, Math.min(LONG - 2.6, v + d)))) }} style={{ ...bar(over, over + 2.6, HUE.oven), cursor: 'grab', touchAction: 'none' }}>Oven</button>
          </div>
          <div style={lane}>
            {list.map((c, i) => <button key={c.id} type="button" data-w={i ? undefined : 'clipv'} data-at="b" aria-pressed={pick === c.id} onClick={() => setPick(c.id)} style={{ ...bar(c.at, c.end, HUE[c.shot]), ...(c.shot === 'bread' && c.from < 0.6 && { paddingLeft: `calc(${pc(0.6 - c.from)} + 11px)` }), boxShadow: pick === c.id ? 'inset 0 0 0 3px var(--ink), inset 0 0 0 4.5px #fff' : 'none' }}>{NAMES[c.shot]}</button>)}
            {fade && seams.filter((s) => s.soft).slice(0, 1).map((s) => <svg key="f" data-w="transitionv" data-at="b" viewBox="0 0 40 28" preserveAspectRatio="none" style={{ position: 'absolute', left: pc(s.t - FADE), width: pc(FADE), top: 2, height: 28, background: '#fff', borderRadius: 4, pointerEvents: 'none' }}><path d="M0 28L40 0V28Z" fill={HUE.bread} /><path d="M0 0H40L0 28Z" fill={HUE.baker} /></svg>)}
            {jump && <i data-w="jumpcut" data-at="b" style={{ position: 'absolute', left: `calc(${pc(jump.t)} - 5px)`, top: -2, bottom: -2, width: 9, borderRadius: 4, background: 'var(--bad)', border: '2px solid #fff', pointerEvents: 'none' }} />}
            {bread && [0.6, 4.2].filter((k) => k > bread.from && k < bread.to).map((k) => <i key={k} data-w="keyframev" data-at="t" style={{ position: 'absolute', left: `calc(${pc(bread.at + k - bread.from)} - 6px)`, bottom: 5, width: 11, height: 11, background: '#fff', rotate: '45deg', borderRadius: 2, pointerEvents: 'none' }} />)}
          </div>
          <div style={{ ...lane, height: 24 }}>
            <svg viewBox="0 0 260 20" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, top: 2, width: pc(total), height: 20 }}><path d={Array.from({ length: 130 }, (_, i) => { const h = 2 + 8 * Math.abs(Math.sin(i * 1.7) * Math.sin(i * 0.31)); return `M${i * 2 + 1} ${10 - h}V${10 + h}` }).join('')} stroke="#2f8f6a" strokeWidth="1.3" /></svg>
          </div>
          <div data-w="playhead" data-at="tl" style={{ position: 'absolute', left: pc(at), top: 0, bottom: 0, width: 15, marginLeft: -7.5, pointerEvents: 'none' }}><i style={{ position: 'absolute', left: 6.5, top: 4, bottom: 0, width: 2, background: 'var(--ink)' }} /><i style={{ position: 'absolute', left: 0, top: 0, width: 15, height: 15, borderRadius: '4px 4px 8px 8px', background: 'var(--ink)' }} /></div>
        </div>
      </div>
      <Tx s={14} role="status" className="say2">{out === 'busy' ? 'Drawing every frame into one file.' : out === 'done' ? `corner-loaf.${codec === 'prores' ? 'mov' : 'mp4'} is ready: ${size.toFixed(0)} MB for ${total.toFixed(1)} seconds.` : note}</Tx>
      <Row wrap g={8}>
        <Btn data-w="cutv" data-at="b" onClick={split}><Scissors size={16} /> Cut</Btn>
        <Btn onClick={remove} disabled={pick === null || clips.length < 2}><Trash2 size={16} /> Delete</Btn>
        <Row className="codecs" data-w="codec" data-at="b" g={8} style={{ marginLeft: 'auto' }}><Pick v={codec} set={(c) => (setCodec(c), setOut('no'))} of={Object.fromEntries(Object.entries(CODECS).map(([k, v]) => [k, v[0]])) as Record<keyof typeof CODECS, string>} /></Row>
        <Btn data-w="exportv" data-at="b" disabled={out === 'busy'} onClick={() => setOut('busy')} style={{ width: 136, padding: 0 }}><Download size={16} className="hide-s" /> {out === 'busy' ? 'Working' : `Export ${size.toFixed(0)} MB`}</Btn>
      </Row>
    </Col>
  )
}
