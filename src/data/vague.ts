/**
 * Vague things people type, and precise things that fit in the same spot of the sentence.
 * "? pattern | why it is vague" starts a group. "> replacement | board/word" is one choice.
 */
export default `
? make (?:it|this|that|everything|the \\w+) pop(?: more| out)? | "Pop" can mean color, size or space.
> give the main button more contrast than anything around it | color/contrast
> make the heading larger and heavier so it is read first | hierarchy/hier
> add more white space around the most important part | spacing/whitespace
? (?:look )?(?:a (?:bit|little) )?(?:nicer|better|prettier|beautiful|good|amazing|stunning|great|pretty)(?= *(?:[.,!?]|$|and\\b|on\\b|for\\b|with\\b|than\\b)) | Everyone has a different "nicer". Say what should change.
> calmer: one accent color, everything else neutral | color/accent
> easier to scan, with a clear visual hierarchy | hierarchy/hier
> tidier: one grid and the same spacing scale everywhere | spacing/scale8
> more alive: small transitions on hover and press | micro/micro
? (?:a (?:bit|little) |more |super |very |really )?(?:clean|cleaner|minimal|minimalist|simple looking) | "Clean" can mean fewer lines, fewer colors or more space.
> less cluttered: remove borders and group things with white space | hierarchy/clutter
> restrained: one typeface, one accent color, neutral everything else | color/neutral
> aligned: every edge on the same grid | hierarchy/alignment
? (?:a (?:bit|little) |more |super |very |really )?(?:modern|sleek|fancy|premium|fresh|professional|expensive looking|high end) | These are feelings. Name the choices that create them.
> restrained: large type, lots of white space, one accent color | spacing/whitespace
> polished: soft shadows, one corner radius and 200ms transitions | depth/shadow
> confident: one large headline and one primary button per screen | hierarchy/focal
? (?:a (?:bit|little) |more |super |very |really )?(?:smooth|smoother|fluid|buttery) | Smooth can mean the motion curve or the speed of drawing.
> eased: every change takes 200ms with ease out | easing/easeout
> springy: it goes a little too far, then settles | easing/spring
> free of jank: 60 frames a second while scrolling | easing/jank
? (?:too |so |really |very |super |a bit )?(?:slow|laggy|sluggish)|takes (?:forever|too long|ages) | Slow to load, slow to react and slow to move are three different problems.
> slow to show its main content (LCP) | speed/lcp
> slow to react after a tap (INP) | speed/inp
> dropping frames while it moves | easing/jank
> slow because the same data is fetched again and again | backend/cachex
? (?:faster|quicker|as fast as possible|super fast|really fast|load fast|fast) | Fast at what? Give a number.
> show its main content in under 2.5 seconds on a phone | speed/lcp
> react to every tap in under 200 milliseconds | speed/inp
> load lighter: lazy load images and split the bundle | speed/split
? (?:is |are |it's |its )?(?:broken|messed up|not working|bugged)|(?:doesn't|doesnt|does not|isn't|isnt|won't|wont) work(?:ing)?|stopped working | Say what you did, what you expected and what happened instead.
> throws this error: [paste the error message] | errors/error
> does nothing when clicked, and the console shows no error | browser/devtools
> shows the wrong result: I expected [this] and got [that] | errors/repro
> worked before the last change, so this is a regression | testing/regression
? (?:looks? |is |are |feels? )?(?:a (?:bit|little) |so |really |kind of |kinda )?(?:weird|off|strange|ugly|wrong|janky|bad)(?= *(?:[.,!?]|$|and\\b|on\\b|when\\b|in\\b)) | Name what is off, and it can be fixed in one try.
> has uneven padding inside | spacing/padding
> is not aligned with the things next to it | hierarchy/alignment
> is inconsistent with the rest of the page | hierarchy/consistency
> overflows its container on small screens | grid/overflow
? (?:make|have) (?:it|this|the \\w+) (?:a (?:bit|little) |much )?(?:bigger|larger)|(?:bigger|larger) | Bigger text, bigger box or bigger target?
> one step larger on the type scale | type/size
> wider, with more padding inside | spacing/padding
> at least 44 pixels tall, so a thumb can hit it | gestures/touchtarget
? (?:a (?:bit|little) |more |super |very |really )?(?:easy to use|easier to use|user[- ]friendly|intuitive|easy to understand) | Say what someone should be able to do, and how quickly.
> usable without instructions: one primary action on each screen | buttons/primary
> forgiving: clear labels, helpful errors and an undo | forms/helper
> usable with only a keyboard | access/keyboardnav
? (?:the |a |this |that )?(?:pop ?up|popup|pop-up)(?: thing| window| box)? | Four different things pop up.
> the modal that blocks the page until it is closed | overlays/modal
> the toast that disappears by itself | overlays/toast
> the popover attached to the button | overlays/popover
> the tooltip that shows on hover | overlays/tooltip
? (?:the |a |this |that )(?:little |small |big |weird )?(?:thing|thingy|thingie|doohickey|whatever)(?: (?:at|on|in) the (?:top|bottom|left|right|side|corner|middle))? | You mean something exact. Look up its name.
> [look up its name] | ?
? (?:the |a |this |that )?(?:loading|spinny|spinning) (?:thing|circle|icon|animation|part|screen) | Different waits need different signs.
> a skeleton in the shape of the content | states/skeleton
> a small spinner inside the button | states/spinner
> a progress bar that shows how much is left | states/progress
? (?:mobile[- ]friendly|work(?:s|ing)? on (?:my |a |the )?(?:phone|mobile|phones)|looks? (?:good|right|ok|okay) on (?:my |a |the )?(?:phone|mobile|phones)|for mobile) | Give a width to test at.
> responsive down to 390 pixels wide, with no sideways scrolling | grid/responsive
> mobile first: design it for the phone, then add room | grid/mobilefirst
> a single column on phones, with touch targets of at least 44 pixels | gestures/touchtarget
? (?:add |with |some |more |cool |nice |put )*(?:animations?|animated|motion|effects?)(?: to it| to everything)? | Say what moves, how long and with what curve.
> fade in over 200ms with ease out | transitions/fade
> stagger the list items by 40ms | transitions/stagger
> respond to hover and press with a small transform | micro/press
> reveal each section once as it scrolls into view | scroll/reveal
? (?:make (?:it|this|sure it's|sure it is|everything) )?(?:secure|safe|more secure|unhackable|hack ?proof) | Security is a list of checks, not a switch.
> check permissions on the server for every request | permissions/authz
> protect every form against XSS and SQL injection | attacks/xss
> keep every key out of the code and in environment variables | terminal/env
? (?:add |a |make |build |with )*(?:log ?in|sign ?in|login system|user accounts?|accounts)(?: page| screen| system)? | Pick how people prove who they are.
> add sign in with email and password, plus a reset link | login/authn
> add sign in with a magic link sent by email | login/magiclink
> add sign in with Google (OAuth) | login/oauth
> add passkeys, so there is no password to steal | login/passkey
? (?:save|store|remember|keep) (?:it|this|that|the data|the info|everything|my data|their data) | Saved where, and for whom?
> save it in the database, linked to the user | stores/relational
> save it in local storage, for this browser only | browser/localstorage
> save files in object storage and their addresses in the database | stores/objectstore
? (?:real[- ]?time|updates? (?:itself|by itself|automatically|live|instantly)|live updates?|without refreshing|instantly) | There are several ways to stay up to date, with very different costs.
> update over a WebSocket, both ways | live/websocket
> update with server-sent events, one way | live/sse
> check for news every 30 seconds (polling) | live/polling
> update the screen right away and undo it if saving fails (optimistic) | states/optimistic
? (?:a |the |some |nice |cool )*(?:charts?|graphs?|diagram)(?= *(?:[.,!?]|$|of\\b|for\\b|with\\b|that\\b|to\\b|on\\b|and\\b)) | The question decides the chart.
> a line chart, to show change over time | charts/line
> a bar chart, to compare amounts | charts/bar
> one big number with a sparkline | charts/sparkline
? (?:better|nicer|nice|good|cool|new|different|more|some) colou?rs? | Colors have jobs. Say which job.
> a neutral palette with one accent color for actions | color/accent
> semantic colors: green for done, red for errors | color/semantic
> text contrast of at least 4.5 to 1 | color/contrast
? (?:better|nicer|nice|cool|new|different) (?:fonts?|text|typography) | A typeface, a size and a spacing are separate choices.
> one display typeface for headings and one plain one for reading | type/typeface
> a clear type scale: 16, 20, 28, 40 pixels | type/size
> a line height of 1.5 and lines of about 65 characters | type/measure
? (?:too |so |a bit |really )?(?:cramped|squished|crowded|tight|cluttered|busy|messy|full)(?= *(?:[.,!?]|$|and\\b|on\\b|in\\b)) | Say where the room is missing.
> short on padding inside the cards | spacing/padding
> short on gaps between the groups | spacing/gap
> showing too much at once: keep one focal point | hierarchy/focal
? (?:test it|check it|make sure (?:it|this|everything) works|make sure it's good|double check)(?: properly| well)? | Say how you would check it yourself.
> run the tests, then list what you did not test | testing/unit
> open it at 390 and 1440 pixels and fix every console error | browser/devtools
> write an end-to-end test that signs up and pays | testing/e2e
? (?:clean up|tidy(?: up)?|fix up|improve|organize|organise) (?:the |my |this |all the )?(?:code|codebase|files?|project) | Say what may change and what must not.
> refactor the longest function without changing what it does | quality/refactor
> remove dead code and list what you removed | quality/deadcode
> remove duplicated logic and keep the tests passing | quality/dry
? (?:no bugs|without (?:any )?bugs|bug[- ]?free|handle (?:all )?(?:the )?(?:errors?|everything|edge cases))|don't break anything|dont break anything | Name the cases you worry about.
> handle these cases: empty, one item, a very long name, no internet | errors/edgecase
> show an empty state, a loading state and an error state | states/empty
> change only this file and run all the tests after | testing/regression
? (?:scalable|scales?|handle (?:a lot of|lots of|many|millions of) (?:users|people|traffic)) | Give a number of people and the slowest part.
> ready for 100 requests a second, proven with a load test | scale/loadtest
> stateless, so we can add servers later | scale/stateless
> fast for repeat visits, with a cache in front of the database | scale/cacheh
? (?:use|add|with|put) (?:some )?ai(?: to it| in it| into it)? | Say what the model gets, what it returns and what happens when it is wrong.
> send the text to a language model and stream the answer | chat/streaming
> answer only from our files, with sources (RAG) | rag/ragx
> let an agent suggest the change, and ask me before it acts | agents/approval
? (?:just )?(?:like|similar to|same as|copy) (?:apple|stripe|linear|notion|airbnb|google|spotify|netflix)(?:'s)?(?: site| website| design| style)? | Say which part you like about them.
> with lots of white space, one typeface and large pictures | spacing/whitespace
> with dense rows, keyboard shortcuts and quiet colors | hierarchy/density2
> with soft layers, one accent color and precise alignment | depth/layer
? (?:a |the |an )?(?:admin )?dashboard(?= *(?:[.,!?]|$|for\\b|with\\b|that\\b|to\\b|and\\b)) | A dashboard answers questions. Which ones?
> a dashboard with three key numbers, one line chart and a table | charts/stat
> a dashboard with a sortable table and filters | table/filter
? (?:send|add|show|get) (?:me |them |people |users )?(?:a )?notifications? | Where should it appear?
> show a toast for 4 seconds | overlays/toast
> send a push notification to their phone | phone/notification
> show a badge with the number of unread messages | cards/badge
? (?:make|build|create|design|code) (?:me )?(?:a |an )?(?:cool |nice |simple |basic |good )?(?:website|site|web ?page|landing page) | Say who it is for and what they should do there.
> build a one page site for [who], with a hero, three sections and one call to action | page/cta
> build a site for [who] with these pages: [list them] | page/section
? (?:make|build|create|design|code) (?:me )?(?:a |an )?(?:cool |nice |simple |basic |good )?(?:phone |mobile |ios |android )?app(?= *(?:[.,!?]|$|for\\b|that\\b|where\\b|to\\b)) | An app can be three different things.
> build a web app that works in any browser | component/componentx
> build a cross-platform phone app for iPhone and Android | release/crossplatform
> build a website people can install, a PWA | release/pwa
? (?:the |a )?(?:street|city|world|level|room|map|environment)s? (?:look |to look )?(?:more )?(?:realistic|alive|real|detailed|better|nicer|cool) | Name the layers of a believable place.
> the street with curbs, crosswalks and set dressing | world/setdressing
> the street with ambient occlusion and light fog | world/ambient
> the street with PBR materials and a low, warm key light | world/pbr
? (?:the )?(?:jump|movement|controls?|character|game) (?:to )?(?:feel|feels|is|are) (?:more |too |a bit )?(?:bad|good|better|nicer|floaty|weird|off|boring|stiff|smooth|fun) | Game feel has names too.
> the jump with stronger gravity on the way down | physics/gravity
> the jump with 100ms of coyote time and a jump buffer | physics/coyote
> the landing with squash and stretch, dust and a small shake | physics/juice
`
