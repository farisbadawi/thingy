import { useState } from 'react'
import { Hash, Languages } from 'lucide-react'
import { Av, Btn, Col, Row, Tx, parse } from '../../ui/kit'

/** Who, what they typed, what it means. The same part is marked in both, so a word keeps its place when it is translated. */
const CHAT: [string, string, string][] = [
  ['Ines', '<<lgtm|LGTM>>. One <<nit|nit>>: the button says "Sumbit".', '<<lgtm|Looks good to me>>. One <<nit|tiny complaint>>: the button says "Sumbit".'],
  ['Theo', 'It is still <<wip|WIP>>, only the <<happypath|happy path>> works.', 'It is <<wip|not finished>>. It works <<happypath|as long as nobody does anything odd>>.'],
  ['Ines', 'Careful, the <<legacy|legacy>> checkout is pure <<spaghetti|spaghetti>>.', 'Careful, the <<legacy|old checkout we still depend on>> is <<spaghetti|so tangled that nobody can follow it>>.'],
  ['Theo', 'Odd. <<worksonmine|Works on my machine>>.', 'Odd. <<worksonmine|It is fine on my computer, so something about yours is different>>.'],
  ['Ines', 'That delete script is a <<footgun|footgun>>. Big <<codesmell|code smell>>.', 'That delete script <<footgun|makes it easy to hurt yourself>>. <<codesmell|A hint that something deeper is wrong>>.'],
  ['Sam', 'I came to fix a typo and now I am <<yakshaving|yak shaving>>.', 'I came to fix a typo and now I am <<yakshaving|four jobs away, each one needed for the last>>.'],
  ['Theo', 'We are <<bikeshedding|bikeshedding>> the icon color again.', 'We are <<bikeshedding|spending an hour on the smallest question>>, the icon color, again.'],
  ['Sam', 'I tried <<rubberduck|rubber ducking>> and found the bug!', 'I <<rubberduck|explained the code out loud to a toy>> and found the bug!'],
  ['Ines', 'Just <<monkeypatch|monkey patch>> the calendar for now.', 'Just <<monkeypatch|swap out a piece of the calendar while it runs>> for now.'],
  ['Theo', 'The new app is <<greenfield|greenfield>>, just <<boilerplate|boilerplate>> so far.', 'The new app is <<greenfield|a fresh start with no old code>>, just <<boilerplate|the standard setup everyone copies>> so far.'],
  ['Sam', 'Only Ines knows billing. <<busfactor|Bus factor>> of one.', 'Only Ines knows billing. <<busfactor|If one person leaves, we are stuck>>.'],
  ['Ines', 'We have been <<dogfooding|dogfooding>> it all week. <<shipit|Ship it>>!', 'We have been <<dogfooding|using it ourselves>> all week. <<shipit|Put it live>>!'],
]
export default function Slang() {
  const [plain, setPlain] = useState<number[]>([])
  const all = plain.length === CHAT.length
  return (
    <Col g={0} style={{ width: 'min(100%, 600px)', height: 420, borderRadius: 14, overflow: 'hidden', background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line), var(--lift)' }}>
      <Row j="space-between" p="8px 10px 8px 16px" style={{ borderBottom: '1px solid var(--line)' }}>
        <Row g={5}><Hash size={16} color="var(--ink3)" /><b>booking-app</b></Row>
        <Btn onClick={() => setPlain(all ? [] : CHAT.map((_, i) => i))} style={{ minHeight: 34, width: 158, fontSize: 14 }}>
          <Languages size={16} /> {all ? 'Back to slang' : 'Translate it all'}
        </Btn>
      </Row>
      <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: 8, scrollbarWidth: 'thin' }}>
        {CHAT.map(([who, slang, words], i) => {
          const on = plain.includes(i)
          return (
            <button key={i} type="button" aria-pressed={on} onClick={() => setPlain(on ? plain.filter((x) => x !== i) : [...plain, i])} style={{ display: 'flex', width: '100%', gap: 11, padding: '6px 9px', borderRadius: 10, textAlign: 'left', background: on ? 'color-mix(in oklab, var(--c) 12%, var(--s1))' : 'none', transition: 'background 200ms' }}>
              <Av t={who[0]} s={30} style={{ marginTop: 2 }} />
              <span style={{ flex: 1, minWidth: 0, fontSize: 15, lineHeight: 1.4 }}>
                <Row j="space-between"><b style={{ fontSize: 13.5 }}>{who}</b><Tx s={13} style={{ color: 'var(--ct)', opacity: on ? 1 : 0, transition: 'opacity 200ms' }}>in plain words</Tx></Row>
                {/* Both versions share one cell, so the message never changes size. */}
                <span style={{ display: 'grid' }}>
                  {[slang, words].map((t, k) => (
                    <span key={k} aria-hidden={on !== !!k} className="says" style={{ gridArea: '1 / 1', visibility: on === !!k ? 'visible' : 'hidden', opacity: on === !!k ? 1 : 0, transition: 'opacity 220ms' }}>
                      {parse(t, true)}
                    </span>
                  ))}
                </span>
              </span>
            </button>
          )
        })}
      </div>
      <style>{'.says .mk { font-weight: 650; color: var(--ct); }'}</style>
    </Col>
  )
}
