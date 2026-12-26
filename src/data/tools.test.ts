import { describe, expect, it } from 'vitest'
import { BOARDS } from './fields'
import { words } from './index'
import { GUIDES, RECIPES, TROUBLES, cut, diagnose, fill, tokens } from './tools'

const d = await words()
const ids = new Set(BOARDS.map((b) => b.id))
/** Words on boards that are still being written are reported by the "every word is complete" test. */
const known = (key: string) => !!d.by[key]
const twice = (l: string[]) => l.filter((x, i) => l.indexOf(x) !== i)

describe('ready-made prompts', () => {
  it('have their own address, a title and a text', () => {
    expect(twice(RECIPES.map((r) => r.id))).toEqual([])
    expect(RECIPES.filter((r) => !r.title || !r.about || !r.bits.length)).toEqual([])
  })
  it('stay short, because every word costs tokens', () => {
    const size = (r: (typeof RECIPES)[0]) => tokens(r.bits.map((b) => ('text' in b ? b.text : b.options[0].t)).join(''))
    expect(RECIPES.filter((r) => size(r) > 190).map((r) => `${r.id} ${size(r)}`)).toEqual([])
  })
  it('have no broken blanks', () => {
    const bad = RECIPES.filter((r) => r.bits.some((b) => ('text' in b ? /[{}|]/.test(b.text) : b.options.some((o) => !o.t.trim()))))
    expect(bad.map((r) => r.id)).toEqual([])
  })
})

describe('problems', () => {
  it('are complete and lead to real words', () => {
    expect(twice(TROUBLES.map((t) => t.id))).toEqual([])
    expect(TROUBLES.filter((t) => !t.title || !t.means || !t.causes.length || !t.say).map((t) => t.id)).toEqual([])
    expect(TROUBLES.filter((t) => t.word && !(ids.has(t.word.split('/')[0]) && known(t.word))).map((t) => `${t.id} ${t.word}`)).toEqual([])
  })
  it.each([
    ["TypeError: Cannot read properties of undefined (reading 'map')", 'undefinedprop'],
    ["undefined is not an object (evaluating 'user.name')", 'undefinedprop'],
    ['Uncaught TypeError: items.map is not a function', 'mapfn'],
    ['Uncaught TypeError: save is not a function', 'notfunction'],
    ['ReferenceError: window is not defined', 'notdefined'],
    ["Access to fetch at 'https://api.example.com' from origin 'http://localhost:5173' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present", 'cors'],
    ['TypeError: Failed to fetch', 'failedfetch'],
    ['Hydration failed because the server rendered HTML did not match the client', 'hydration'],
    ['Error: Too many re-renders. React limits the number of renders', 'tooManyRenders'],
    [`SyntaxError: Unexpected token '<', "<!DOCTYPE "... is not valid JSON`, 'jsonparse'],
    ['Error: listen EADDRINUSE: address already in use :::3000', 'eaddrinuse'],
    ['zsh: command not found: pnpm', 'command'],
    ['bash: pnpm: command not found', 'command'],
    ["Error: Cannot find module 'express'", 'modulenotfound'],
    ["ModuleNotFoundError: No module named 'requests'", 'modulenotfound'],
    ['npm ERR! code ERESOLVE', 'npmpeer'],
    ['error: failed to push some refs. Updates were rejected because the remote contains work', 'gitrejected'],
    ['CONFLICT (content): Merge conflict in src/app.tsx', 'gitconflict'],
    ['git@github.com: Permission denied (publickey).', 'gitauth'],
    ['ERROR: relation "users" does not exist', 'dbrelation'],
    ['duplicate key value violates unique constraint "users_email_key"', 'e409'],
    ["Type 'string' is not assignable to type 'number'.", 'tserror'],
    ['Request failed with status code 401', 'e401'],
    ['HTTP 429 Too Many Requests', 'e429'],
    ['FATAL ERROR: JavaScript heap out of memory', 'oom'],
    ['the button does nothing', 'clicknothing'],
    ['my changes dont show up', 'cached'],
    ['page scrolls sideways on my phone', 'sideways'],
    ['it is gone after a refresh', 'refreshlost'],
    ['the site is slow to load', 'slowload'],
    ['it says its fixed but it is still broken', 'agentlies'],
    ['our emails go to spam', 'emailspam'],
  ])('%s', (text, id) => {
    expect(diagnose(text)[0]?.t.id).toBe(id)
  })
  it('puts the names from the error into the answer', () => {
    const f = diagnose("Cannot read properties of null (reading 'price')")[0]
    expect(fill(f.t.means, f.got)).toContain('price')
    expect(fill(f.t.say, f.got)).toContain('null')
    const c = diagnose('zsh: command not found: pnpm')[0]
    expect(fill(c.t.say, c.got)).toContain('pnpm')
  })
  it('leaves no marks behind when a name is missing', () => {
    for (const t of TROUBLES) for (const s of [t.means, t.say]) expect(cut(fill(s, [])).some((b) => 'text' in b && /[{}]/.test(b.text))).toBe(false)
  })
})

describe('which one', () => {
  it('every guide is complete and leads to real words', () => {
    expect(twice(GUIDES.map((g) => g.id))).toEqual([])
    expect(GUIDES.filter((g) => !g.ask || g.options.length < 2 || !g.safe || g.options.some((o) => !o.name || !o.when)).map((g) => g.id)).toEqual([])
    const bad = GUIDES.flatMap((g) => g.options.filter((o) => o.word && !(ids.has(o.word.split('/')[0]) && known(o.word))).map((o) => `${g.id} ${o.word}`))
    expect(bad).toEqual([])
  })
})

it('no long dashes anywhere', () => {
  const files = import.meta.glob<string>(['./*.ts', './words/*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true })
  expect(Object.keys(files).length).toBeGreaterThan(8)
  const bad = Object.entries(files).flatMap(([f, t]) => t.split('\n').filter((l) => /[\u2013\u2014]| -- /.test(l)).map((l) => `${f}: ${l.slice(0, 80)}`))
  expect(bad).toEqual([])
})
