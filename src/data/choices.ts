/** "Which one?" guides. "## group", then "### id | question", then options "- name | pick it when | board/word", then "= " the safe default. */
export default `
## How it looks and works
### popup | Something should appear on top of the page
- Modal | they must finish or answer this before going on | overlays/modal
- Drawer | they need more room, but still want to see the page | overlays/drawer
- Popover | a few options that belong to the thing they pressed | overlays/popover
- Tooltip | a few words that explain an icon, on hover only | overlays/tooltip
- Toast | news that needs no answer: "Saved" | overlays/toast
- New page | it has many fields, or people want to link to it | url/slug
= Popover for small things, a new page for big things. Use a modal only when they really must stop.
### onoff | Choosing between options
- Toggle | one thing is on or off, and it works at once | forms/toggle
- Checkbox | any number of things, saved with a button | forms/checkbox
- Radio buttons | exactly one of two to five, all visible | forms/radio
- Dropdown | exactly one of six or more | forms/select
- Segmented control | switching the view between two to four options | phone/segmented
= Radio buttons. People see every option without pressing anything.
### manyitems | Showing a lot of items
- Table | people compare numbers or details across rows | table/row
- List | people look for one item by its name | cards/listview
- Grid of cards | the picture is what matters | cards/gridview
- Kanban board | items move through steps | plan/column
- Map | the place is what matters | maps/marker
= A list. It works at every size and is the quickest to read.
### longlist | The list is very long
- Pages with numbers | people need to come back to the same spot, or reach the footer | nav/pagination
- Load more button | people browse, but should stay in control | nav/pagination
- Infinite scroll | endless content for fun, like a photo feed | nav/infinite
= Load more. It keeps the footer reachable and never surprises anyone.
### waiting | Something takes time
- Nothing | it takes under about 200 milliseconds | loaders/delay
- Spinner | a short wait in a small place, such as inside a button | states/spinner
- Skeleton | a page or list whose shape you know | states/skeleton
- Progress bar | longer than about five seconds, and you know how far it is | states/progress
- Do it in the background | longer than half a minute | jobs/queue
= Skeleton for pages, spinner inside buttons.
### menuplace | Where the main menu goes
- Top bar | a website with up to seven links | page/header
- Sidebar | a tool people use all day, with many sections | nav/sidebar
- Bottom tab bar | a phone app with three to five sections | phone/tabbar
- Hamburger | small screens only, for the less important links | nav/hamburger
= Top bar for websites, sidebar for tools, tab bar for phones.
### fonts | Which kind of typeface
- Sans serif | interfaces, small text, a modern feel | type/sans
- Serif | long reading, or a classic and calm feel | type/serif
- Monospace | code and columns of numbers | type/mono
- Display | huge headings only | type/typeface
= One good sans serif for everything. Add a second one only if you can say why.
### easingpick | How something should move
- Ease out | it appears or answers a press | easing/easeout
- Ease in | it leaves the screen | easing/easein
- Ease in and out | it moves from one place to another | easing/easeinout
- Spring | it is dragged, dropped or should feel alive | easing/spring
- Linear | a spinner or a progress bar | easing/linear
= Ease out, 200 milliseconds.
### imageformat | Which image format
- SVG | logos, icons and drawings | formats/svg
- WebP or AVIF | photos on a website | formats/webp
- JPEG | photos that must open everywhere, such as in email | formats/jpg
- PNG | screenshots, or a picture with a see-through background | formats/png
- MP4 instead of GIF | anything that moves | formats/mp4
= SVG for drawings, WebP for photos.

## What to build it with
### webkind | What kind of website
- Plain HTML and CSS | a few pages that rarely change | browser/html
- Astro | content first: blog, docs, marketing | render/ssg
- Next.js or a similar framework | accounts, data, and pages that Google should find | render/ssr
- React with Vite | an app behind a sign in, where search engines do not matter | render/csr
- A site builder | you never want to touch code | landing/valueprop
= Astro for content, Next.js for an app. For one page, plain HTML.
### phonekind | A phone app or a website
- Website that works on phones | people use it now and then | grid/responsive
- Installable web app (PWA) | often used, but simple | native/pwan
- React Native or Flutter | iPhone and Android with one team | native/crossp
- Native Swift or Kotlin | you need the newest phone features or top speed | native/nativea
= A website first. Build an app once people come back every week.
### language | Which programming language to start with
- JavaScript or TypeScript | anything in a browser, and most web servers | langs/ts
- Python | data, AI, scripts, automation | langs/python
- Swift | iPhone and Mac apps | langs/swift
- C# | games with Unity | langs/csharp
- Luau | Roblox games | game/loopg
- SQL | asking a database questions, next to any of the others | langs/sql
= TypeScript for apps, Python for data and scripts.
### ts | JavaScript or TypeScript
- JavaScript | a tiny script, or your first week of learning | langs/js
- TypeScript | anything you will still have next month, and anything an AI agent writes | langs/ts
= TypeScript. It catches mistakes before you run the code, and it gives your agent better feedback.
### styling | How to write the styles
- Tailwind | fast work, many components, AI agents know it well | browser/css
- Plain CSS | small sites and full control | browser/css
- A component library | internal tools, where looks matter less than speed | system/component
= Tailwind for apps, plain CSS for a single page.
### gameengine | Which game engine
- Plain canvas or Phaser | a small 2D game in the browser | engine/sceneview
- Godot | 2D or small 3D, free and open source | engine/hierarchy
- Unity | phone games and most 3D | engine/inspector
- Unreal | large 3D with film quality light | materials/envmap
- Roblox | your players are already there | online/lobby
= Godot to learn, Phaser if it must run in a browser.
### database | Where to keep the data
- Nothing, just a file | it never changes while the app runs | api/json
- The browser itself | only for this one person, on this one device | browser/localstorage
- Postgres | almost everything else | stores/relational
- SQLite | one server, or an app on a phone or desktop | stores/relational
- Document database | every item has a different shape | stores/document
- Object storage | pictures, videos and files | stores/objectstore
= Postgres. You will rarely outgrow it.
### backendkind | Do you need your own server
- No server | nothing is shared between people | architecture/frontend
- Ready made backend, such as Supabase or Firebase | accounts and data, without running anything yourself | architecture/backendx
- Serverless functions | a few small jobs, or uneven traffic | architecture/serverlessa
- Your own server | long jobs, live connections, or full control | backend/service
= A ready made backend. Move later if you must.
### apikind | Which kind of API
- REST | almost always, and always for the public | api/rest
- GraphQL | many different screens need different parts of the same data | api/graphql
- Webhook | the other side should tell you when something happens | live/webhook
- gRPC | your own servers talking to each other, very fast | contracts/grpc
= REST.
### livekind | Getting updates live
- Ask again every few seconds | small numbers, and a few seconds late is fine | live/polling
- Server-sent events | only the server talks, such as an AI answer appearing word by word | live/sse
- WebSocket | both sides talk all the time: chat, games, shared editing | live/websocket
= Ask again every ten seconds. Change it only when that is not enough.
### hostpick | Where to put it online
- Static host such as GitHub Pages or Cloudflare Pages | files only, no server | cloud/provider
- Vercel or Netlify | a modern framework with little setup | deploy/deployx
- Railway, Render or Fly | an app that must keep running, with a database | cloud/containerx
- A small virtual server | the lowest price, and you like taking care of it | cloud/vm
- AWS, Google Cloud or Azure | a company needs it, or you use their special services | cloud/provider
= Static host if you can. Vercel or Railway if you cannot.

## Accounts, money and safety
### signinkind | How people sign in
- Google or Apple | most people, with the least effort | login/oauth
- Magic link | no passwords, for apps people open now and then | login/magiclink
- Passkey | safest and quickest, best next to another way | login/passkey
- Email and password | people expect it, or have no other account | login/password
- No account at all | nothing needs saving | states/partial
= Google plus a magic link. No passwords to leak.
### secretplace | Where to keep a key or password
- Environment variable on the server | always, for keys your app uses | config/envvar
- Secret manager | a team, or many keys that change | secrets/managerx
- In the page's code | only keys made to be public | browser/js
- In the Git project | never | attacks/leak
= Environment variable on the server, and .env listed in .gitignore.
### paykind | How to take payment
- Stripe Checkout or a similar hosted page | almost always | payments/checkout
- A store platform such as Shopify | you sell physical things | store/detail
- In-app purchase | digital things inside an iPhone or Android app | release/iap
- Merchant of record such as Paddle | worldwide software sales, and they handle the tax | payments/gateway
= Hosted checkout. Card numbers never touch your server.
### pricekind | How to charge
- Subscription | it is useful every month | pricing/flatrate
- One time | it does one job, and then it is done | pricing/onetime
- Per person | teams use it, and more people means more value | pricing/perseat
- By use | each use costs you money, as with AI | pricing/usagebased
- Free with a paid upgrade | free people bring in others | pricing/freemium
= A simple subscription with a short free trial.

## Working with AI
### aiway | Making AI know your things
- Put it in the prompt | it fits in a few pages | prompt/contextp
- Search your files first (RAG) | many documents, and they change | rag/ragx
- Give it a tool | the answer is live: a price, a stock level, a calendar | agents/tool
- Fine-tune a model | a fixed style or format, with thousands of examples | training/finetune
= The prompt. Then search. Fine-tuning comes last.
### modelsize | Small or large model
- Small and cheap | sorting, short summaries, simple questions, large numbers | tokens/modelsize
- Medium | most writing, most code | tokens/modelsize
- Large | hard problems, long tasks, planning | llm/reasoning
- On your own computer | private data, or no internet | tokens/localmodel
= Medium. Test a smaller one with 20 real examples before you pay for large.
### agenthelp | Where to put instructions for your coding agent
- In the message | this one task only | prompt/taskp
- Project file such as CLAUDE.md or AGENTS.md | true for every task in this project | coding/instructionfile
- A skill | a set of steps you repeat now and then | coding/slashcmd
- A hook | it must happen every time, without being asked | coding/hookx
- An MCP server | it needs data or actions from another program | agents/mcp
= The project file, kept under a page.
### onechat | Same chat or a new one
- Same chat | the next step needs what was just said | llm/context
- New chat | a new task, or it starts to forget | coding/compaction
- A helper agent | a side job that would fill the chat with details | agents/subagent
= A new chat for each task. It costs less and works better.

## Code and shipping
### testkind | Which tests to write
- Unit test | one function with rules: prices, dates, scores | testing/unit
- Integration test | parts that talk: your code and the database | testing/integration
- End to end test | the few paths that must never break: sign up, pay | testing/e2e
- Just click through it | it changes every day and nobody uses it yet | testing/manual
= Unit tests for rules, plus one end to end test for the path that makes money.
### gitway | Undoing a change in Git
- Discard the change | it is not committed yet, and you do not want it | terminal/command
- Stash | not committed yet, but you want it later | git/stash
- Revert | already shared: adds a new commit that undoes the old one | git/revert
- Reset | only on your computer, never shared | git/commit
= Revert. It never destroys anything.
### mergeway | Bringing a branch back
- Merge | keep the full story, exactly as it happened | git/merge
- Squash and merge | many small commits become one clean one | pr/squash
- Rebase | a straight line, on a branch only you use | git/rebase
= Squash and merge.
### stateway | Where to keep what the app remembers
- Inside the component | only that one piece needs it | state/local
- In the address | people should be able to share or refresh it | state/urlstate
- In a shared store | many far apart pieces need it | state/store
- On the server | it must survive, or others must see it | state/serverstate
= As close as possible to where it is used.
### reuse | Write it or install it
- Write it | under about 50 lines, or it is the heart of your app | quality/abstraction
- Install a library | dates, payments, sign in, encryption, charts | files/deps
- Copy one function | you need a tiny part of a large library | speed/bundle
= Install for anything with safety or time zones in it. Write the rest.
### colorformat | How to write colors
- Hex, like 2563EB | copying one color between tools | color/hex
- HSL | making something lighter or stronger by hand | color/hue
- OKLCH | a set of shades that look evenly spaced | color/palette
- Tokens with names | any real project | system/token
= Tokens with names, written in OKLCH or hex.
### speedfix | It is slow. What helps most
- Smaller images | large pictures on the page | speed/imageopt
- Load later | things below the first screen | speed/lazy
- Split the code | a big app where people visit one page | speed/split
- A copy close by (CDN) | visitors far from your server | scale/cdn
- An index | one slow list or search | tables/indexx
- A cache | the same answer is asked for again and again | backend/cachex
= Measure first. On most sites it is the images.
### datalook | Which chart
- Line | change over time | charts/line
- Bar | comparing things | charts/bar
- One big number | there is only one thing to know | charts/stat
- Donut | two to four parts of a whole | charts/donut
- Table | people need the exact values | table/cell
= Bar. When in doubt, sort it from large to small.
`
