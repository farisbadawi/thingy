import { build } from './index'
import { FIELDS } from './fields'
import pairs from './mixups'
import details from './details'
import text, { mixes } from './words'

const mixups = pairs + mixes

const SITE = 'https://farisbadawi.github.io/thingy'
/** The dictionary as files that agents and other tools can read. Made at build time from the same source as the site. */
export function files() {
  const d = build(text, mixups, details)
  const json = FIELDS.map((f) => ({ field: f.name, boards: f.boards.map((b) => ({ id: b.id, title: b.title, words: (d.on[b.id] ?? []).map((w) => ({ id: w.id, name: w.name, means: w.means, say: w.say, alsoCalled: w.aka, decide: w.also, url: `${SITE}/#/b/${w.key}` })) })) }))
  // One line per word, so a text search returns the whole entry.
  const md = [
    '# Thingy: the real names of things in software',
    '',
    `${d.all.length} words. Each line: name | what it means | what people call it when they do not know the name | board`,
    ...FIELDS.flatMap((f) => ['', `## ${f.name}`, '', ...f.boards.flatMap((b) => (d.on[b.id] ?? []).map((w) => `- ${w.name} | ${w.means} | ${w.aka.join('; ')} | ${b.title}`))]),
    '',
    '## Easy to mix up',
    '',
    ...mixups.trim().split('\n').filter((l) => l.trim()).map((l) => {
      const [a, b, why] = l.split(' | ')
      return `- ${d.by[a].name} or ${d.by[b].name} | ${why}`
    }),
    '',
  ].join('\n')
  const skill = `---
name: thingy
description: Looks up the real name of a software or design thing the user describes vaguely ("the grey boxes while it loads", "the thing that slides up", "make it pop"). Use when a request names a part, effect, bug or feature in everyday words, or when two technical words could be confused.
---

# Find the real word first

\`words.md\` in this folder lists ${d.all.length} words from every part of software. Each line has the name, the meaning, what people call it when they do not know the name, and its board.

1. Search \`words.md\` for the telling words in the request. Try synonyms too. Do not read the whole file.
2. If one word clearly fits, use it, and say so in one short sentence: "I read that as a skeleton screen."
3. If two or more fit, ask one question that shows the difference in plain words. The section "Easy to mix up" has short differences.
4. If the request is a feeling ("nicer", "cleaner", "more modern"), offer two or three exact changes and let the user pick.
5. Use the real name in code, file names and explanations, so the user learns it.

Never make the user feel bad for not knowing a word. The list also lives at ${SITE}/
`
  return { 'words.json': JSON.stringify(json), 'words.md': md, 'skill/SKILL.md': skill }
}
