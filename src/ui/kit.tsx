// Building blocks for scenes. Scenes mark a part with data-w="word-id"; the stage does the rest.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { calm, tap } from '../lib'

export type SceneProps = { sel: string | null }
type Div = HTMLAttributes<HTMLDivElement> & { 'data-w'?: string; 'data-at'?: string; 'data-n'?: string }
type Fx = Div & { g?: number | string; f?: string | number; j?: CSSProperties['justifyContent']; a?: CSSProperties['alignItems']; wrap?: boolean; p?: number | string }
const flex = (dir: 'row' | 'column') =>
  function Flex({ g = 10, f, j, a, wrap, p, style, ...rest }: Fx) {
    return <div {...rest} style={{ display: 'flex', flexDirection: dir, gap: g, flex: f, justifyContent: j, alignItems: a ?? (dir === 'row' ? 'center' : undefined), flexWrap: wrap ? 'wrap' : undefined, padding: p, minWidth: 0, ...style }} />
  }
export const Row = flex('row')
export const Col = flex('column')
/** A panel. */
export const Bx = ({ className = '', ...r }: Fx) => <Col {...r} className={'bx ' + className} />
/** A grey bar standing in for a line of text. */
export const L = ({ w = '100%', h = 8, s }: { w?: number | string; h?: number; s?: CSSProperties }) => <i className="ln" style={{ width: w, height: h, ...s }} />
export const Lines = ({ n = 3, g = 8 }: { n?: number; g?: number }) => (
  <Col g={g}>
    {Array.from({ length: n }, (_, i) => (
      <L key={i} w={i === n - 1 ? '62%' : i % 2 ? '94%' : '100%'} />
    ))}
  </Col>
)
type B = HTMLAttributes<HTMLButtonElement> & { v?: 'main' | 'quiet' | 'ghost' | 'danger' | 'icon'; 'data-w'?: string; 'data-at'?: string; disabled?: boolean }
export const Btn = ({ v = 'quiet', className = '', ...r }: B) => <button type="button" {...r} className={`b ${v} ${className}`} />
export const Tx = ({ s = 14, b, m, mono, style, ...r }: HTMLAttributes<HTMLSpanElement> & { s?: number; b?: boolean; m?: boolean; mono?: boolean; 'data-w'?: string; 'data-at'?: string }) => (
  <span {...r} style={{ fontSize: s, fontWeight: b ? 650 : undefined, color: m ? 'var(--ink3)' : undefined, fontFamily: mono ? 'var(--mono)' : undefined, lineHeight: 1.35, ...style }} />
)
export const Ic = ({ i: I, s = 18, ...r }: { i: LucideIcon; s?: number } & Omit<HTMLAttributes<SVGElement>, 'color'> & { 'data-w'?: string; 'data-at'?: string; fill?: string; color?: string; strokeWidth?: number }) => <I size={s} strokeWidth={2} aria-hidden {...(r as object)} />

/** A picture: hills under a sun, in the colour of the field. */
export const Pic = ({ k = 0, style, ...r }: Div & { k?: number }) => (
  <div {...r} className={'pic ' + (r.className ?? '')} style={style}>
    <svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <circle cx={[116, 44, 80, 128][k % 4]} cy={[34, 30, 26, 52][k % 4]} r={[13, 10, 15, 18][k % 4]} />
      <path d={['M0 78 Q34 40 70 66 T160 50 V100 H0Z', 'M0 60 Q44 82 84 56 T160 70 V100 H0Z', 'M0 84 L48 42 L78 68 L112 36 L160 80 V100 H0Z', 'M0 70 Q80 30 160 78 V100 H0Z'][k % 4]} />
      <path d={['M0 90 Q50 66 96 82 T160 76 V100 H0Z', 'M0 84 Q60 60 110 84 T160 88 V100 H0Z', 'M0 92 L60 72 L110 88 L160 74 V100 H0Z', 'M0 88 Q50 74 100 90 T160 84 V100 H0Z'][k % 4]} />
    </svg>
  </div>
)
export const Av = ({ t = 'M', s = 34, ...r }: Div & { t?: string; s?: number }) => (
  <div {...r} className="av" style={{ width: s, height: s, fontSize: s * 0.42, ...r.style }}>
    {t}
  </div>
)
export const Win = ({ url, title, children, style, bar = true, ...r }: Omit<Div, 'title'> & { url?: ReactNode; title?: ReactNode; bar?: boolean }) => (
  <div {...r} className="win" style={style}>
    {bar && (
      <div className="winbar">
        <i />
        <i />
        <i />
        {url !== undefined && <span className="url">{url}</span>}
        {title !== undefined && <span className="wintitle">{title}</span>}
      </div>
    )}
    <div className="winbody">{children}</div>
  </div>
)
export const Phone = ({ children, style, ...r }: Div) => (
  <div {...r} className="phone" style={style}>
    <div className="screen">{children}</div>
  </div>
)

/* ---------- Code with named parts: <<id|text>> marks a part, and marks can nest ---------- */
const KEY = /\b(const|let|var|function|return|if|else|for|while|of|in|new|class|extends|import|from|export|default|async|await|try|catch|throw|type|interface|def|SELECT|FROM|WHERE|JOIN|LEFT|ON|ORDER|BY|GROUP|LIMIT|AS|AND|DESC|INSERT|INTO|VALUES|COUNT|SUM|true|false|null|undefined|this|super|constructor|static|private)\b/
const LEX = new RegExp(`(//[^\\n]*|#[^\\n]*|/\\*[\\s\\S]*?\\*/)|('[^'\\n]*'|"[^"\\n]*"|\`[^\`]*\`)|${KEY.source}|\\b(\\d[\\d.]*)\\b|(<\\/?[A-Za-z][\\w.]*|\\/?>)`, 'g')
function paint(t: string, plain?: boolean): ReactNode[] {
  if (plain) return [t]
  const out: ReactNode[] = []
  let at = 0
  for (const m of t.matchAll(LEX)) {
    if (m.index > at) out.push(t.slice(at, m.index))
    out.push(
      <span key={m.index} className={m[1] ? 'k-com' : m[2] ? 'k-str' : m[3] ? 'k-key' : m[4] ? 'k-num' : 'k-tag'}>
        {m[0]}
      </span>,
    )
    at = m.index + m[0].length
  }
  out.push(t.slice(at))
  return out
}
export function parse(t: string, plain?: boolean, on?: (id: string) => string | undefined): ReactNode[] {
  const out: ReactNode[] = []
  let i = 0
  let n = 0
  while (i < t.length) {
    const s = t.indexOf('<<', i)
    if (s < 0) break
    out.push(<span key={n++}>{paint(t.slice(i, s), plain)}</span>)
    let depth = 1
    let e = s + 2
    while (depth && e < t.length) {
      if (t.startsWith('<<', e)) ((depth += 1), (e += 2))
      else if (t.startsWith('>>', e)) ((depth -= 1), (e += 2))
      else e += 1
    }
    const inner = t.slice(s + 2, e - 2)
    const bar = inner.indexOf('|')
    const [id, at] = inner.slice(0, bar).split('@')
    out.push(
      <span key={n++} data-w={id} data-at={at} className={'mk ' + (on?.(id) ?? '')}>
        {parse(inner.slice(bar + 1), plain, on)}
      </span>,
    )
    i = e
  }
  out.push(<span key={n}>{paint(t.slice(i), plain)}</span>)
  return out
}
export const Src = ({ t, plain, style, on, ...r }: Omit<HTMLAttributes<HTMLPreElement>, 'on'> & { t: string; plain?: boolean; on?: (id: string) => string | undefined; 'data-w'?: string; 'data-at'?: string }) => (
  <pre {...r} className="src" style={style}>
    {parse(t.replace(/^\n/, ''), plain, on)}
  </pre>
)

/* ---------- Boxes joined by lines that find their own way, however the layout wraps ---------- */
export const Node = ({ n, w, at, i: I, t, sub, on, ...r }: Omit<Div, 'on'> & { n: string; w?: string; at?: string; i?: LucideIcon; t: ReactNode; sub?: ReactNode; on?: boolean }) => (
  <div {...r} data-n={n} data-w={w} data-at={at} data-on={on ? '' : undefined} className={'node ' + (r.className ?? '')}>
    {I && <I size={20} aria-hidden />}
    <b>{t}</b>
    {sub && <small>{sub}</small>}
  </div>
)
export type Link = [from: string, to: string, word?: string, label?: string, dashed?: boolean]
/** `trip` is a list of links ("a>b") a packet travels each time `run` changes. Travel backwards with "b>a". */
export function Flow({ links, trip, run = 0, onStep, onDone, speed = 520, children, style, className = '', ...r }: Omit<Div, 'onStep'> & { links: Link[]; trip?: string[]; run?: number; onStep?: (i: number) => void; onDone?: () => void; speed?: number }) {
  const box = useRef<HTMLDivElement>(null)
  const dot = useRef<HTMLElement>(null)
  const [paths, setPaths] = useState<Record<string, { d: string; mx: number; my: number }>>({})
  useLayoutEffect(() => {
    const el = box.current!
    const draw = () => {
      const R = el.getBoundingClientRect()
      const k = R.width / el.offsetWidth || 1
      const at = (n: string) => {
        const q = el.querySelector(`[data-n="${n}"]`)?.getBoundingClientRect()
        return q && { x: (q.left - R.left) / k, y: (q.top - R.top) / k, w: q.width / k, h: q.height / k }
      }
      const out: typeof paths = {}
      for (const [f, t] of links) {
        const [a, b] = [at(f), at(t)]
        if (!a || !b) continue
        const [ax, ay, bx, by] = [a.x + a.w / 2, a.y + a.h / 2, b.x + b.w / 2, b.y + b.h / 2]
        const back = links.some(([p, q]) => p === t && q === f) ? (f < t ? -9 : 9) : 0
        // Sideways when the boxes sit side by side, up and down when they are stacked.
        const side = Math.max(a.x, b.x) - Math.min(a.x + a.w, b.x + b.w) > Math.max(a.y, b.y) - Math.min(a.y + a.h, b.y + b.h)
        const p = side ? [ax + (bx > ax ? a.w / 2 : -a.w / 2), ay + back, bx + (bx > ax ? -b.w / 2 : b.w / 2), by + back] : [ax + back, ay + (by > ay ? a.h / 2 : -a.h / 2), bx + back, by + (by > ay ? -b.h / 2 : b.h / 2)]
        const [m, n] = [(p[0] + p[2]) / 2, (p[1] + p[3]) / 2]
        out[f + '>' + t] = { d: side ? `M${p[0]} ${p[1]} C${m} ${p[1]} ${m} ${p[3]} ${p[2]} ${p[3]}` : `M${p[0]} ${p[1]} C${p[0]} ${n} ${p[2]} ${n} ${p[2]} ${p[3]}`, mx: m, my: n }
      }
      setPaths((o) => (JSON.stringify(o) === JSON.stringify(out) ? o : out))
    }
    draw()
    const ro = new ResizeObserver(draw)
    ro.observe(el)
    el.querySelectorAll('[data-n]').forEach((n) => ro.observe(n))
    return () => ro.disconnect()
  })
  const live = useRef({ onStep, onDone, paths, trip })
  live.current = { onStep, onDone, paths, trip }
  useEffect(() => {
    if (!run) return
    let off = false
    const el = dot.current!
    ;(async () => {
      const list = live.current.trip ?? []
      for (let i = 0; i < list.length && !off; i++) {
        live.current.onStep?.(i)
        const [f, t] = list[i].split('>')
        const p = live.current.paths[list[i]]
        const q = live.current.paths[t + '>' + f]
        if (!(p ?? q) || calm()) continue
        el.style.offsetPath = `path('${(p ?? q).d}')`
        el.style.opacity = '1'
        const span = p ? ['0%', '100%'] : ['100%', '0%']
        await el.animate([{ offsetDistance: span[0] }, { offsetDistance: span[1] }], { duration: speed, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'forwards' }).finished.catch(() => {})
      }
      if (off) return
      el.style.opacity = '0'
      live.current.onStep?.(list.length)
      live.current.onDone?.()
    })()
    return () => void (off = true)
  }, [run, speed])
  return (
    <div {...r} ref={box} className={'flow ' + className} style={style}>
      <svg className="wires" aria-hidden>
        {links.map(([f, t, w, , dash]) => {
          const p = paths[f + '>' + t]
          return (
            p && (
              <g key={f + t}>
                <path d={p.d} data-w={w} data-at="c" className={dash ? 'dash' : ''} />
                {w && <path d={p.d} data-w={w} data-at="c" className="reach" />}
              </g>
            )
          )
        })}
      </svg>
      {children}
      {links.map(([f, t, , label]) => {
        const p = paths[f + '>' + t]
        return (
          p &&
          label && (
            <span key={f + t} className="wirelabel" style={{ left: p.mx, top: p.my }}>
              {label}
            </span>
          )
        )
      })}
      <i className="packet" ref={dot as never} />
    </div>
  )
}

/** A choice between a few states of the scene. */
export function Pick<T extends string>({ v, set, of, ...r }: { v: T; set: (v: T) => void; of: readonly T[] | Record<T, string> } & Omit<Div, 'onChange'>) {
  const list = Array.isArray(of) ? (of as T[]).map((k) => [k, k] as const) : (Object.entries(of) as [T, string][])
  return (
    <div {...r} className="pick" role="group">
      {list.map(([k, l]) => (
        <button key={k} type="button" aria-pressed={k === v} onClick={() => set(k)}>
          {l}
        </button>
      ))}
    </div>
  )
}
/** A labelled slider for changing a number in the scene. */
export const Dial = ({ t, v, set, min, max, step = 1, unit = '', w, at }: { t: string; v: number; set: (v: number) => void; min: number; max: number; step?: number; unit?: string; w?: string; at?: string }) => (
  <label className="dial" data-w={w} data-at={at}>
    <span>
      {t} <b>{+v.toFixed(2)}{unit}</b>
    </span>
    <input type="range" min={min} max={max} step={step} value={v} style={{ '--f': `${((v - min) / (max - min)) * 100}%` } as CSSProperties} onChange={(e) => set(+e.target.value)} />
  </label>
)
export const Tick = ({ on, set, children, ...r }: Omit<Div, 'on'> & { on: boolean; set: (v: boolean) => void }) => (
  <div {...r} className="tick">
    <button type="button" role="switch" aria-checked={on} onClick={() => set(!on)}>
      <i />
      {children}
    </button>
  </div>
)
/** True for a while each time `go` is called. */
export function useFlash(ms = 1200): [boolean, () => void] {
  const [on, set] = useState(false)
  const t = useRef(0)
  useEffect(() => () => clearTimeout(t.current), [])
  return [on, () => (set(true), clearTimeout(t.current), (t.current = window.setTimeout(() => set(false), ms)))]
}

/**
 * Runs the matching action when a word is picked, so its part becomes visible.
 * Pressing a button in the scene also picks its word, but there the button has already done its job, so this stays out of the way.
 * With `listOnly` it stays out of the way for every press in the scene.
 */
export function useWhen(sel: string | null, map: Record<string, () => void>, listOnly = false) {
  useEffect(() => {
    if (sel && !(tap.id === sel && (tap.ctl || listOnly))) map[sel]?.()
  }, [sel]) // eslint-disable-line react-hooks/exhaustive-deps
}
