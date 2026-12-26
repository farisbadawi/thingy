import { describe, expect, it } from 'vitest'
import { HOMONYMS, bare, build, readSpots } from './index'
import { BOARDS, FIELDS, PATHS, boardOf } from './fields'
import { fit, inspect, ruleCount, ruleKeys } from './fix'
import pairs from './mixups'
import details from './details'
import { PICKS } from './picks'
import spotText from './spots'
import vague from './vague'
import text, { mixes } from './words'
import { SHOP } from '../ui/shop'
import { EXAMPLES } from '../ui/finder'

const mixups = pairs + mixes
const d = build(text, mixups, details)
const DASH = /[\u2013\u2014]| -- /

describe('the words', () => {
  it('every board has words, and no words belong to a missing board', () => {
    for (const b of BOARDS) expect(d.on[b.id]?.length ?? 0, b.id).toBeGreaterThanOrEqual(7)
    for (const k of Object.keys(text)) expect(boardOf[k], k).toBeTruthy()
  })
  it('every word is complete, unique and plainly written', () => {
    for (const b of BOARDS) {
      const ids = d.on[b.id].map((w) => w.id)
      expect(new Set(ids).size, b.id).toBe(ids.length)
      const names = d.on[b.id].map((w) => w.name)
      expect(new Set(names).size, b.id + ' names').toBe(names.length)
    }
    for (const line of Object.values(text).flatMap((t) => t.trim().split('\n'))) expect([5, 6], line).toContain(line.split(' | ').length)
    for (const w of d.all) {
      expect(w.name && w.means && w.say, w.key).toBeTruthy()
      expect(w.aka.length, w.key).toBeGreaterThan(0)
      expect(w.means, w.key).toMatch(/[.?!"]$/)
      expect(w.say, w.key).toMatch(/[.?!]$/)
      expect([w.name, w.means, w.say, ...w.aka, ...w.also].join(' '), w.key).not.toMatch(DASH)
      expect(w.means.length, w.key).toBeLessThan(150)
    }
  })
  it('every extra detail belongs to a real word', () => {
    for (const l of details.trim().split('\n')) expect(d.by[l.split(' | ')[0]], l).toBeTruthy()
    expect(details).not.toMatch(DASH)
  })
  it('the paths, the home scene and the mix-ups point at real things', () => {
    for (const p of PATHS) for (const b of p.boards) expect(boardOf[b], p.id + ' ' + b).toBeTruthy()
    for (const k of Object.values(SHOP)) expect(d.by[k], k).toBeTruthy()
    const lines = mixups.trim().split('\n').filter((l) => l.trim())
    for (const l of lines) {
      const [a, b, why] = l.split(' | ')
      expect(d.by[a], a).toBeTruthy()
      expect(d.by[b], b).toBeTruthy()
      expect(why, l).toMatch(/[.?]$/)
      expect(l).not.toMatch(DASH)
    }
    expect(lines.length).toBeGreaterThan(80)
    expect(FIELDS.length).toBe(15)
  })
})

describe('search', () => {
  const top = (q: string, n = 1) => d.find(q).slice(0, n).map((h) => h.word.key)
  const WANT: [string, string, number?][] = [
    [EXAMPLES[0], 'states/skeleton'], [EXAMPLES[1], 'overlays/scrim'], [EXAMPLES[2], 'cards/badge'], [EXAMPLES[3], 'type/lineheight'],
    [EXAMPLES[4], 'easing/overshoot', 3], [EXAMPLES[5], 'deploy/rollback'], [EXAMPLES[6], 'llm/hallucination'], [EXAMPLES[7], 'git/conflict'],
    ['slides up from the bottom', 'phone/sheet'], ['three lines menu', 'nav/hamburger'], ['modal', 'overlays/modal'], ['modl', 'overlays/modal', 4],
    ['charged twice', 'payments/idempotency'], ['bones', 'mesh/rig'], ['too shiny', 'mesh/material', 4], ['white box around my logo', 'formats/transparency'],
    ['runs too fast on fast computers', 'physics/deltatime'], ['link preview', 'seo/ogimage'], ['reads the page out loud', 'access/screenreader'],
    ['chat with my files', 'rag/ragx'], ['open a port', 'network/portforward'], ['who can do what', 'permissions/rbac', 6], ['make the street look nicer', 'world/setdressing', 40],
  ]
  it.each(WANT)('%s', (q, key, n = 1) => expect(top(q, n)).toContain(key))
  it('finds every word by its own name', () => {
    const lost = d.all.filter((w) => !d.find(w.name, 6).some((h) => bare(h.word.name) === bare(w.name))).map((w) => w.key)
    expect(lost).toEqual([])
  })
  it('shows one thing once, and every real double meaning', () => {
    const rows = (q: string) => d.find(q, 8).map((h) => bare(h.word.name)).filter((n) => n === q)
    for (const n of new Set(d.all.map((w) => bare(w.name)))) if (!HOMONYMS.has(n)) expect(rows(n).length, n).toBeLessThan(2)
    for (const n of HOMONYMS) expect(d.all.filter((w) => bare(w.name) === n).length, n).toBeGreaterThan(1)
  })
  it('is quick', () => {
    const t = performance.now()
    for (let i = 0; i < 100; i++) d.find('the dark part behind the popup')
    expect((performance.now() - t) / 100).toBeLessThan(12)
  })
})

describe('fix my prompt', () => {
  it('every rule points at real words and has no dashes', () => {
    for (const k of ruleKeys) if (k !== '?') expect(d.by[k], k).toBeTruthy()
    expect(ruleCount).toBeGreaterThan(35)
    expect(vague).not.toMatch(DASH)
  })
  const parts = (t: string) => inspect(t, d).filter((p) => p.choices).map((p) => p.text)
  it.each([
    ['make it pop', ['make it pop']],
    ['Make the page look nicer and add some animations.', ['look nicer', 'add some animations']],
    ['the popup is weird', ['the popup', 'is weird']],
    ['add the grey boxes while it loads', ['the grey boxes while it loads']],
    ['Use ease out for 200ms on the modal.', []],
  ])('%s', (t, want) => expect(parts(t)).toEqual(want))
  it('never loses a character', () => {
    for (const t of ['Make it pop!  And the thing at the top is broken.', 'its slow', '', 'ok']) expect(inspect(t, d).map((p) => p.text).join('')).toBe(t)
  })
  it('keeps capitals', () => expect(fit('give it room', 'Make it pop')).toBe('Give it room'))
})

describe('what to look at', () => {
  const spots = readSpots(spotText)
  it('every word has one plain line, and every line belongs to a word', () => {
    expect(d.all.filter((w) => !spots[w.board.id]?.[w.id]).map((w) => w.key)).toEqual([])
    expect(Object.entries(spots).flatMap(([b, l]) => Object.keys(l).filter((id) => !d.by[b + '/' + id]).map((id) => b + '/' + id))).toEqual([])
    for (const [b, l] of Object.entries(spots)) for (const [id, t] of Object.entries(l)) {
      expect(t.length, b + '/' + id).toBeLessThan(125)
      expect(t, b + '/' + id).toMatch(/[.?!]$/)
      expect(t, b + '/' + id).not.toMatch(DASH)
    }
  })
})

describe('buttons that stand for a word', () => {
  it('every one points at a real word on its own board', () => {
    expect(Object.entries(PICKS).flatMap(([b, l]) => l.filter(([, id]) => !d.by[b + '/' + id]).map(([t, id]) => `${b} ${t} ${id}`))).toEqual([])
  })
})
