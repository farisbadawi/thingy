# Thingy

**Stop calling it "the thingy".** A visual dictionary of more than 1,900 software words. Click any part of a live scene and get its real name, what it means in plain English, and a sentence to tell your AI agent.

**[Open Thingy](https://farisbadawi.github.io/thingy/)**

![Thingy](public/share.png)

## What is in it

- **Boards.** 158 working scenes, from buttons and spacing to databases, security, games, sound, robots and AI. Each one has three modes. **Learn** holds still: click a part and it tells you what you are looking at, its name and what it means. **Try it** works like the real thing. **Test me** asks you to find parts and match meanings.
- **Describe it.** Press `/` and say it badly. "The dark part behind the popup" finds *scrim*.
- **Write a prompt.** 64 short prompts for common jobs. Tap the colored parts to make them yours. Each one shows roughly how many tokens it costs. Or paste your own, and the vague parts light up.
- **Fix a problem.** Paste an error, or say what is wrong. You get what it means, the usual causes, and what to tell your agent.
- **Which one?** 36 short guides for choices such as modal or drawer, REST or GraphQL, subscription or one time.
- **Practice.** Ten quick questions a round. The ones you miss come back sooner.
- **For agents.** [`words.md`](https://farisbadawi.github.io/thingy/words.md) and [`words.json`](https://farisbadawi.github.io/thingy/words.json) hold the whole dictionary, and there is a small [skill](https://farisbadawi.github.io/thingy/skill/SKILL.md) for Claude Code.

It runs entirely in your browser. No account, no tracking, and your progress stays on your device.

## Run it

```sh
npm install
npm run dev     # http://localhost:5188
npm test        # words, search, prompts and problems
npm run check   # opens every board in Chrome at two sizes (needs the dev server)
node scripts/modes.mjs           # uses all three modes on every board, and answers every test
node scripts/taps.mjs            # presses every toggle in Try it
node scripts/still.mjs --write   # after changing a scene: measures the space it needs, so it never jumps
npm run build
```

## Add or fix a word

Words live in `src/data/words/`, one line each:

```
id | Name | What it means. | A sentence for an agent. | what people call it; another way to say it | what else to decide; second thing
```

The last part is optional. Put `data-w="id"` on the matching part of the scene in `src/scenes/`, and write one line in `src/data/spots/` that says what to look at in the picture. The outline, name tag, search, tests and exports follow. `npm test` tells you if anything is missing.

Prompts are in `src/data/recipes.ts`, problems in `src/data/broken.ts`, guides in `src/data/choices.ts`. All three are plain text with the format explained at the top.

## Built with

React, TypeScript and Vite. The scenes are plain HTML, CSS, SVG and canvas. The neural network on the training board and the hashes on the chain board are real and run in the page.

MIT license.
