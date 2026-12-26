/** Ready prompts. A heading line: ### id | title | what it gives you. Then the prompt.
 *  {a|b|c} is a choice, the first one is used at the start. {?words} is a blank to fill in. Kept short on purpose: fewer tokens, less to misread. */
export const GROUPS: [string, string][] = [
  ['Start something new', `
### landing | A landing page | One page that explains a thing and gets people to act
Build a one page site for {?a small bakery}. Goal: get visitors to {book a visit|buy|join the waitlist|send a message}.
Sections in order: hero with one headline and one button, {three|four|six} benefits, social proof, {pricing|how it works|gallery}, FAQ, footer.
Style: {calm and minimal|bold and playful|editorial with large type|warm and handmade}, one accent color, one typeface.
Use {plain HTML and CSS|React|Next.js}. Mobile first, no horizontal scroll at 390px. Mark every made-up text with TODO.
### website | A website with several pages | A normal site for a business or a person
Build a website for {?a bike repair shop} with these pages: {?Home, Services, Prices, Contact}.
Shared header with the logo on the left and links on the right, which becomes a hamburger menu under 768px. Shared footer with address and hours.
Use {Astro|Next.js|plain HTML and CSS} and keep the text in separate files so I can edit it without touching code.
Each page gets its own title tag, meta description and Open Graph image.
### portfolio | A portfolio | Show your work and get contacted
Build a portfolio for {?a product designer}. Home page: name, one sentence about what I do, then {four|six|eight} projects in a {two column grid|single large column|masonry layout}.
Each project opens a case study: problem, what I did, result, large images.
Style: {quiet, lots of whitespace|large type, strong contrast|dark with one accent color}. Images lazy load and never shift the layout. Put projects in one data file.
### saas | A web app with accounts | People sign in and keep their own data
Build a web app where people can {?track their houseplants}. Start with the smallest version that works.
Stack: {Next.js with Supabase|React with Firebase|Django|Rails}. Sign in with {email and password|a magic link|Google}.
Screens: sign in, a list, a detail page, a form to add and edit, settings. Every screen needs loading, empty and error states.
Each person may only read and change their own rows. Enforce that in the database, not only in the interface.
Show me the tables first and wait for my yes.
### mobile | A phone app | For iPhone, Android or both
Build a phone app that {?reminds people to drink water} with {React Native and Expo|Flutter|SwiftUI, iPhone only|Kotlin, Android only}.
Screens: {?Today, History, Settings}, in a tab bar at the bottom. Respect the safe area and use 44pt touch targets.
Save data {on the phone only|in an online account}. It must work offline.
Ask for notification permission only after the first reminder is set, with one sentence saying why.
### store | An online store | Products, a cart and payment
Build an online store for {?hand made soap}, about {20|100|1000} products.
Pages: listing with filters and sort, product page with a variant picker and stock level, cart drawer, checkout.
Take payment with {Stripe Checkout|Shopify|PayPal}. Never handle card numbers yourself. Stock goes down only after the payment webhook confirms.
Use test mode and tell me which test card to use.
### dashboard | A dashboard | Numbers on one screen
Build a dashboard for {?a small gym}. Top row: {three|four|five} stat tiles, each with the change against last month.
Below: one line chart over time, one bar chart by {category|location|person}, and a table with sort, filter and CSV export.
One date range control changes everything. Data comes from {a CSV file|an API|a database}; use made-up data in the same shape for now.
Bar axes start at zero. Every chart has a title that says what it shows, with the unit.
### game | A small game | Playable in the browser
Build a {side scrolling platformer|top down shooter|puzzle game|endless runner} that runs in the browser, using {plain canvas|Phaser|Three.js}.
The player can {?run, jump and collect stars}. You lose when {time runs out|health reaches zero|you fall}.
Use delta time so the speed is the same on every computer. Keyboard and touch controls. Start, pause and game over screens.
Add coyote time of 100ms and a jump buffer. Use simple shapes until it feels good to play.
### roblox | A Roblox game | A first version to play with friends
Build a Roblox {obby|tycoon|simulator|round based game} about {?running a pizza place}. Use Luau.
Players earn {coins|gems} by {?serving customers} and spend them on {upgrades|pets|new areas}. Show both on the leaderboard.
Save progress with DataStoreService, with retries and pcall. The server decides every purchase and reward; never trust the client.
List every script, where it goes in the Explorer, and how to test it in Studio.
### extension | A browser extension | Adds something to pages you visit
Build a Chrome extension with Manifest V3 that {?hides comments on news sites}.
It works on {?example.com only}. Ask for the fewest permissions possible and explain each one.
A popup has one on and off switch, remembered between visits. Tell me how to load it unpacked.
### bot | A chat bot for Discord, Slack or Telegram | Answers commands in a group
Build a {Discord|Slack|Telegram} bot in {TypeScript|Python} that {?posts the lunch menu every day at 11}.
Commands: {?/menu, /vote}. Keep the token in an environment variable and add an example .env file without it.
Reply within three seconds; for slower work say "working on it" first. Handle rate limits. Tell me how to host it for {free|under 5 dollars a month}.
### aichat | A chat with AI in it | Your own assistant for one job
Build a chat app where an AI answers questions about {?our help articles}. Use {the Claude API|a local model with Ollama}.
Stream the reply, with a Stop button. The API key stays on the server.
Answer only from the documents, cite the source under each answer, and say "I do not know" when it is not there.
Limit each person to {20|50|100} messages a day and log the cost per conversation.
### api | An API | So other programs can use your data
Build a REST API in {TypeScript with Hono|Python with FastAPI|Go} for {?booking tennis courts}.
Endpoints to list, read, create, update and delete. JSON in and out. Validate every input and return 400 with a clear message.
Use API keys, a rate limit of {60|300} calls a minute, and pagination on lists.
Generate OpenAPI docs and one test per endpoint, for the good case and the bad case.
### script | A script that saves you time | One boring job, done by the computer
Write a {Python|Bash|Node} script that {?renames all photos in a folder by the date they were taken}.
First do a dry run that prints what would change. Only change files when I add the apply flag. Never overwrite or delete an original.
Print one line per file and a summary. Show me the exact command to run.
### scraper | Collect data from websites | Into a spreadsheet, politely
Write a {Python|Node} script that collects {?name, price and address} from {?https://example.com/list}.
Check the terms and robots.txt first and tell me if it is not allowed. Prefer an official API if there is one.
One request every {2|5} seconds, stop on errors, save to {CSV|JSON|Google Sheets}. Keep a log so it can continue where it stopped.
### automation | An automation | When this happens, do that
Build an automation: when {a form is sent|an email arrives|a file is added|it is Monday at 9}, {?add a row to a sheet and message me}.
Use {n8n|Make|Zapier|a small script with a schedule}. Running it twice for the same item must not do it twice.
If a step fails, try three times, then tell me by {email|Slack}. List every account it needs access to, and why.
### desktop | A desktop app | A real window on Mac or Windows
Build a desktop app for {Mac|Windows|both} that {?turns voice notes into text} with {Tauri|Electron|SwiftUI}.
One window with a sidebar. Remember its size and position. Normal menus and shortcuts, with Settings where people expect it.
Files stay on the computer. Tell me how to build an installer and what code signing I need.
### blog | A blog | Writing that loads fast and gets found
Build a blog with {Astro|Next.js|Hugo}. Posts are Markdown files with a title, date and summary.
Home lists posts, newest first. Post pages use a 65 character line length, large readable type and a table of contents for long posts.
Add an RSS feed, sitemap, Open Graph images and dark mode. No JavaScript unless a feature needs it.
### quiz | A quiz or a learning tool | Questions, answers and progress
Build a quiz app about {?European capitals} with {20|50|100} questions in one data file.
One question per screen, {four choices|type the answer|both}. After each answer show if it was right and one sentence that explains why.
Questions I miss come back sooner. Save progress in the browser. Works with only a keyboard.
### gadget | A small electronics project | A board, a sensor and some code
Help me build {?a plant that texts me when it is dry} with {an ESP32|an Arduino Uno|a Raspberry Pi}.
List the exact parts with rough prices, then a wiring table: part, pin, wire color. Warn me about anything that could break or get hot.
Then the code, with comments. Test one part at a time, and tell me what I should see at each step.
### internal | A tool for a small team | Replaces a messy spreadsheet
Build an internal tool for {?a dental lab} that replaces this spreadsheet: {?columns go here}.
Roles: {admin and staff|admin, staff and read only}. Staff can add and edit, only admins delete.
Table with search, filters and bulk actions. Keep a history of who changed what. Import the old spreadsheet and report rows that do not fit.
### clone | Something like an app you know | Borrow the idea, not the brand
Build a simple app that works like {?a trello board}. Copy how it works, not its name, logo, text or images.
First list the five features that matter most and leave out the rest. Build only the first one, then stop so I can try it.
Style: {calm and minimal|playful|dense, for experts}.`],
  ['Add a part', `
### form | A form | That people finish
Add a form that asks for {?name, email and message}. Labels above the fields, always visible.
Validate when someone leaves a field, with an error under it that says how to fix it. Do not clear anything on error.
The button says {Send message|Create account|Save}, shows a spinner while it works, and cannot be pressed twice.
After it works, show {a success message in place|a toast|a new page}.
### signin | Sign in | Accounts, safely
Add sign in with {email and password|a magic link|Google|passkeys} using {Supabase Auth|Clerk|Auth.js|Firebase Auth}. Do not write your own password code.
Include sign up, sign out, reset, and a session that lasts {7|30} days. Send people back to the page they wanted.
Error messages must not reveal whether an email has an account.
### payments | Payments | Subscriptions or one time
Add {a monthly subscription|a one time payment|both} with Stripe Checkout, at {?9 dollars}.
Turn access on only when the webhook confirms payment, and check its signature. Handle: card declined, cancel, refund, failed renewal.
Add the customer portal so people can cancel by themselves. Test mode only. List what I must set up in Stripe.
### modal | A popup window | That behaves
Add a modal for {?editing a profile}, {480|600|800}px wide, centered, with a dark scrim.
It closes with the X, with Escape and with a click outside. If there are unsaved changes, ask first.
Keep keyboard focus inside while it is open, then return it to the button that opened it. On phones it becomes a bottom sheet.
### search | Search | Over your own content
Add search over {?products}. Results appear as you type, 200ms after the last key, best match first.
Forgive small typos. Highlight the matching letters. Arrow keys and Enter work.
When nothing matches, say so and suggest {popular items|a wider search|a way to ask us}.
### table | A data table | Sort, filter, edit
Add a table of {?orders} with columns {?customer, total, status, date}. Numbers align right.
Click a header to sort. Filter by {status|date|any column}. {25|50|100} rows per page. The header stays while scrolling.
Tick rows for bulk actions. On phones, show each row as a card. Include loading, empty and error states.
### darkmode | Dark mode | Properly, not just inverted
Add dark mode. Follow the device at first, with a switch that is remembered. No white flash on load.
Use color tokens instead of fixed colors: background, surface, text, muted text, border, accent.
Use a dark grey background, not pure black. Check that all text keeps a contrast of at least 4.5 to 1.
### animation | Motion that feels good | Small, quick, on purpose
Add motion to {?the product cards}: on hover, lift 4px; on press, scale to 0.98; on load, fade in with a 40ms stagger, once.
150ms for small things, 250ms for large ones, ease out. Animate only transform and opacity.
Turn it off when the person prefers reduced motion. Nothing moves by itself.
### upload | File upload | Drag, drop and progress
Add upload for {images|PDFs|any file} up to {5|20|100} MB. A dropzone that also works as a button.
Show a preview, real progress, and cancel. Check type and size before sending, and again on the server.
Store files in {S3|Supabase Storage|Cloudflare R2}, private by default.
### notifications | Notifications | Useful, not annoying
Send people {an email|a push notification|a message in the app} when {?someone replies to them}.
Group several within {10 minutes|an hour} into one. A settings page turns each kind on and off. Every email has an unsubscribe link.
Sending happens in a background job, tries again on failure, and never sends the same one twice.
### nav | Navigation | People always know where they are
Rework the navigation. Main links: {?Home, Projects, Team, Settings}. {Top bar|Sidebar} on desktop, {bottom tab bar|hamburger menu} on phones.
Mark the current page. Back must return to the same scroll position. Every page has its own address.
### realtime | Live updates | Changes appear without refreshing
Make {?the order list} update live with {websockets|server-sent events|polling every 10 seconds}.
New items slide in at the top without moving what I am reading. Show when the connection drops, reconnect by itself, and fetch what was missed.
### export | Export | Take the data out
Add export of {the current view|everything} as {CSV|Excel|PDF}. Use the active filters and sort.
For more than {1000|10000} rows, make the file in the background and email a link that works for a day.
### admin | An admin area | For you, not for customers
Add an admin area where I can {?see users, refund orders and hide posts}. Only the admin role gets in, checked on the server for every request.
Ask before anything that cannot be undone. Log who did what and when.
### maps | A map | Places on a map
Add a map with {MapLibre and OpenStreetMap|Google Maps|Mapbox} showing {?our 40 shops}. Group close pins into clusters.
Pressing a pin opens a small card with the name, hours and directions. Ask for location only when someone presses "Near me".
### email | A transactional email | Receipts, resets, welcomes
Write and send a {receipt|welcome|password reset} email with {Resend|Postmark|Amazon SES}. One column, one button, 600px wide, with a plain text version.
Subject under 50 characters. Tell me which SPF, DKIM and DMARC records to add to my domain.
### onboarding | A first run | From sign up to the first win
Design the first run so a new person reaches {?their first saved recipe} within two minutes.
At most {three|four} steps, each can be skipped. Ask only for what the next screen needs. Fill the empty app with one good example.
### tests | Tests | So it does not break later
Add tests with {Vitest|Jest|pytest} for {?the price calculation}. Cover the normal case, zero, very large, missing and wrong input.
Add one end to end test with Playwright: {?sign up, add an item, sign out}. Run them in CI on every pull request.`],
  ['Make it better', `
### polish | Make it look better | Without saying "nicer"
Improve the look of {?the home page} without changing what it does or says.
Use one spacing scale (4, 8, 16, 24, 48, 96) everywhere. Two text sizes for content, two for headings. One accent color, only on things you can press.
Line things up on one grid. Make the most important thing on each screen clearly the largest. Remove borders and shadows that do nothing.
Show me before and after at 390 and 1440px.
### notai | Make it look less AI made | Your own style, not the default
This design looks generic. Do not use purple gradients, glowing borders, identical card grids, pill badges, emoji icons or centered everything.
Take the look from the subject: {?a wood workshop}. Choose two typefaces with character, colors from real materials, and one bold idea for the first screen. Keep the rest quiet.
Describe three different directions in two sentences each, then wait for my choice.
### mobile | Fix it on phones | Small screens first
Make {?every page} work at 360, 390 and 430px wide. No horizontal scroll, text at least 16px, touch targets at least 44px, nothing hidden behind the keyboard.
List each problem you find with the page and the cause, then fix the causes, not one screen at a time.
### fast | Make it faster | Measure, then fix
{The first load|Scrolling|Clicking a button|The search} is slow. Measure first and show me the numbers: LCP, INP, total download, slowest request.
Fix the largest cause, measure again, and stop when LCP is under 2.5 seconds on a mid range phone. No new libraries.
### access | Make it work for everyone | Keyboard, contrast, screen readers
Check {?the checkout} against WCAG 2.2 level AA. Test with only a keyboard, at 200 percent zoom, and with a screen reader.
Fix real problems: missing labels, low contrast, lost focus, buttons that are not buttons. Use proper HTML before ARIA. List what you changed.
### refactor | Clean up messy code | Same behavior, easier to change
Refactor {?the file cart.ts}. Behavior must stay exactly the same. Write tests for how it works today first.
Then: clear names, small functions, no repeated blocks, no dead code. No new libraries and no new features. Small commits, one idea each.
### split | A file that got too big | Into pieces that make sense
{?App.tsx} is too long. Suggest how to split it by what each part is for, as a list of files with one line each. Wait for my yes.
Then move code without changing it, and run the tests after each move.
### copy | Rewrite the words | Clear buttons and messages
Rewrite the text in {?the settings page}. Plain words, sentence case, short. Buttons say what they do: "Delete photo", not "OK".
Errors say what happened and how to fix it. Do not change layout. Show me old and new side by side in a table first.
### seo | Get found on Google | The basics, done right
Check {?my site} for search basics: one H1 per page, a unique title and description, a sitemap, no broken links, fast on phones, structured data for {products|articles|a local business}.
Fix what is wrong and list what only I can do. Do not stuff keywords or invent reviews.
### upgrade | Update old libraries | Without breaking things
Update {all dependencies|?react} to the latest stable versions. Read the changelog for breaking changes first and list the ones that touch this project.
One major version at a time, run tests between, separate commits. Stop and tell me if something needs a decision.
### cheaper | Lower the bill | Hosting or AI costs
Our {hosting|AI|database} bill is {?120 dollars a month}. Find the three largest causes from real usage, with numbers.
Suggest a fix for each: saving, effort, risk. Do not change anything yet.
### tokens | Spend fewer tokens | For apps that call an AI model
Lower the token cost of {?the summary feature} without lowering quality. Measure first: average input and output tokens per call.
Then try, in order: shorter system prompt, only the relevant context, prompt caching, a smaller model for easy cases, a limit on output length.
Run the same 20 examples before and after and show me both.`],
  ['Check it', `
### bug | Fix a bug | Cause first, then the fix
Bug: when I {?press Save twice}, {?the order is created twice}. I expected {?one order}.
Reproduce it first. Then find the root cause and tell me in two sentences before changing anything.
Fix the cause, not the symptom. Add a test that fails without the fix. Change nothing else.
### review | Review my code | Honest, and in order of importance
Review {the last commit|this pull request|?the file api.ts}. Look for real bugs, security holes and data loss first, then unclear code.
For each: file and line, what goes wrong and when, how sure you are. Skip style opinions. Say so if it is fine.
### security | A security check | Before real people use it
Check this app for the common holes: secrets in the code or in git history, missing permission checks, injection, unsafe file upload, open CORS, no rate limits, outdated libraries.
Try each one on my local copy only. Give me a list by severity with the fix. Fix nothing until I say so.
### launch | Ready to launch? | A check before you share the link
Go through this project as if it launches tomorrow. Check: works at 390 and 1440px, no console errors, 404 page, empty and error states, title and share image, analytics, backups, a way to undo a release, privacy page.
Answer with a table: item, pass or fail, proof. Then fix the fails that take under ten minutes.
### explain | Explain this code | In plain words
Explain {this project|?the file auth.ts} to someone who does not code. What it does, the main parts, and how one request travels through it.
Use one everyday comparison, no jargon without a short meaning, under 300 words. Then list the three riskiest parts to change.
### verify | Prove it works | No "should work"
Before you say it is done: run it, use it the way a person would, and show me the output or a screenshot.
Test at least one thing that should fail. If you could not test something, say which and why.`],
  ['Work with your agent', `
### plan | Plan before code | For anything bigger than an hour
I want {?to add teams to my app}. Do not write code yet. Read the parts of the project it touches.
Then give me: what changes, in which files, in what order, what could go wrong, and at most three questions. Keep it under one page. Wait for my yes.
### rules | A rules file for your project | So you stop repeating yourself
Write a {CLAUDE.md|AGENTS.md} for this project, under 60 lines. Look at the code first.
Include: how to run, test and build it, the folder layout in five lines, the conventions the code really follows, and things that must not be touched. Leave out anything obvious from the code.
### lean | Use fewer tokens | Long tasks without the waste
Work in small steps and keep output short. Search before opening files, and read only the parts you need. Do not paste whole files back to me.
Batch checks into one command and print only failures. Do not re-read files you have not changed. Summarize in under {50|100} words at the end.
### handoff | Continue in a new chat | When the conversation got too long
Write a handoff note I can paste into a new chat: the goal, what is done, what is left, decisions and why, files that matter, commands to run, and known problems. Under 300 words. No history of what we tried unless it failed for a reason worth knowing.
### stuck | It keeps failing | Stop the loop
You have tried this {twice|three times} and it still fails. Stop changing code.
List what we know for sure and what we only assume. Name three possible causes and the quickest test for each. Run those tests, then tell me what you found.
### tiny | A small change only | Nothing else touched
Change only this: {?the button on the pricing page should say Start free}. Do not reformat, rename or improve anything else. Show me the diff.`],
]
