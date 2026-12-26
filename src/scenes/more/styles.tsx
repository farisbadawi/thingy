import { useState, type MouseEvent } from 'react'
import { Col, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'

/** Name, then the three things that give the style away. */
const LOOKS: Record<string, [string, string, string, string]> = {
  minimal: ['Minimalism', 'Lots of empty space', 'One quiet accent', 'Almost no lines'],
  swiss: ['Swiss style', 'Big plain letters', 'A strict grid', 'Red, black, white'],
  editorial: ['Editorial', 'Elegant serif letters', 'Hair-thin lines', 'Calm paper colors'],
  flat: ['Flat design', 'Solid colors', 'Simple shapes', 'No shadows at all'],
  material: ['Material Design', 'Soft shadows for layers', 'Pill buttons', 'Tinted surfaces'],
  corporate: ['Corporate', 'Blue and white', 'Tidy boxes', 'Nothing surprising'],
  brutal: ['Neobrutalism', 'Thick black lines', 'Hard shadows, no blur', 'Loud flat colors'],
  glass: ['Glassmorphism', 'See-through panel', 'Blurred background', 'Thin bright edge'],
  neu: ['Neumorphism', 'Same color as the page', 'One light, one dark shadow', 'Low contrast'],
  clay: ['Claymorphism', 'Puffy shapes', 'Shading inside', 'Pastel colors'],
  skeuo: ['Skeuomorphism', 'Copies a real ticket', 'Paper and stitches', 'Light and depth'],
  retro: ['Retro style', '1990s window', 'Raised grey buttons', 'Chunky pixels'],
  maximal: ['Maximalism', 'Clashing colors', 'Patterns everywhere', 'Big and loud'],
  playful: ['Playful style', 'Round letters', 'Wobbly shapes', 'Slightly crooked'],
}
const DOTS = 'radial-gradient(circle, var(--dot) 2px, transparent 2.5px)'
/* One card. Each style only changes the rules below: the words and the bowl stay the same. */
const CSS = `
.sty { --w: #fff; --k: #1c1a18; --p: #c2410c; --bowl: var(--p); --bowl2: color-mix(in oklab, var(--p) 70%, #000); --steam: var(--k); position: relative; display: grid; place-items: center; height: 372px; border-radius: 16px; overflow: hidden; background: var(--w); color: var(--k); font-family: var(--f, var(--sans)); box-shadow: inset 0 0 0 1px var(--line); }
.sty-c { position: relative; display: flex; flex-direction: column; width: 268px; height: 324px; }
.sty-a { position: relative; flex: none; height: 134px; display: grid; place-items: center; overflow: hidden; }
.sty-a svg { height: 104px; overflow: visible; }
.sty-b { position: relative; flex: 1; display: flex; flex-direction: column; padding: 16px 18px 18px; }
.sty-b h4 { margin: 0; font-size: 22px; line-height: 1.12; font-weight: 700; letter-spacing: -.015em; }
.sty-b p { margin-top: 7px; font-size: 14px; line-height: 1.4; }
.sty-b div { display: flex; align-items: center; justify-content: space-between; margin-top: auto; }
.sty-b b { font-size: 19px; }
.sty-b button { height: 40px; padding: 0 16px; border-radius: 8px; background: var(--p); color: #fff; font: inherit; font-size: 15px; font-weight: 600; transition: transform 140ms var(--out); }
.sty-b button:active { transform: scale(.95); }
.sty.minimal { --w: #fff; --k: #1a1a1a; --p: #9a5b3c; } .minimal .sty-b h4 { font-weight: 500; } .minimal .sty-b { padding: 16px 8px 4px; } .minimal .sty-b p { color: #6f6b67; } .minimal .sty-b b { font-weight: 500; } .minimal .sty-b button { padding: 0; background: none; color: var(--p); }
.sty.swiss { --w: #fff; --k: #0a0a0a; --p: #e3120b; --bowl: #fff; --bowl2: #ffd9d6; --steam: #fff; --f: 'Helvetica Neue', Helvetica, Arial, sans-serif; } .swiss .sty-a { background: var(--p); height: 118px; } .swiss .sty-a svg { height: 88px; margin-left: 130px; } .swiss .sty-b { padding: 12px 0 0; border-top: 6px solid #0a0a0a; margin-top: 10px; } .swiss .sty-b h4 { font-size: 33px; line-height: .94; letter-spacing: -.045em; } .swiss .sty-b p { margin-left: 88px; font-size: 13px; } .swiss .sty-b button { border-radius: 0; background: #0a0a0a; }
.sty.editorial { --w: #f4efe6; --k: #221d18; --p: #6d2e2a; --f: 'Iowan Old Style', Palatino, Georgia, serif; } .editorial .sty-a { border-top: 1px solid; border-bottom: 1px solid; } .editorial .sty-b { padding: 14px 0 0; text-align: center; } .editorial .sty-b h4 { font-weight: 400; font-size: 29px; letter-spacing: -.02em; } .editorial .sty-b p { font-style: italic; font-size: 14.5px; } .editorial .sty-b div { border-top: 1px solid; padding-top: 8px; } .editorial .sty-b b { font-weight: 400; } .editorial .sty-b button { background: none; padding: 0; color: var(--k); font-weight: 400; text-decoration: underline; text-underline-offset: 4px; }
.sty.flat { --w: #ffd6a5; --k: #26345a; --p: #ef5b5b; --steam: #fff; } .flat .sty-c { background: #fff; } .flat .sty-a { background: #3cb5a0; } .flat .sty-b button { border-radius: 4px; }
.sty.material { --w: #fef7ff; --k: #1d1b20; --p: #6750a4; --f: Roboto, system-ui, sans-serif; } .material .sty-c { border-radius: 14px; overflow: hidden; background: #f7f2fa; box-shadow: 0 1px 2px rgba(0,0,0,.3), 0 2px 6px 2px rgba(0,0,0,.15); } .material .sty-a { background: #eaddff; } .material .sty-b h4 { font-weight: 500; font-size: 21px; } .material .sty-b p { color: #49454f; } .material .sty-b b { font-weight: 500; } .material .sty-b button { border-radius: 99px; padding: 0 22px; font-weight: 500; }
.sty.corporate { --w: #eef2f7; --k: #1b2a41; --p: #1f5fbf; --f: Arial, Helvetica, sans-serif; } .corporate .sty-c { background: #fff; border: 1px solid #d3dbe6; border-radius: 6px; overflow: hidden; } .corporate .sty-a { background: #dfe9f6; } .corporate .sty-b h4 { font-size: 20px; color: #123a7a; } .corporate .sty-b p { color: #52617a; } .corporate .sty-b button { border-radius: 5px; }
.sty.brutal { --w: #a8e6ff; --k: #000; --p: #ff5c39; --steam: #000; } .brutal .sty-c { background: #fff; border: 3px solid #000; box-shadow: 8px 8px 0 #000; } .brutal .sty-a { background: #ffe34d; border-bottom: 3px solid #000; } .brutal .sty-a path { stroke: #000; stroke-width: 3; } .brutal .sty-b h4 { font-size: 24px; font-weight: 800; } .brutal .sty-b button { border-radius: 0; border: 3px solid #000; background: #ff8fd0; color: #000; font-weight: 700; box-shadow: 4px 4px 0 #000; }
.sty.glass { --w: linear-gradient(135deg, #3b1c71 0%, #d1477a 52%, #ffb088 100%); --k: #fff; --p: #fff; --bowl2: #f7cfe0; --steam: #fff; } .glass::before, .glass::after { content: ''; position: absolute; border-radius: 50%; } .glass::before { width: 170px; height: 170px; left: calc(50% - 205px); top: 14px; background: #ffd27a; } .glass::after { width: 130px; height: 130px; left: calc(50% + 68px); bottom: 10px; background: #6b2fd6; } .glass .sty-c { z-index: 1; border-radius: 24px; overflow: hidden; background: rgba(255,255,255,.17); backdrop-filter: blur(20px) saturate(1.3); box-shadow: inset 0 0 0 1px rgba(255,255,255,.45), 0 20px 40px -18px rgba(30,0,50,.6); } .glass .sty-b button { background: rgba(255,255,255,.92); color: #6c1f4c; border-radius: 12px; }
.sty.neu { --w: #e4e8ee; --k: #4b5566; --p: #7d8ba1; --bowl: #e4e8ee; --bowl2: #cfd6e0; --steam: #a9b4c4; } .neu .sty-c { border-radius: 30px; background: #e4e8ee; box-shadow: 14px 14px 28px #bcc4d0, -14px -14px 28px #fff; } .neu .sty-a svg { filter: drop-shadow(5px 5px 6px #b6bfcc) drop-shadow(-5px -5px 6px #fff); } .neu .sty-b button { border-radius: 14px; background: #e4e8ee; color: #4b5566; box-shadow: 5px 5px 10px #bcc4d0, -5px -5px 10px #fff; } .neu .sty-b button:active { box-shadow: inset 4px 4px 8px #bcc4d0, inset -4px -4px 8px #fff; }
.sty.clay { --w: #d9d2ff; --k: #40356f; --p: #ff8fa8; --steam: #fff; } .clay .sty-c { border-radius: 40px; background: #fff6ea; box-shadow: 0 22px 34px -12px rgba(74,58,150,.42), inset -8px -10px 18px rgba(226,170,120,.38), inset 8px 10px 16px #fff; } .clay .sty-a { margin: 14px 14px 0; height: 120px; border-radius: 28px; background: #a9e5d2; box-shadow: inset -6px -8px 14px rgba(40,130,110,.35), inset 6px 7px 12px rgba(255,255,255,.7); } .clay .sty-a svg { filter: drop-shadow(0 7px 5px rgba(40,90,80,.35)); } .clay .sty-b { padding: 14px 22px 20px; } .clay .sty-b button { border-radius: 20px; background: #ff7d9b; color: #4a0f22; box-shadow: 0 8px 12px -4px rgba(200,60,100,.5), inset -4px -5px 8px rgba(190,30,80,.42), inset 4px 4px 7px rgba(255,255,255,.6); }
.sty.skeuo { --w: repeating-linear-gradient(92deg, rgba(40,15,0,.16) 0 2px, transparent 2px 9px, rgba(255,220,170,.07) 9px 12px, transparent 12px 23px), linear-gradient(#8a5730, #6c3f20); --k: #3a2a1a; --p: #a53c1e; --bowl: #c65b34; --f: Georgia, serif; } .skeuo .sty-c { background: linear-gradient(160deg, #fbf3dd, #eddcb4); border-radius: 5px; box-shadow: 0 1px 0 #fff inset, 0 2px 2px rgba(0,0,0,.4), 0 18px 24px -8px rgba(0,0,0,.65); } .skeuo .sty-c::after { content: ''; position: absolute; inset: 7px; border: 2px dashed #b98f55; border-radius: 3px; pointer-events: none; } .skeuo .sty-a svg { filter: drop-shadow(0 6px 4px rgba(60,30,0,.5)); } .skeuo .sty-b { border-top: 2px dotted #b9a477; margin: 0 9px; padding: 13px 13px 20px; } .skeuo .sty-b h4, .skeuo .sty-b b { text-shadow: 0 1px 0 #fff; } .skeuo .sty-b button { border-radius: 9px; background: linear-gradient(#d9653c, #97300f); border: 1px solid #6d1f06; box-shadow: inset 0 1px 0 rgba(255,255,255,.55), 0 2px 3px rgba(0,0,0,.5); text-shadow: 0 -1px 0 rgba(0,0,0,.4); }
.sty.retro { --w: #008080; --k: #000; --p: #000080; --bowl: #c00000; --bowl2: #800000; --f: Tahoma, Verdana, sans-serif; } .retro .sty-c { background: #c3c3c3; padding: 3px; box-shadow: inset -1px -1px #000, inset 1px 1px #fff, inset -2px -2px #808080, inset 2px 2px #dfdfdf; } .retro .sty-c::before { content: 'Class.exe'; padding: 3px 7px; background: linear-gradient(90deg, #000080, #1084d0); color: #fff; font-size: 13px; font-weight: 700; } .retro .sty-a { height: 112px; margin: 7px; background: #fff; box-shadow: inset 1px 1px #808080, inset -1px -1px #fff, inset 2px 2px #000; } .retro .sty-a svg { height: 86px; shape-rendering: crispEdges; } .retro .sty-b { padding: 4px 11px 11px; } .retro .sty-b h4 { font-size: 18px; } .retro .sty-b p { font-size: 13px; } .retro .sty-b button { height: 34px; border-radius: 0; background: #c3c3c3; color: #000; font-weight: 400; font-size: 14px; box-shadow: inset -1px -1px #000, inset 1px 1px #fff, inset -2px -2px #808080; } .retro .sty-b button:active { transform: none; box-shadow: inset 1px 1px #000, inset 2px 2px #808080; }
.sty.maximal { --dot: #ffcf33; --w: ${DOTS} 0 0 / 22px 22px, #d6246e; --k: #2a0845; --p: #5b1fb8; --bowl: #ff6a00; --steam: #d6246e; } .maximal .sty-c { background: #ffcf33; border: 7px double #2a0845; } .maximal .sty-a { background: repeating-linear-gradient(45deg, #17b3a3 0 13px, #8ff0c6 13px 26px); border-bottom: 5px solid #2a0845; } .maximal .sty-a svg { height: 118px; } .maximal .sty-b { padding: 11px 13px 13px; } .maximal .sty-b h4 { font-family: var(--display); font-size: 27px; font-weight: 800; line-height: 1; color: #b3124f; } .maximal .sty-b p { font-weight: 600; } .maximal .sty-b button { border-radius: 99px 0; color: #ffcf33; font-weight: 700; }
.sty.playful { --w: #fff3c9; --k: #3b2a55; --p: #ff6b4a; --steam: #fff; --f: ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', var(--sans); } .playful .sty-c { rotate: -2.5deg; background: #fff; border-radius: 34px 26px 38px 22px; } .playful .sty-a { margin: 12px 12px 0; height: 124px; border-radius: 46% 54% 40% 60% / 58% 46% 54% 42%; background: #7cc8ff; } .playful .sty-a svg { rotate: 7deg; } .playful .sty-b h4 { font-weight: 800; } .playful .sty-b button { border-radius: 22px 18px 24px 16px; background: #ffc93c; color: #3b2a55; font-weight: 800; rotate: 2deg; }`
const name = (id: string, e: MouseEvent<HTMLElement>) => {
  const b = e.currentTarget
  b.dataset.w = id
  queueMicrotask(() => delete b.dataset.w)
}

export default function Styles({ sel }: SceneProps) {
  const [now, setNow] = useState('brutal')
  const [full, setFull] = useState(false)
  useWhen(sel, Object.fromEntries(Object.keys(LOOKS).map((k) => [k, () => setNow(k)])))
  const [, ...signs] = LOOKS[now]
  return (
    <Row wrap g={14} j="center" a="stretch" style={{ width: 'min(100%, 600px)' }}>
      <style>{CSS}</style>
      <div role="group" aria-label="Styles" style={{ flex: '1 1 150px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 2, alignContent: 'space-between' }}>
        {Object.entries(LOOKS).map(([k, [t]]) => (
          <button key={k} type="button" aria-pressed={k === now} onClick={(e) => (name(k, e), setNow(k))} style={{ minHeight: 28, padding: '0 11px', borderRadius: 8, textAlign: 'left', fontSize: 14.5, fontWeight: k === now ? 650 : 500, background: k === now ? 'color-mix(in oklab, var(--c) 15%, var(--s1))' : 'none', color: k === now ? 'var(--ct)' : 'var(--ink2)' }}>
            {t}
          </button>
        ))}
      </div>
      <Col g={10} style={{ flex: '3 1 300px' }}>
        <div className={'sty ' + now}>
          <div key={now} className="sty-c fadein" data-w={now} data-at="tr">
            <div className="sty-a">
              <svg viewBox="0 0 120 100" aria-hidden>
                <path d="M46 34 q-7 -9 0 -17 t0 -15 M62 34 q-7 -9 0 -17 t0 -15 M78 34 q-7 -9 0 -17 t0 -15" fill="none" stroke="var(--steam)" strokeWidth={4} strokeLinecap="round" opacity={0.75} />
                <path d="M14 44 H106 C106 72 90 88 60 88 S14 72 14 44Z" fill="var(--bowl)" />
                <path d="M44 86 H76 L80 96 H40Z" fill="var(--bowl2)" />
                <path d="M14 44 H106 L104 54 H16Z" fill="var(--bowl2)" />
              </svg>
            </div>
            <div className="sty-b">
              <h4>Throw your first bowl</h4>
              <p>Saturday at 2 pm. Clay and coffee are included.</p>
              <div>
                <b>$38</b>
                <button type="button" onClick={() => setFull(!full)}>
                  {full ? 'Booked' : 'Book it'}
                </button>
              </div>
            </div>
          </div>
        </div>
        <Row j="center" g="2px 16px" wrap style={{ minHeight: 40, alignContent: 'flex-start' }}>
          {signs.map((s) => (
            <Tx key={s} s={14} style={{ color: 'var(--ink2)' }}>
              {s}
            </Tx>
          ))}
        </Row>
      </Col>
    </Row>
  )
}
