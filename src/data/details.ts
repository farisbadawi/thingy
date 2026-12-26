/** What else to decide when you ask for a thing. One line: board/word | first; second; third */
export default `
page/announce | the exact words; if it can be closed; how long it stays closed
page/header | what is in it; if it stays while scrolling; what it becomes on a phone
page/hero | the headline; the one button; picture on the right, behind or none
page/headline | the exact words; how many lines it may take on a phone
page/cta | the words on it; where it leads; where it repeats
page/proof | logos, reviews or numbers; real ones only; how many
page/footer | which links; contact details; legal links
page/section | what it is about; space above and below; same or different background
buttons/primary | the words on it; what happens while it works; what happens after
buttons/iconbtn | which icon; the name read out by screen readers; the size of the press area
buttons/danger | if it asks first; if it can be undone
buttons/disabled | why it is off, in words; what turns it on
buttons/loading | what the button says while it works; if it can be pressed twice
buttons/focus | color and thickness of the ring; that it shows for keyboard use
buttons/split | the default action; what is in the menu
buttons/fab | the one action; what it covers on a phone
buttons/group | which one is selected at the start; one choice or several
slider/value | the unit; how many decimals; above the thumb or beside the track
slider/step | how much one step is; what the arrow keys do
slider/range | the smallest gap between the two thumbs; the lowest and highest value
forms/input | what kind of value; the longest allowed; what counts as wrong
forms/label | above or beside; which fields are optional
forms/error | when it shows: while typing or on leaving the field; the exact words; how to fix it
forms/select | the choices; the one picked at the start; if you can search it
forms/checkbox | on or off at the start; if one is required
forms/radio | the choices; which one is picked at the start
forms/toggle | on or off at the start; that it saves at once
forms/submit | what it says; what happens on success; what happens on failure
forms/textarea | how tall it starts; if it grows; a character limit
forms/stepper | lowest and highest number; what one press adds
overlays/modal | how wide it is; what closes it; what happens to unsaved text
overlays/scrim | how dark; if clicking it closes the window
overlays/drawer | which side; how wide; what it becomes on a phone
overlays/popover | which side it opens on; what closes it
overlays/tooltip | the delay before it shows; what happens on phones, which have no hover
overlays/toast | which corner; how many seconds; if it has an Undo button
overlays/menu | the items in order; which one is dangerous; keyboard use
overlays/alert | the question; the words on both buttons; which one is safe
overlays/banner | who sees it; if it can be closed; when it comes back
nav/sidebar | the items in order; if it folds; what it becomes on a phone
nav/tabs | the names; which is open first; if the address changes
nav/pagination | how many per page; if the page number is in the address
nav/infinite | how many load at a time; how to reach the footer; what shows at the end
nav/hamburger | what is inside; which side it opens from
nav/search | what it searches; what it shows before you type; what it says when nothing matches
nav/palette | the shortcut; which actions it lists
nav/wizard | the steps in order; if you can go back; if progress is saved
cards/card | what is on it, in order; if the whole card can be clicked; how many in a row
cards/avatar | size; what shows when there is no photo
cards/badge | what it counts; the highest number it shows; when it clears
cards/chip | what it filters; if several can be on; how to remove one
cards/gridview | how many in a row on phone, tablet and desktop; the gap
cards/carousel | how many show at once; arrows, dots or both; never moving by itself
cards/truncate | after how many lines; how to see the rest
cards/rating | half stars or whole; what shows with no ratings yet
states/skeleton | which shapes; after how long it shows
states/spinner | where it sits; after how long it shows; what it covers
states/progress | a real percent or just moving; the words under it
states/empty | what it says; the one button; a picture or none
states/errorstate | what went wrong in plain words; the button that fixes it
states/retry | how many times by itself; how long between tries
states/success | what it says; what to do next
states/offline | what still works; what happens to unsaved work
table/sort | which column first; up or down; if it remembers
table/filter | which columns; if several work together; how to clear them
table/bulk | which actions; if they ask first
table/stickyhead | which columns also stay when scrolling sideways
table/export | file type; all rows or only the filtered ones
table/density | compact or roomy at the start; if people can change it
charts/legend | above, below or on the lines; if clicking hides a line
charts/charttip | which numbers; how many decimals; the date format
charts/bar | upright or sideways; the order; that the axis starts at zero
charts/line | how many lines; what happens where data is missing
charts/donut | at most five slices; the number in the middle
spacing/margin | which sides; how many pixels; if it differs on a phone
spacing/padding | same on all sides or not; how many pixels
spacing/gap | how many pixels; same between rows and columns or not
spacing/maxwidth | how many pixels; centered or to the left
flex/justify | start, center, end or spread out
flex/align | top, middle, bottom or stretched
flex/wrap | if items may drop to the next line
grid/columns | how many on phone, tablet and desktop; the gap
grid/breakpoint | at which widths; what changes at each one
type/typeface | one or two; for headings, text or both; a free license
type/size | for headings and for text; the size on a phone
type/lineheight | a number such as 1.5; tighter for headings
type/measure | the longest line, around 65 characters
color/palette | the main color; the greys; colors for good, bad and warning
color/accent | the exact hex value; the few places it may appear
color/gradient | the two colors; the direction; where it is allowed
depth/shadow | how soft; how far down; the same light for everything
depth/radius | how many pixels; smaller for things inside
depth/glass | how much blur; what shows through; contrast of the text on top
system/theme | light, dark or both; follow the device or a switch
system/token | the names; which values; where they are kept
system/component | what can change about it; its states; where it is used
easing/easeout | how many milliseconds; which property moves
easing/duration | milliseconds: 150 for small, 300 for large
easing/spring | how much bounce; how quickly it settles
easing/delay | how many milliseconds; what happens if you act meanwhile
transitions/fade | how long; in, out or both
transitions/slide | from which side; how far; how long
transitions/stagger | milliseconds between items; at most how many wait
transitions/shared | which thing carries over; where it lands; how long
transitions/collapse | how long; if only one can be open
transitions/reduced | what stays, usually a short fade; what goes
micro/lift | how many pixels; if the shadow changes
micro/shake | how far; how many times; what else shows the error
micro/countup | from and to; how long; that it runs once
micro/confetti | how much; how long; only on the first time
scroll/reveal | how far it moves; once or every time; what shows without it
scroll/parallax | how much slower; off on phones
scroll/sticky | what it sticks to; when it lets go
scroll/marquee | how fast; that it stops on hover; which way
component/componentx | what you pass in; its states; where it lives
component/props | the names; which are required; the defaults
component/usestate | the starting value; what changes it
async/debounce | how many milliseconds; on typing, resizing or both
async/throttle | at most how often; if the last call still runs
async/timeout | how many seconds; what happens then
errors/trycatch | which errors; what the person sees; what gets logged
errors/repro | the steps in order; what you expected; what happened instead
errors/edgecase | empty, very long, very many, two at once, no internet
quality/refactor | which files; that behavior stays the same; tests before and after
quality/naming | the rule; one language; no short forms
browser/cookie | how long it lasts; what is in it; if consent is needed
browser/localstorage | what is kept; what happens when it is full or blocked
git/commit | one change per commit; how the message is written
git/branch | its name; what it starts from; when it is deleted
pr/prq | how small; what the description says; who approves
files/envfile | which keys; an example file without the values
request/hosting | which country; monthly price limit; your own domain
url/slug | words only; lowercase; what happens when a title changes
url/redirect | from and to; forever or for now; keep the rest of the address
api/endpoint | the address; the method; what goes in; what comes out; who may call it
api/status | which code for each case
api/ratelimit | how many calls; per minute or per day; per user or per address
api/apikey | where it is kept; what it may do; how to replace it
api/json | the field names; which can be missing
live/webhook | the address it calls; how it is signed; what happens if it fails
live/websocket | what is sent; how it reconnects; what shows while it is down
live/polling | how often; when it stops
backend/validate | the rules per field; the message for each
backend/jobqueue | what goes in; how many at once; how often it tries again
backend/cron | how often; which time zone; what happens if a run fails
backend/cachex | what is kept; for how long; what clears it
backend/crud | which things; who may do each one
scale/cdn | which files; for how long; how to clear it
architecture/serverlessa | which functions; the time limit; the monthly price limit
tables/tablex | the columns; the type of each; which must be filled in
tables/relation | one to one, one to many or many to many; what happens on delete
tables/indexx | which columns; which search it speeds up
tables/uniquex | which column; what people see when it is taken
tables/migration | what changes; how to undo it; what happens to old rows
query/where | the exact condition; what happens with empty values
query/limit | how many rows; the order; how to get the next ones
stores/objectstore | which files; the size limit; who may open them
stores/backup | how often; how long it is kept; that restoring was tried
login/password | the shortest length; how it is reset; how many tries
login/oauth | which services; what you ask them for
login/magiclink | how long the link works; that it works once
login/session | how long it lasts; what signs people out
login/twofactor | app, text message or key; required or optional; backup codes
permissions/role | the roles; what each may see, change and delete
permissions/rls | which tables; the rule in one sentence; a test with two users
permissions/invite | who may invite; how long it works; which role they get
attacks/sanitize | which fields; what is still allowed
attacks/cors | exactly which sites may call it
deploy/deployx | where; from which branch; your own domain; how to undo it
deploy/environment | which ones; which data each uses; who may enter
deploy/flag | the name; who sees it first; when it is removed
testing/unit | which functions; the normal case; the strange cases
testing/e2e | the steps; which browsers and widths; which test account
testing/mock | what is faked; what it answers
monitoring/alertx | what sets it off; who gets it; how
monitoring/log | what to write; never passwords or personal data; how long it is kept
speed/lazy | what waits; when it starts loading; what shows meanwhile
speed/imageopt | the format; the largest width; the target size
speed/lcp | the target, 2.5 seconds or less; on a normal phone
phone/tabbar | three to five tabs; the names; which is open first
phone/sheet | how high it opens; if it can be dragged; what closes it
phone/notification | what it says; when; what opens when pressed
phone/keyboard | letters, numbers or email; what the return key does
gestures/swipe | which way; what it does; a button that does the same
gestures/pull | what refreshes; what shows meanwhile
gestures/longpress | how long; what opens; another way to get there
release/permissionp | when to ask; the reason in one sentence; what happens on no
release/iap | what is sold; the price; how to restore it
desktop/shortcut | the keys; on Mac and on Windows; what it does
desktop/extensionb | which sites it may read; what it adds; what it stores
game/hud | what it shows; which corner; when it hides
game/enemy | how it moves; how it notices you; how it is beaten
game/cooldown | how many seconds; how you see it
game/level | how long; what it teaches; how it ends
physics/gravity | how strong; the same going up and down or not
physics/coyote | how many milliseconds, around 100
physics/shakes | how strong; how long; a setting to turn it off
mesh/meshx | how many triangles; the style; the file type, such as GLB
mesh/material | color; how rough; metal or not
world/lod | how far away; how many triangles at each step
world/golden | how high the sun is; which way it shines
chat/composer | if it grows; what Enter does; attachments or not
chat/streaming | how it looks while writing; that Stop works; no jumping while you read
prompt/format | list, table or JSON; how long; an example
prompt/constraint | what it must not touch; what it must not add
prompt/acceptance | how you will check it; the exact numbers
agents/tool | what it may do; what it must ask about first
agents/guardrail | what is never allowed; what happens then
agents/approval | which steps wait for your yes
agents/skill | when it is used; the steps; an example
rag/chunk | how long; how much they overlap
training/dataset | how many examples; where they come from; if you may use them
plan/mvp | the one thing it must do; what is left out; the date
plan/ticket | what and why; how you know it is done
plan/scope | what is in; what is out
growth/funnel | the steps; where you measure each one
growth/abtest | the one change; what you measure; how many people; when it ends
growth/event | its name; when it fires; what is sent along
payments/checkout | which countries; which currencies; tax; guest or account
payments/subscription | monthly, yearly or both; what happens when a card fails; how to cancel
payments/trial | how many days; card first or not; a reminder before it ends
payments/refund | who may do it; full or part; what happens to access
seo/titletag | under about 60 characters; the main word first; different on every page
seo/metadesc | under about 155 characters; what the page gives you
seo/ogimage | 1200 by 630 pixels; large words; one per page
access/alttext | what matters in the picture; empty if it is only decoration
access/keyboardnav | the order; what Enter, Escape and the arrows do
access/contrasta | at least 4.5 to 1 for text; in dark mode too
circuit/led | which pin; which resistor; when it is on
network/portforward | which port; to which device; that it opens your home to the internet
formats/svg | the size it is drawn at; colors that follow the text
formats/webp | quality around 80; the largest width
`
