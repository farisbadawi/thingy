import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Anchor, Check, Coins, Gem, Gift, Lock, Plus, Shell, Sparkles } from 'lucide-react'
import { Btn, Col, Pick, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'
import { calm } from '../../lib'

type Tier = { name: string; fish: string; odds: number; xp: number; pay: number; c: string }
const TIERS: Tier[] = [
  { name: 'Common', fish: 'Mudfish', odds: 60, xp: 10, pay: 4, c: '#7c8695' },
  { name: 'Uncommon', fish: 'Silver perch', odds: 25, xp: 20, pay: 8, c: '#2f9e58' },
  { name: 'Rare', fish: 'Moon trout', odds: 12, xp: 45, pay: 20, c: '#2f6fdb' },
  { name: 'Legendary', fish: 'Old King Carp', odds: 3, xp: 150, pay: 90, c: '#c98500' },
]
const RODS = [0, 40, 110, 260]
const SKILLS = [
  { t: 'Steady hands', d: 'Cast faster', x: 50, y: 82, need: -1 },
  { t: 'Lucky charm', d: 'Better odds', x: 22, y: 42, need: 0 },
  { t: 'Good trader', d: 'Double coins', x: 78, y: 42, need: 0 },
  { t: 'Master', d: 'Best odds', x: 50, y: 12, need: 1 },
]
const BOARD = [['Tove', 980], ['Idris', 610], ['Pilar', 340], ['Sam', 170]] as const
const TABS = { odds: 'Odds', skills: 'Skills', ranks: 'Ranks', season: 'Season' } as const
const need = (level: number) => 40 + level * 30

export default function Rewards({ sel }: SceneProps) {
  const [s, set] = useState({ level: 3, xp: 95, coins: 22, gems: 6, caught: 2, quest: false, points: 0, skills: [] as number[], rod: 0, day: false, score: 130, casts: 2 })
  const [tab, setTab] = useState<keyof typeof TABS>('odds')
  const [pull, setPull] = useState<{ t: Tier; n: number } | null>(null)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('Catch three more fish to finish the quest.')
  const [pop, setPop] = useState(0)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const show = (t: keyof typeof TABS) => () => setTab(t)
  useWhen(sel, { loottable: show('odds'), rarity: show('odds'), skilltree: show('skills'), leaderboard: show('ranks'), seasonpass: show('season') })
  const has = (i: number) => s.skills.includes(i)
  const luck = (has(1) ? 1 : 0) + (has(3) ? 1 : 0) + s.rod * 0.5
  const odds = (() => { const o = [Math.max(20, 60 - luck * 9), 25 + luck * 3, 12 + luck * 4, 3 + luck * 2]; const sum = o.reduce((a, b) => a + b); return o.map((v) => (v / sum) * 100) })()
  const pays = has(2) ? 2 : 1
  const mean = TIERS.reduce((a, t, i) => a + (t.pay * pays * odds[i]) / 100, 0)
  const gain = (o: typeof s, xp: number, coins: number) => {
    let [level, left, points] = [o.level, o.xp + xp, o.points]
    while (left >= need(level)) ((left -= need(level)), level++, points++)
    if (level > o.level) setPop((n) => n + 1)
    return { ...o, level, xp: left, points, coins: o.coins + coins, score: o.score + xp }
  }
  const cast = () => {
    setBusy(true)
    setPull(null)
    timer.current = window.setTimeout(() => {
      // One roll from 0 to 100 decides it, exactly like the table on the right says.
      let roll = Math.random() * 100
      const i = Math.max(0, odds.findIndex((v) => (roll -= v) < 0))
      const t = TIERS[i]
      const caught = Math.min(5, s.caught + 1)
      const up = s.xp + t.xp >= need(s.level)
      setPull({ t, n: Date.now() })
      set((o) => ({ ...gain(o, t.xp, t.pay * pays), caught, casts: o.casts + 1 }))
      setNote(up ? 'Level up! You got a skill point. Open Skills to spend it.' : caught === 5 && !s.quest ? 'Quest done. Collect your reward on the notice.' : `${t.fish}. ${t.name}: ${t.xp} points and ${t.pay * pays} coins.`)
      setBusy(false)
    }, calm() ? 0 : has(0) ? 300 : 700)
  }
  const claim = () => (set((o) => ({ ...gain(o, 60, 50), quest: true })), setNote('Quest reward: 50 coins and 60 points. Time to spend them.'))
  const rod = RODS[s.rod + 1]
  const buy = () => (set((o) => ({ ...o, coins: o.coins - rod, rod: o.rod + 1 })), setTab('odds'), setNote('Better rod. The coins are gone, and your odds went up a little.'))
  const learn = (i: number) => (set((o) => ({ ...o, points: o.points - 1, skills: [...o.skills, i] })), setNote(`You learned ${SKILLS[i].t}. ${SKILLS[i].d}.`))
  const open = () => { const win = Math.random() < 0.02; set((o) => ({ ...o, gems: o.gems - 5, coins: o.coins + (win ? 0 : 12) })); setNote(win ? 'A golden hat! That was a 1 in 50 chance.' : 'Only 12 coins. The golden hat is a 1 in 50 chance.') }
  const ranks = [...BOARD.map(([n, v]) => [n, v] as [string, number]), ['You', s.score] as [string, number]].sort((a, b) => b[1] - a[1])
  const tier = Math.min(7, Math.floor(s.score / 60))
  const purse = (w: string, I: typeof Coins, n: number, c: string, more?: ReactNode) => <Row data-w={w} data-at="b" g={5} style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}><I size={18} color={c} /><span style={{ minWidth: 28 }}>{n}</span>{more}</Row>
  return (
    <Col g={10} style={{ width: 'min(100%, 604px)' }}>
      <style>{'.tabs .pick{display:flex;flex-wrap:nowrap}.tabs .pick button{flex:1;padding:0}.say4{display:block;height:21px}@container stage (max-width:520px){.say4{height:42px}.pond{height:200px!important}}'}</style>
      <Row g="8px 16px" wrap>
        <Row g={10} f="1 1 220px">
          <div key={pop} data-w="levelup" data-at="l" className={pop ? 'fadein' : ''} style={{ display: 'grid', placeItems: 'center', width: 42, height: 42, flex: 'none', borderRadius: 11, background: 'var(--c)', color: 'var(--ci)', font: '700 20px/1 var(--display)' }}>{s.level}</div>
          <Col data-w="xp" data-at="t" f={1} g={4}>
            <Row j="space-between" style={{ fontSize: 13 }}><span>Level {s.level}</span><span style={{ fontVariantNumeric: 'tabular-nums' }}>{s.xp} of {need(s.level)}</span></Row>
            <div style={{ height: 10, borderRadius: 6, background: 'var(--s3)', overflow: 'hidden' }}><div style={{ height: '100%', background: 'var(--c)', transformOrigin: '0 0', transform: `scaleX(${s.xp / need(s.level)})`, transition: 'transform 320ms var(--out)' }} /></div>
          </Col>
        </Row>
        <Row g={16}>
        {purse('softcurrency', Coins, s.coins, '#c98500')}
        {purse('hardcurrency', Gem, s.gems, '#4d8ef0', <Btn onClick={() => (set((o) => ({ ...o, gems: o.gems + 5 })), setNote('5 gems for 99 cents. Pretend money, this time.'))} aria-label="Buy 5 gems with pretend money" style={{ minHeight: 28, padding: '0 8px', fontSize: 13 }}><Plus size={13} /> 99c</Btn>)}
        </Row>
      </Row>
      <Row wrap g={12} a="stretch">
        <div className="pond" style={{ position: 'relative', flex: '1 1 320px', height: 236, borderRadius: 12, overflow: 'hidden', boxShadow: '0 0 0 1px var(--line2)' }}>
          <svg viewBox="0 0 350 236" preserveAspectRatio="xMidYMid slice" style={{ display: 'block', width: '100%', height: '100%', background: '#cfe0e4' }}>
            <path d="M-40 122Q60 70 150 108T400 92V240H-40Z" fill="#8fb39a" /><path d="M-40 138H400V240H-40Z" fill="#4f8ea0" />
            <path d="M60 158h46M190 176h60M120 206h50M270 214h44" stroke="#8fc0cb" strokeWidth="3" strokeLinecap="round" />
            <path d="M236 150h130v12H236ZM252 162v50M300 162v50" stroke="#6b4a30" strokeWidth="6" fill="#8a6240" />
            <g transform="translate(288 150)">
              <path d="M-15 0V-26a15 15 0 0 1 30 0V0Z" fill="#c25a3a" /><circle cy="-46" r="13" fill="#f0cda8" /><path d="M-20-50h40M-12-52a12 11 0 0 1 24 0Z" stroke="#d9a63c" strokeWidth="5" fill="#d9a63c" strokeLinecap="round" />
              <path d="M-6-20L-92-72" stroke={['#7a5a3a', '#2f9e58', '#2f6fdb', '#c98500'][s.rod]} strokeWidth="4" strokeLinecap="round" /><path d="M-92-72V26" stroke="#fff" strokeWidth="1.5" />
            </g>
            <g style={{ transform: busy ? 'translate(196px,184px)' : 'translate(196px,176px)', transition: 'transform 220ms var(--out)' }}><circle r="7" fill="#fff" /><path d="M-7 0a7 7 0 0 1 14 0Z" fill="#d2382f" /></g>
            {pull && <g key={pull.n} className="fadein" transform="translate(196 130)"><path d="M-30 0C-16-20 12-20 24 0C12 20-16 20-30 0ZM20 0L40-14V14Z" fill={pull.t.c} stroke="#fff" strokeWidth="3" strokeLinejoin="round" /><circle cx="-14" cy="-4" r="3" fill="#fff" /></g>}
          </svg>
          <Col data-w="quest" data-at="r" g={5} style={{ position: 'absolute', left: 9, top: 9, width: 148, padding: '8px 10px', borderRadius: 9, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line)' }}>
            <Tx b s={13.5}>Supper for five</Tx>
            <Tx s={13} m>Catch fish: {s.caught} of 5</Tx>
            <Row g={3}>{[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ flex: 1, height: 6, borderRadius: 3, background: i < s.caught ? 'var(--c)' : 'var(--s3)' }} />)}</Row>
            <Btn v={s.caught === 5 && !s.quest ? 'main' : 'quiet'} disabled={s.caught < 5 || s.quest} onClick={claim} style={{ minHeight: 30, padding: 0, fontSize: 13 }}>{s.quest ? 'Collected' : 'Collect 50 coins'}</Btn>
          </Col>
          <Row data-w="dailyreward" data-at="r" g={4} style={{ position: 'absolute', left: 9, bottom: 9, padding: 5, borderRadius: 9, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line)' }}>
            {[1, 2, 3, 4, 5].map((d) => {
              const now = d === 3 && !s.day
              return <button key={d} type="button" disabled={!now} aria-label={`Day ${d}`} onClick={() => (set((o) => ({ ...o, day: true, coins: o.coins + 15 })), setNote('Day 3 collected: 15 coins. Miss a day and you start again at day 1.'))} style={{ display: 'grid', placeItems: 'center', width: 27, height: 30, borderRadius: 6, fontSize: 13, fontWeight: 650, background: now ? 'var(--c)' : 'var(--s2)', color: now ? 'var(--ci)' : 'var(--ink3)' }}>{d < 3 || (d === 3 && s.day) ? <Check size={14} /> : d === 5 ? <Gift size={14} /> : d}</button>
            })}
          </Row>
        </div>
        <Col f="1 1 218px" g={8}>
          <div className="tabs"><Pick v={tab} set={setTab} of={TABS} /></div>
          <div style={{ height: 190, position: 'relative' }}>
            {tab === 'odds' && (
              <Col data-w="loottable" data-at="r" g={8} style={{ paddingTop: 4 }}>
                {TIERS.map((t, i) => (
                  <Row key={t.name} g={8} style={{ fontSize: 14 }}>
                    <span data-w={i === 2 ? 'rarity' : undefined} data-at="l" style={{ width: 82, fontWeight: 650, color: `color-mix(in oklab, ${t.c} 74%, var(--ink))` }}>{t.name}</span>
                    <span style={{ flex: 1, height: 8, borderRadius: 5, background: 'var(--s3)', overflow: 'hidden' }}><i style={{ display: 'block', height: '100%', background: t.c, transformOrigin: '0 0', transform: `scaleX(${odds[i] / 100})`, transition: 'transform 300ms var(--out)' }} /></span>
                    <b style={{ width: 46, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{odds[i].toFixed(1)}%</b>
                  </Row>
                ))}
                <Tx s={13} m data-w="grind" data-at="bl" style={{ marginTop: 6 }}>{rod ? `About ${Math.max(0, Math.ceil((rod - s.coins) / mean))} more casts to afford the next rod.` : 'You own the best rod. Nothing left to fish for.'}</Tx>
              </Col>
            )}
            {tab === 'skills' && (
              <div data-w="skilltree" data-at="tl" style={{ position: 'absolute', inset: 0 }}>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}><path d="M50 82L22 42L50 12M50 82L78 42" fill="none" stroke="var(--line2)" strokeWidth="3" vectorEffect="non-scaling-stroke" /></svg>
                {SKILLS.map((k, i) => {
                  const can = !has(i) && s.points > 0 && (k.need < 0 || has(k.need))
                  return <button key={k.t} type="button" disabled={!can} onClick={() => learn(i)} style={{ position: 'absolute', left: `${k.x}%`, top: `${k.y}%`, translate: '-50% -50%', width: 100, padding: '5px 4px', borderRadius: 9, fontSize: 13, lineHeight: 1.25, background: has(i) ? 'var(--c)' : 'var(--s1)', color: has(i) ? 'var(--ci)' : can ? 'var(--ink)' : 'var(--ink3)', boxShadow: `0 0 0 ${can ? 2.5 : 1}px ${can ? 'var(--c)' : 'var(--line2)'}` }}><b>{k.t}</b><br />{k.d}</button>
                })}
                <Tx s={13} style={{ position: 'absolute', right: 0, bottom: 0, color: s.points ? 'var(--ct)' : 'var(--ink3)' }}>{s.points} to spend</Tx>
              </div>
            )}
            {tab === 'ranks' && (
              <Col data-w="leaderboard" data-at="r" g={2}>
                {ranks.map(([n, v], i) => <Row key={n} g={10} style={{ height: 33, padding: '0 10px', borderRadius: 8, fontSize: 14.5, background: n === 'You' ? 'color-mix(in oklab, var(--c) 17%, var(--s1))' : 'none', fontWeight: n === 'You' ? 700 : 450 }}><span style={{ width: 14, color: 'var(--ink3)' }}>{i + 1}</span><span style={{ flex: 1 }}>{n}</span><span style={{ fontVariantNumeric: 'tabular-nums' }}>{v}</span></Row>)}
              </Col>
            )}
            {tab === 'season' && (
              <Col data-w="seasonpass" data-at="r" g={8}>
                <Tx s={13} m>Autumn, 24 days left. Step {tier} of 7.</Tx>
                {(['Free', 'Paid'] as const).map((r) => (
                  <Row key={r} g={4}><Tx s={13} style={{ width: 34 }}>{r}</Tx>{[1, 2, 3, 4, 5, 6, 7].map((n) => { const I = r === 'Paid' ? [Shell, Sparkles, Anchor][n % 3] : n % 3 ? null : Coins; return <span key={n} style={{ flex: 1, height: 42, borderRadius: 6, display: 'grid', placeItems: 'center', background: n <= tier && r === 'Free' ? 'var(--c)' : 'var(--s2)', color: n <= tier && r === 'Free' ? 'var(--ci)' : 'var(--ink3)' }}>{I && <I size={14} />}</span> })}</Row>
                ))}
                <Row g={6} style={{ fontSize: 13, color: 'var(--ink2)' }}><Lock size={14} /> The paid row costs 8 dollars a season.</Row>
              </Col>
            )}
          </div>
        </Col>
      </Row>
      <Tx s={14.5} role="status" className="say4">{note}</Tx>
      <Row wrap g={8}>
        <Btn v="main" disabled={busy} onClick={cast} style={{ width: 116, opacity: 1 }}>{busy ? 'Waiting' : 'Cast the line'}</Btn>
        <Btn data-w="sink" data-at="b" disabled={!rod || s.coins < rod} onClick={buy}><Coins size={16} color="#c98500" /> {rod ? `Better rod, ${rod}` : 'Best rod'}</Btn>
        <Btn data-w="lootbox" data-at="b" disabled={s.gems < 5} onClick={open}><Gift size={16} /> Mystery box, 5 gems</Btn>
      </Row>
    </Col>
  )
}
