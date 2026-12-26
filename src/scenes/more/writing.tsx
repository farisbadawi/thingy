import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Bold, Check, GripVertical, Heading, History, Italic, ListChecks, MessageSquare, Quote, Undo2, X } from 'lucide-react'
import { Av, Btn, Bx, Col, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'
import { calm } from '../../lib'

type Kind = 'h' | 'p' | 'check' | 'quote'
type Block = { id: string; k: Kind; html: string }
type Spot = { x: number; y: number; w: number; h: number }
const DOC: Block[] = [
  { id: 't', k: 'h', html: 'Fern care' },
  { id: 'a', k: 'p', html: 'Push a finger into the soil. <span class="wr-sel" data-w="selection" data-at="r">Dry? Then it is time.</span>' },
  { id: 'b', k: 'p', html: 'Water them <span data-w="suggest" data-at="b" contenteditable="false" class="wr-s"><del>every day</del> <ins>once a week</ins><button data-do="yes" aria-label="Accept the change">Yes</button><button data-do="no" aria-label="Reject the change">No</button></span> from below.' },
  { id: 'c', k: 'p', html: 'Use <span class="wr-c" data-w="comment" data-at="b" data-do="note" data-note="Ana: from the tap, or rain?">soft water</span> and let the pot drain<span class="wr-u" data-w="livecursor" data-at="r" contenteditable="false"><b>Ravi</b></span> for a while.' },
]
const OLD = [['Yesterday, 16:20', 'Ravi', ['Fern care', 'Push a finger into the soil.', 'Water them every day.']], ['Monday, 9:05', 'You', ['Ferns', 'Do not forget the ferns!']]] as const
const MENU: [Kind, string, string, typeof Bold][] = [['h', 'Heading', 'A big line', Heading], ['check', 'Checklist', 'Things to tick', ListChecks], ['quote', 'Quote', 'Someone else said it', Quote]]
const CSS = `.wr-a{position:relative;height:292px;overflow:auto;scrollbar-width:thin}
.wr-b{position:relative;display:grid;grid-template-columns:22px minmax(0,1fr);align-items:start;padding:3px 20px 3px 8px}
.wr-g{display:grid;place-items:center;width:22px;height:26px;color:var(--ink3);opacity:.55;cursor:grab;border-radius:5px}
.wr-g:hover{opacity:1;background:var(--s2)}
.wr-t{min-width:0;padding:1px 6px;outline:0;border-radius:5px;font-size:16px;line-height:1.6}
.wr-t[data-k=h]{font:700 24px/1.25 var(--display);letter-spacing:-.025em}
.wr-t[data-k=quote]{padding-left:14px;border-left:3px solid var(--c);border-radius:0;font-style:italic}
.wr-t[data-k=check]::before{content:'';display:inline-block;width:15px;height:15px;margin-right:9px;vertical-align:-2px;border-radius:4px;box-shadow:inset 0 0 0 1.5px var(--ink3)}
.wr-sel{background:color-mix(in oklab,var(--c) 28%,transparent)}
.wr-sel.b{font-weight:700}.wr-sel.i{font-style:italic}
.wr-c{background:color-mix(in oklab,#facc15 34%,transparent);border-bottom:2px solid #d9a406;cursor:pointer}
.wr-s del{color:var(--bad)}.wr-s ins{color:var(--ok);font-weight:600;text-underline-offset:3px}
.wr-s button{margin-left:5px;padding:1px 8px;border-radius:6px;background:var(--s2);font-size:13px;font-weight:650}
.wr-s button:hover{background:var(--s3)}
.wr-u{display:inline-block;position:relative;width:2px;height:20px;margin:0 1px;vertical-align:-4px;background:#c2410c}
.wr-u b{position:absolute;left:0;top:100%;padding:0 6px;border-radius:0 5px 5px 5px;background:#c2410c;color:#fff;font:600 13px/18px var(--sans)}
.wr-i{width:34px;height:34px;border-radius:8px;display:grid;place-items:center}
.wr-i:hover,.wr-i[aria-pressed=true]{background:var(--s2)}
.wr-f{position:absolute;z-index:3;display:flex;gap:2px;padding:3px;border-radius:10px;background:var(--ink);color:var(--bg);box-shadow:0 12px 26px -10px rgba(0,0,0,.5)}
.wr-f .wr-i:hover{background:color-mix(in oklab,var(--bg) 20%,transparent)}
.wr-m:hover,.wr-m[data-on]{background:var(--s2)}`

export default function Writing({ sel }: SceneProps) {
  const [doc, setDoc] = useState(DOC)
  const [turn, setTurn] = useState(0)
  const [pick, setPick] = useState<Spot | null>(null)
  const [note, setNote] = useState<(Spot & { el: HTMLElement; text: string }) | null>(null)
  const [draft, setDraft] = useState('')
  const [line, setLine] = useState('')
  const [kind, setKind] = useState<Kind>('p')
  const [at, setAt] = useState(0)
  const [focus, setFocus] = useState(false)
  const [busy, setBusy] = useState(false)
  const [past, setPast] = useState(false)
  const [old, setOld] = useState<number | null>(null)
  const [count, setCount] = useState([0, 0])
  const page = useRef<HTMLDivElement>(null)
  const area = useRef<HTMLDivElement>(null)
  const typing = useRef<HTMLInputElement>(null)
  const wait = useRef(0)
  const n = useRef(0)
  const was = useRef<Record<string, number>>({})
  const spot = (r: DOMRect): Spot => { const R = page.current!.getBoundingClientRect(), z = R.width / page.current!.offsetWidth; return { x: (r.x - R.x) / z, y: (r.y - R.y) / z, w: r.width / z, h: r.height / z } }
  const fake = () => page.current?.querySelector<HTMLElement>('.wr-sel')
  const real = () => { const s = getSelection(); return s && s.rangeCount && !s.isCollapsed && page.current?.contains(s.anchorNode) ? s : null }
  const tally = () => setCount([[...(page.current?.querySelectorAll('[contenteditable=true]') ?? [])].reduce((c, e) => c + ((e as HTMLElement).innerText.replace(/\b(Yes|No|Ravi)\b/g, ' ').match(/[\w']+/g) ?? []).length, 0), (real()?.toString().match(/[\w']+/g) ?? []).length])
  const dirty = () => (setBusy(true), clearTimeout(wait.current), (wait.current = window.setTimeout(() => setBusy(false), 700)), tally())
  useEffect(() => {
    // Until the reader selects something, one sentence is shown as if it were selected.
    const show = () => { const f = fake(); if (f) setPick(spot(f.getClientRects()[0])) }
    const moved = () => {
      const s = real()
      const inside = page.current?.contains(getSelection()?.anchorNode ?? null)
      if (s || inside) fake()?.replaceWith(...fake()!.childNodes)
      if (s) setPick(spot(s.getRangeAt(0).getClientRects()[0] ?? s.getRangeAt(0).getBoundingClientRect()))
      else if (inside) setPick(null)
      tally()
    }
    const ro = new ResizeObserver(show)
    ro.observe(page.current!)
    document.fonts?.ready.then(show)
    tally()
    document.addEventListener('selectionchange', moved)
    return () => (ro.disconnect(), document.removeEventListener('selectionchange', moved))
  }, [turn]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => clearTimeout(wait.current), [])
  useLayoutEffect(() => {
    for (const el of page.current!.querySelectorAll<HTMLElement>('.wr-b')) {
      const y = was.current[el.dataset.id!]
      if (y !== undefined && y !== el.offsetTop && !calm()) el.animate([{ transform: `translateY(${y - el.offsetTop}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.16,1,.3,1)' })
      was.current[el.dataset.id!] = el.offsetTop
    }
  }, [doc])
  const style = (c: 'bold' | 'italic') => (real() ? document.execCommand(c) : fake()?.classList.toggle(c[0]), dirty())
  const up = (i: number, to = i ? i - 1 : 1) => (setDoc((l) => { const m = [...l]; m.splice(to, 0, m.splice(i, 1)[0]); return m }), setPick(null), setNote(null), fake()?.classList.remove('wr-sel'), dirty())
  const say = () => {
    const el = document.createElement('span')
    ;(el.className = 'wr-c', (el.dataset.do = 'note'))
    const r = real()?.getRangeAt(0)
    try { if (r) r.surroundContents(el); else { const f = fake(); f?.replaceWith(el); if (f) el.append(...f.childNodes) } } catch { return }
    ;(setNote({ ...spot(el.getBoundingClientRect()), el, text: '' }), setPick(null), getSelection()?.removeAllRanges())
  }
  const press = (e: React.MouseEvent) => {
    const el = (e.target as Element).closest<HTMLElement>('[data-do]')
    if (!el) return setNote(null)
    if (el.dataset.do === 'note') return setNote({ ...spot(el.getBoundingClientRect()), el, text: el.dataset.note ?? '' })
    const box = el.closest('.wr-s')!
    ;(box.replaceWith(box.querySelector(el.dataset.do === 'yes' ? 'ins' : 'del')!.textContent!), dirty())
  }
  const fresh = () => (setOld(null), setPast(false), setNote(null), setDoc(DOC), setTurn((t) => t + 1))
  const tidy = () => (setOld(null), setPast(false), setLine((l) => (l[0] === '/' ? '' : l)))
  const back = (q: string) => () => (tidy(), page.current?.querySelector(q) || fresh())
  useWhen(sel, { selection: back('.wr-sel'), bubble: () => (tidy(), pick || fresh()), suggest: back('.wr-s'), comment: back('.wr-c'), livecursor: back('.wr-u'), slash: () => (setOld(null), setPast(false), setLine('/')), caret: tidy, history: () => setPast(true) }, true)
  const menu = line[0] === '/' ? MENU.filter((m) => m[1].toLowerCase().startsWith(line.slice(1).toLowerCase())) : []
  const choose = (k: Kind) => (setKind(k), setLine(''), setAt(0), typing.current?.focus())
  const enter = () => {
    if (menu[at]) return choose(menu[at][0])
    if (!line.trim()) return setKind('p')
    const safe = document.createElement('i')
    safe.textContent = line
    ;(setDoc([...doc, { id: 'n' + ++n.current, k: kind, html: safe.innerHTML }]), setLine(''), setKind('p'), dirty(), requestAnimationFrame(() => area.current?.scrollTo({ top: 9999 })))
  }
  const tools = (w: string) => <><button type="button" className="wr-i" aria-label={'Bold' + w} onClick={() => style('bold')}><Bold size={17} strokeWidth={2.6} /></button><button type="button" className="wr-i" aria-label={'Italic' + w} onClick={() => style('italic')}><Italic size={17} /></button></>
  return (
    <div data-keys className="bx" style={{ position: 'relative', width: 'min(100%, 580px)' }}>
      <style>{CSS}</style>
      <Row g={4} p="0 10px" style={{ height: 50, borderBottom: '1px solid var(--line)' }} onPointerDown={(e) => (e.target as Element).closest('.wr-i') && e.preventDefault()}>
        <Row g={2} data-w="toolbar" data-at="tl">{tools('')}<button type="button" className="wr-i" aria-label="Undo" onClick={() => (document.execCommand('undo'), dirty())}><Undo2 size={17} /></button></Row>
        <span data-w="savestate" data-at="b" role="status" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, width: 66, marginLeft: 'auto', fontSize: 14, color: busy ? 'var(--ink3)' : 'var(--ok)', fontWeight: 600 }}>{busy ? 'Saving' : <><Check size={15} strokeWidth={3} />Saved</>}</span>
        <Btn data-w={past ? undefined : 'history'} data-at="tr" aria-expanded={past} onClick={() => (setPast(!past), setOld(null))} style={{ minHeight: 34, padding: '0 11px', fontSize: 14 }}><History size={16} /> History</Btn>
      </Row>
      <div className="wr-a" ref={area}>
        <div ref={page} data-w="editor" data-at="bl" onClick={press} onInput={dirty} style={{ position: 'relative', padding: '16px 0 4px', display: old === null ? 'block' : 'none' }}>
          {doc.map((b, i) => (
            <div key={b.id + turn} data-id={b.id} className="wr-b" data-w={b.id === 'b' ? 'blockx' : undefined} data-at="r" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { const f = doc.findIndex((x) => x.id === e.dataTransfer.getData('text')); if (f >= 0) (e.preventDefault(), up(f, i)) }}>
              <button type="button" draggable className="wr-g" data-w={i === 1 ? 'grip' : undefined} data-at="l" aria-label={i ? 'Move this block up' : 'Move this block down'} onDragStart={(e) => e.dataTransfer.setData('text', b.id)} onClick={() => up(i)}><GripVertical size={16} /></button>
              <div className="wr-t" data-k={b.k} contentEditable suppressContentEditableWarning spellCheck={false} role="textbox" aria-label="Text" dangerouslySetInnerHTML={{ __html: b.html }} />
            </div>
          ))}
          {pick && <i data-w="selection" data-at="r" style={{ position: 'absolute', left: pick.x, top: pick.y, width: pick.w, height: pick.h, pointerEvents: 'none' }} />}
          {pick && !menu.length && <div className="wr-f" data-w="bubble" data-at="r" onPointerDown={(e) => e.preventDefault()} style={{ left: Math.max(8, Math.min((page.current?.offsetWidth ?? 400) - 122, pick.x + pick.w / 2 - 56)), top: pick.y - 45 }}>{tools(' for the selected words')}<button type="button" className="wr-i" aria-label="Comment on the selected words" onClick={(e) => (e.stopPropagation(), say())}><MessageSquare size={16} /></button></div>}
          {note && (
            <Bx p={12} g={9} className="fadein" onClick={(e) => e.stopPropagation()} style={{ position: 'absolute', zIndex: 4, left: Math.max(8, Math.min((page.current?.offsetWidth ?? 400) - 232, note.x)), top: Math.max(8, note.y - 112), width: 222, boxShadow: '0 0 0 1px var(--line2), 0 18px 36px -14px rgba(0,0,0,.45)' }}>
              {note.text ? <Row g={9} a="flex-start"><Av t={note.text[0]} s={26} /><Tx s={14.5}>{note.text}</Tx></Row> : <div className="fieldbox" style={{ minHeight: 36 }}><input aria-label="Your note" placeholder="Your note" value={draft} onChange={(e) => setDraft(e.target.value)} style={{ fontSize: 14 }} /></div>}
              <Row g={7} j="flex-end">{!note.text && <Btn disabled={!draft.trim()} onClick={() => ((note.el.dataset.note = 'You: ' + draft), setNote({ ...note, text: 'You: ' + draft }), setDraft(''))} style={{ minHeight: 32, fontSize: 14 }}>Add</Btn>}<Btn onClick={() => (note.el.replaceWith(...note.el.childNodes), setNote(null))} style={{ minHeight: 32, fontSize: 14 }}>{note.text ? 'Resolve' : 'Cancel'}</Btn></Row>
            </Bx>
          )}
          <div className="wr-b" style={{ marginTop: 4 }}>
            <span />
            <div className="wr-t" data-k={kind} style={{ position: 'relative', display: 'flex', alignItems: 'center', minHeight: 32 }}>
              <span aria-hidden style={{ position: 'absolute', left: kind === 'check' ? 30 : kind === 'quote' ? 14 : 6, visibility: 'hidden', whiteSpace: 'pre' }}>{line}<i data-w="caret" data-at="l" style={{ display: 'inline-block', width: 2, height: 21, marginLeft: line ? 0 : -2, verticalAlign: -4, background: 'var(--ink)', visibility: focus && line ? 'hidden' : 'visible' }} /></span>
              <input ref={typing} aria-label="Write a new line" value={line} placeholder={kind === 'p' ? 'Type / to add something' : MENU.find((m) => m[0] === kind)![1]} onFocus={() => (setFocus(true), setPick(null))} onBlur={() => setFocus(false)} onChange={(e) => (setLine(e.target.value), setAt(0))}
                onKeyDown={(e) => { const s = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (e.key === 'Enter') enter(); else if (e.key === 'Escape') setLine(''); else if (s && menu.length) (e.preventDefault(), setAt((at + s + menu.length) % menu.length)); else if (e.key === 'Backspace' && !line) setKind('p') }}
                style={{ flex: 1, minWidth: 0, padding: 0, border: 0, outline: 0, background: 'none', font: 'inherit', letterSpacing: 'inherit', caretColor: line ? undefined : 'transparent' }} />
              {menu.length > 0 && <Bx data-w="slash" data-at="r" p={5} g={0} className="fadein" onPointerDown={(e) => e.preventDefault()} style={{ position: 'absolute', zIndex: 4, left: 4, bottom: 36, width: 252, boxShadow: '0 0 0 1px var(--line2), 0 18px 36px -14px rgba(0,0,0,.45)' }}>{menu.map(([k, t, d, I], i) => <button key={k} type="button" className="wr-m" data-on={i === at ? '' : undefined} onClick={() => choose(k)} style={{ display: 'flex', alignItems: 'center', gap: 10, height: 42, padding: '0 10px', borderRadius: 8, font: '600 14.5px var(--sans)', letterSpacing: 0, textAlign: 'left' }}><I size={18} color="var(--ct)" /><span style={{ flex: 1 }}>{t}</span><Tx m s={13} style={{ fontWeight: 400 }}>{d}</Tx></button>)}</Bx>}
            </div>
          </div>
        </div>
        {old !== null && <Col g={10} p="18px 36px" className="fadein" style={{ color: 'var(--ink2)' }}>{OLD[old][2].map((t, i) => <div key={t} style={i ? { fontSize: 16 } : { font: '700 24px/1.25 var(--display)', letterSpacing: '-.025em' }}>{t}</div>)}</Col>}
      </div>
      <Row j="space-between" p="0 18px" style={{ height: 40, borderTop: '1px solid var(--line)', fontSize: 14, color: 'var(--ink3)' }}><span>You and Ravi are here</span><span data-w="wordcount" data-at="t" style={{ fontVariantNumeric: 'tabular-nums' }}>{count[1] ? `${count[1]} of ${count[0]} words` : `${count[0]} words`}</span></Row>
      {past && (
        <Bx data-w="history" data-at="l" p={6} g={0} className="fadein" style={{ position: 'absolute', zIndex: 5, right: 10, top: 48, width: 222, boxShadow: '0 0 0 1px var(--line2), 0 18px 36px -14px rgba(0,0,0,.45)' }}>
          <Row j="space-between" p="2px 2px 4px 10px"><Tx b>Version history</Tx><Btn v="icon" className="ghost" aria-label="Close the history" onClick={() => (setPast(false), setOld(null))} style={{ width: 30, height: 30 }}><X size={16} /></Btn></Row>
          {([['Now', 'You and Ravi'], ...OLD] as const).map(([when, who], i) => <button key={when} type="button" className="wr-m" data-on={(old ?? -1) + 1 === i ? '' : undefined} onClick={() => setOld(i ? i - 1 : null)} style={{ display: 'grid', padding: '7px 10px', borderRadius: 8, textAlign: 'left', fontSize: 14.5, lineHeight: 1.25 }}><b style={{ fontWeight: 600 }}>{when}</b><Tx m s={13}>{who}</Tx></button>)}
          <Btn v="main" disabled={old === null} onClick={() => old !== null && (setDoc(OLD[old][2].map((t, i) => ({ id: 'o' + old + i + ++n.current, k: i ? 'p' : 'h', html: t }))), setPick(null), setNote(null), setOld(null), setPast(false), dirty())} style={{ minHeight: 36, margin: 4, fontSize: 14 }}>Restore this one</Btn>
        </Bx>
      )}
    </div>
  )
}
