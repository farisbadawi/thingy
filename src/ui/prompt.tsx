import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { tick } from '../lib'
import type { Bit } from '../data/tools'

/** A prompt with parts you can swap or fill in. Hands the finished text to its children. */
export function Prompt({ bits, extra = '', children }: { bits: Bit[]; extra?: string; children: (text: string) => ReactNode }) {
  const [vals, setVals] = useState<Record<number, string>>({})
  const [own, setOwn] = useState<Record<number, true>>({})
  const [open, setOpen] = useState<{ slot: number; x: number; y: number } | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const menu = useRef<HTMLUListElement>(null)
  const put = (slot: number, v: string) => setVals((o) => ({ ...o, [slot]: v }))
  const text = bits.map((b) => ('text' in b ? b.text : (vals[b.slot] ?? '').trim() || b.options[0].t)).join('').trim() + extra
  useEffect(() => {
    if (!open) return
    menu.current?.querySelector<HTMLElement>('[aria-selected=true], button')?.focus({ preventScroll: true })
    const off = (e: Event) => !menu.current?.contains(e.target as Node) && setOpen(null)
    document.addEventListener('pointerdown', off, true)
    return () => document.removeEventListener('pointerdown', off, true)
  }, [open])
  const show = (slot: number, el: HTMLElement) => {
    const [r, R] = [el.getClientRects()[0], box.current!.getBoundingClientRect()]
    setOpen({ slot, x: Math.max(0, Math.min(r.left - R.left - 8, R.width - 290)), y: r.bottom - R.top + 6 })
  }
  const write = (slot: number, v: string) => {
    put(slot, v)
    setOwn((o) => ({ ...o, [slot]: true }))
    setOpen(null)
    requestAnimationFrame(() => box.current?.querySelector<HTMLInputElement>(`[data-slot="${slot}"] input`)?.focus())
  }
  const now = open && bits.find((b): b is Exclude<Bit, { text: string }> => 'slot' in b && b.slot === open.slot)
  return (
    <div className="promptbox">
      <div className="prompt" ref={box}>
        {bits.map((b, i) => {
          if ('text' in b) return <span key={i}>{b.text}</span>
          const first = b.options[0]
          if (own[b.slot] || (b.options.length === 1 && first.own)) return <Blank key={i} slot={b.slot} v={vals[b.slot] ?? ''} hint={b.options.length === 1 ? first.t : 'type your own'} set={(v) => put(b.slot, v)} />
          return (
            <span key={i} className="swap" role="button" tabIndex={0} aria-haspopup="listbox" aria-expanded={open?.slot === b.slot} onClick={(e) => (open?.slot === b.slot ? setOpen(null) : show(b.slot, e.currentTarget))} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') && (e.preventDefault(), show(b.slot, e.currentTarget))}>
              {vals[b.slot] || first.t}
              <ChevronDown size={15} strokeWidth={2.5} aria-hidden />
            </span>
          )
        })}
        {extra && <span className="added">{extra}</span>}
        {open && now && (
          <ul
            className="menu"
            role="listbox"
            ref={menu}
            style={{ left: open.x, top: open.y }}
            onKeyDown={(e) => {
              const all = [...menu.current!.querySelectorAll('button')]
              const k = all.indexOf(document.activeElement as HTMLButtonElement)
              if (e.key === 'Escape') setOpen(null)
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') (e.preventDefault(), all[(k + (e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length].focus())
            }}
          >
            {now.options.map((o, i) => {
              const on = (vals[now.slot] || now.options[0].t) === o.t
              return (
                <li key={i}>
                  <button type="button" role="option" aria-selected={on} onClick={() => (tick(), o.own ? write(now.slot, o.t) : (put(now.slot, o.t), setOpen(null)))}>
                    {o.t}
                    {on && <Check size={16} strokeWidth={3} aria-hidden />}
                  </button>
                </li>
              )
            })}
            <li>
              <button type="button" className="else" onClick={() => write(now.slot, '')}>
                Something else
              </button>
            </li>
          </ul>
        )}
      </div>
      {children(text)}
    </div>
  )
}
/** A blank that is exactly as wide as what is written in it. */
const Blank = ({ slot, v, hint, set }: { slot: number; v: string; hint: string; set: (v: string) => void }) => (
  <span className="blank" data-slot={slot} data-v={v || hint}>
    <input value={v} placeholder={hint} aria-label={`Fill in: ${hint}`} size={1} onChange={(e) => set(e.target.value)} spellCheck={false} />
  </span>
)
