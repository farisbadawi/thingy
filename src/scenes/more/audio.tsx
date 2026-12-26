import { useEffect, useRef, useState } from 'react'
import { Play, Square } from 'lucide-react'
import { Btn, Col, Dial, Pick, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

const HZ = 44100
const LEN = 4
const REST = 0.35
type Mix = { vol: number; squash: number; room: number; pan: number; low: number; mid: number; high: number; hiss: number; rate: number; mono: boolean; fade: boolean; tight: boolean }
const START: Mix = { vol: -4, squash: 0, room: 0, pan: 0, low: 0, mid: 0, high: 0, hiss: 0, rate: 44100, mono: false, fade: false, tight: true }
/** Four seconds of music worked out with plain maths: a drum, a shaker, a bass and plucked notes. */
let tune: [Float32Array, Float32Array] | null = null
function getTune() {
  if (tune) return tune
  const n = HZ * LEN
  const out: [Float32Array, Float32Array] = [new Float32Array(n), new Float32Array(n)]
  // Notes that ring past the end carry on at the start, so the loop has no seam.
  const add = (at: number, len: number, l: number, r: number, f: (t: number) => number) => {
    for (let i = 0; i < len * HZ; i++) { const k = (Math.round(at * HZ) + i) % n; const v = f(i / HZ); out[0][k] += v * l; out[1][k] += v * r }
  }
  const s = (f: number, t: number) => Math.sin(2 * Math.PI * f * t)
  for (let b = 0; b < 8; b++) {
    if (b % 2 === 0) add(b / 2, 0.3, 0.5, 0.5, (t) => Math.sin(2 * Math.PI * (52 * t + 5 * (1 - Math.exp(-t * 28)))) * Math.exp(-t * 11))
    add(b / 2 + 0.25, 0.07, 0.05, 0.16, (t) => (Math.random() * 2 - 1) * Math.exp(-t * 70))
    add(b / 2, 0.42, 0.24, 0.24, (t) => { const f = [55, 55, 82.4, 82.4, 73.4, 73.4, 65.4, 65.4][b]; return (s(f, t) + 0.4 * s(f * 2, t)) * Math.exp(-t * 5) * Math.min(1, t * 200) })
  }
  ;[440, 523.3, 659.3, 523.3, 493.9, 659.3, 784, 659.3, 440, 587.3, 698.5, 587.3, 392, 523.3, 659.3, 784].forEach((f, i) => add(i / 4, 0.9, i % 2 ? 0.1 : 0.2, i % 2 ? 0.2 : 0.1, (t) => (s(f, t) + 0.35 * s(f * 2, t) + 0.12 * s(f * 3, t)) * Math.exp(-t * 6) * Math.min(1, t * 300)))
  return (tune = out)
}
/** The same chain for the drawing and for the speakers, so what you see is what you hear. */
function wire(ctx: BaseAudioContext, m: Mix) {
  const src = ctx.createBufferSource()
  const buf = ctx.createBuffer(2, Math.round(HZ * (LEN + (m.tight ? 0 : REST))), HZ)
  const hold = Math.round(HZ / m.rate)
  getTune().forEach((ch, c, all) => { const d = buf.getChannelData(c); for (let i = 0; i < ch.length; i++) { const k = i - (i % hold); d[i] = m.mono ? (all[0][k] + all[1][k]) / 2 : ch[k] } })
  src.buffer = buf
  src.loop = true
  const eq = (['lowshelf', 'peaking', 'highshelf'] as const).map((type, i) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = [180, 900, 4200][i]; return f })
  const comp = ctx.createDynamicsCompressor()
  const lift = ctx.createGain()
  const vol = ctx.createGain()
  const clip = ctx.createWaveShaper()
  clip.curve = new Float32Array([-1, 0, 1])
  const wet = ctx.createGain()
  const verb = ctx.createConvolver()
  const hz = ctx.sampleRate
  const tail = ctx.createBuffer(2, hz * 1.8, hz)
  for (const c of [0, 1]) { const d = tail.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp((-i / hz) * 3.4) }
  verb.buffer = tail
  const hiss = ctx.createBufferSource()
  const hb = ctx.createBuffer(1, HZ, HZ)
  const hd = hb.getChannelData(0)
  for (let i = 0; i < HZ; i++) hd[i] = Math.random() * 2 - 1
  hiss.buffer = hb
  hiss.loop = true
  const hg = ctx.createGain()
  const pan = ctx.createStereoPanner()
  const fade = ctx.createGain()
  src.connect(eq[0]).connect(eq[1]).connect(eq[2]).connect(comp).connect(lift).connect(vol)
  hiss.connect(hg).connect(vol)
  vol.connect(clip).connect(pan)
  vol.connect(verb).connect(wet).connect(pan)
  pan.connect(fade)
  const set = (p: Mix) => {
    const to = (a: AudioParam, v: number) => a.setTargetAtTime(v, ctx.currentTime, ctx.currentTime ? 0.015 : 0.0001)
    ;[p.low, p.mid, p.high].forEach((v, i) => to(eq[i].gain, v))
    to(comp.threshold, -p.squash * 0.4)
    to(comp.ratio, 1 + p.squash / 8)
    // Browsers already lift a squashed sound a little, so only the volume knob is added here.
    to(vol.gain, 10 ** (p.vol / 20) * 1.15)
    to(wet.gain, p.room / 70)
    to(hg.gain, p.hiss ? 10 ** ((p.hiss * 3.2 - 62) / 20) : 0)
    to(pan.pan, p.pan / 100)
  }
  set(m)
  if (m.fade) (fade.gain.setValueAtTime(0, ctx.currentTime), fade.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.5))
  return { out: fade, set, start: () => (src.start(), hiss.start()) }
}

export default function Sound({ sel }: SceneProps) {
  const [m, setM] = useState(START)
  const [on, setOn] = useState(false)
  const [peak, setPeak] = useState(0.5)
  const [lost, setLost] = useState(0)
  const cv = useRef<HTMLCanvasElement>(null)
  const head = useRef<HTMLDivElement>(null)
  const bars = useRef<(HTMLElement | null)[]>([])
  const live = useRef<{ ctx: AudioContext; set: (m: Mix) => void; raf: number } | null>(null)
  const job = useRef({ busy: false, again: false, m })
  job.current.m = m
  const stop = () => {
    if (!live.current) return
    cancelAnimationFrame(live.current.raf)
    void live.current.ctx.close()
    live.current = null
    bars.current.forEach((b) => b && (b.style.transform = 'scaleX(0)'))
    if (head.current) head.current.style.transform = 'translateX(0)'
    setOn(false)
  }
  const play = (mix: Mix) => {
    stop()
    const ctx = new AudioContext()
    const w = wire(ctx, mix)
    const quiet = ctx.createGain()
    quiet.gain.value = 0.22
    const cut = ctx.createChannelSplitter(2)
    const ears = [0, 1].map((c) => { const a = ctx.createAnalyser(); a.fftSize = 1024; w.out.connect(cut); cut.connect(a, c); return a })
    w.out.connect(quiet).connect(ctx.destination)
    w.start()
    const t0 = ctx.currentTime
    const span = LEN + (mix.tight ? 0 : REST)
    const data = new Float32Array(1024)
    const me = { ctx, set: w.set, raf: 0 }
    const draw = () => {
      ears.forEach((a, i) => { a.getFloatTimeDomainData(data); let p = 0; for (const v of data) p = Math.max(p, Math.abs(v)); const b = bars.current[i]; if (b) b.style.transform = `scaleX(${Math.min(1, Math.max(0, 1 + Math.log10(p + 1e-5) / 2.4))})` })
      if (head.current) head.current.style.transform = `translateX(${(((ctx.currentTime - t0) % span) / span) * 100}%)`
      me.raf = requestAnimationFrame(draw)
    }
    draw()
    live.current = me
    setOn(true)
  }
  useEffect(() => {
    const away = () => document.hidden && stop()
    document.addEventListener('visibilitychange', away)
    return () => (document.removeEventListener('visibilitychange', away), stop())
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const paint = async () => {
    const j = job.current
    if (j.busy) return void (j.again = true)
    j.busy = true
    const mix = j.m
    const span = LEN + (mix.tight ? 0 : REST)
    const off = new OfflineAudioContext(2, Math.round(span * HZ), HZ)
    const w = wire(off, mix)
    w.out.connect(off.destination)
    w.start()
    const got = await off.startRendering()
    j.busy = false
    const c = cv.current
    if (!c) return
    const g = c.getContext('2d')!
    const css = getComputedStyle(c)
    const [W, H] = [c.width, c.height]
    g.clearRect(0, 0, W, H)
    let [top, bad] = [0, 0]
    for (const ch of [0, 1]) {
      const d = got.getChannelData(ch)
      const mid = H * (ch ? 0.75 : 0.25)
      for (let x = 0; x < W; x += 3) {
        let p = 0
        for (let i = Math.floor((x / W) * d.length); i < ((x + 3) / W) * d.length; i++) p = Math.max(p, Math.abs(d[i] ?? 0))
        if (x > 9) top = Math.max(top, p)
        if (p > 0.995) bad++
        const h = Math.max(1.5, Math.min(1, p) * H * 0.22)
        g.fillStyle = css.getPropertyValue(p > 0.995 ? '--bad' : '--c')
        g.fillRect(x, mid - h, 2, h * 2)
      }
    }
    setPeak(top)
    setLost(bad)
    if (j.again) ((j.again = false), void paint())
  }
  useEffect(() => void paint(), [m]) // eslint-disable-line react-hooks/exhaustive-deps
  const put = (p: Partial<Mix>) => {
    const next = { ...m, ...p }
    setM(next)
    if (!live.current) return
    if ('rate' in p || 'mono' in p || 'fade' in p || 'tight' in p) play(next)
    else live.current.set(next)
  }
  useWhen(sel, { clippinga: () => lost || put({ vol: 10 }), headroom: () => lost && put({ vol: -6 }) })
  const room = -20 * Math.log10(Math.max(0.001, peak))
  const kbps = Math.round((m.rate * 16 * (m.mono ? 1 : 2)) / 1000)
  return (
    <Col g={12} style={{ width: 'min(100%, 604px)' }}>
      <Row g={14} wrap>
        <Btn v="main" onClick={() => (on ? stop() : play(m))} style={{ width: 108 }}>{on ? <Square size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />} {on ? 'Stop' : 'Play'}</Btn>
        <Col data-w="meter" data-at="t" g={4} f="1 1 150px">
          {['Left', 'Right'].map((t, i) => (
            <Row key={t} g={8} style={{ fontSize: 13 }}><span style={{ width: 34 }}>{t}</span><span style={{ flex: 1, height: 9, borderRadius: 5, background: 'linear-gradient(90deg, #2f9e58 72%, #e0a51b 72% 92%, #d2382f 92%)', overflow: 'hidden', position: 'relative' }}><i style={{ position: 'absolute', inset: 0, background: 'var(--s3)', transform: 'none' }} /><i ref={(e) => void (bars.current[i] = e)} style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, #2f9e58 72%, #e0a51b 72% 92%, #d2382f 92%)', transform: 'scaleX(0)', transformOrigin: '0 0' }} /></span></Row>
          ))}
        </Col>
        <Tx s={13} data-w="bitrate" data-at="b" style={{ width: 150, fontVariantNumeric: 'tabular-nums' }}><b>{kbps.toLocaleString('en-US')} kbps</b><br /><span style={{ color: 'var(--ink3)' }}>{m.rate.toLocaleString('en-US')} × 16 bits × {m.mono ? 1 : 2}</span></Tx>
      </Row>
      <div style={{ position: 'relative', height: 142, borderRadius: 12, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line2)', overflow: 'hidden' }}>
        <canvas ref={cv} data-w="waveform" data-at="tl" width={1200} height={284} role="img" aria-label="The sound, drawn as a shape" style={{ display: 'block', width: '100%', height: '100%' }} />
        <i style={{ position: 'absolute', inset: '3% 0 auto', borderTop: '1.5px dashed var(--line2)' }} />
        <Tx s={13} m style={{ position: 'absolute', right: 8, top: 5, padding: '0 5px', borderRadius: 4, background: 'var(--s1)' }}>0 dB, the limit</Tx>
        {lost > 0 ? <span data-w="clippinga" data-at="b" style={{ position: 'absolute', left: 8, top: 5, padding: '1px 7px', borderRadius: 5, background: 'var(--bad)', color: 'var(--s1)', fontSize: 13, fontWeight: 650 }}>Tops cut off</span>
          : <span data-w="headroom" data-at="b" style={{ position: 'absolute', left: 8, top: 5, padding: '1px 7px', borderRadius: 5, background: 'var(--s2)', fontSize: 13, fontWeight: 600 }}>{room.toFixed(1)} dB of room left</span>}
        <div ref={head} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}><i style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 2, background: 'var(--ink)' }} /></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(128px, 1fr))', gap: '4px 18px' }}>
        <Dial t="Volume" w="decibel" at="tl" v={m.vol} set={(vol) => put({ vol })} min={-30} max={18} unit=" dB" />
        <Dial t="Squash" w="compressora" at="tl" v={m.squash} set={(squash) => put({ squash })} min={0} max={100} unit="%" />
        <Dial t="Room" w="reverb" at="tl" v={m.room} set={(room) => put({ room })} min={0} max={100} unit="%" />
        <Dial t="Left or right" w="pan" at="tl" v={m.pan} set={(pan) => put({ pan })} min={-100} max={100} step={5} />
        <Dial t="Low" w="eq" at="tl" v={m.low} set={(low) => put({ low })} min={-18} max={12} unit=" dB" />
        <Dial t="Middle" v={m.mid} set={(mid) => put({ mid })} min={-18} max={12} unit=" dB" />
        <Dial t="High" v={m.high} set={(high) => put({ high })} min={-18} max={12} unit=" dB" />
        <Dial t="Hiss" w="noisefloor" at="tl" v={m.hiss} set={(hiss) => put({ hiss })} min={0} max={10} />
      </div>
      <Row wrap g="6px 14px" j="space-between">
        <Row data-w="samplerate" data-at="b" g={8}><Tx s={14}>Samples</Tx><Pick v={String(m.rate)} set={(r) => put({ rate: +r })} of={{ '4410': '4k', '11025': '11k', '44100': '44k' }} /></Row>
        <Tick on={m.mono} set={(mono) => put({ mono })} data-w="mono" data-at="b">Mono</Tick>
        <Tick on={m.fade} set={(fade) => put({ fade })} data-w="fadein" data-at="b">Fade in</Tick>
        <Tick on={m.tight} set={(tight) => put({ tight })} data-w="seamless" data-at="b">No gap</Tick>
      </Row>
    </Col>
  )
}
