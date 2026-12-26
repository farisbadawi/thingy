# Thingy

**Stop calling it "the thingy".** A visual dictionary of 977 software words. Point at any part of a live scene and get its real name, what it means in plain English, and a sentence to tell your AI agent.

**[Open Thingy](https://farisbadawi.github.io/thingy/)**

![Thingy](public/share.png)

## What is in it

- **Boards.** 78 working scenes, from buttons and spacing to databases, security, games, 3D and AI agents. Nothing is a picture: you can press it, drag it, break it and fix it.
- **Describe it.** Press `/` and say it badly. "The dark part behind the popup" finds *scrim*.
- **Fix my prompt.** Paste a vague request. The vague parts light up and you choose what you mean.
- **Practice.** Ten quick questions a round. The ones you miss come back sooner.
- **For agents.** [`words.md`](https://farisbadawi.github.io/thingy/words.md) and [`words.json`](https://farisbadawi.github.io/thingy/words.json) hold the whole dictionary, and there is a small [skill](https://farisbadawi.github.io/thingy/skill/SKILL.md) for Claude Code.

It runs entirely in your browser. No account, no tracking, and your progress stays on your device.

## Run it

```sh
npm install
npm run dev     # http://localhost:5188
npm test        # words, search and the prompt fixer
npm run check   # opens every board in Chrome at two sizes (needs the dev server)
npm run build
```

## Add or fix a word

Words live in `src/data/words/`, one line each:

```
id | Name | What it means. | A sentence for an agent. | what people call it; another way to say it
```

Put `data-w="id"` on the matching part of the scene in `src/scenes/`, and the ring, label, search, quiz and exports follow. `npm test` tells you if anything is missing.

## Built with

React, TypeScript and Vite. The scenes are plain HTML, CSS, SVG and canvas. The neural network on the training board and the hashes on the chain board are real and run in the page.

MIT license.
