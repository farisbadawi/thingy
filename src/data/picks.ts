import { bare, flat, type Word } from './index'

// Buttons in a scene that stand for a word, although their label says it in other words.
// In Learn they open that word. One line per board: `board | start of the label = word id; ...`.
// A button whose label is the word itself needs no entry.
const text = `
overlays | Confirm = alert; Menu = menu; More = menu
cards | Grid = gridview; List = listview; Masonry = masonry
states | Loading = skeleton; Waiting = spinner; Uploading = progress; Empty = empty; Failed = errorstate; Offline = offline; Worked = success
charts | Bars = bar; Line = line; Donut = donut
search | Under = facet; $100 = facet; Over = facet
pickers | Several days = daterange; bike.jpg = filepreview; bill.pdf = filepreview
onboarding | 1Welcome = welcome; 2One = wizard; 3Reminders = priming; 4First = sample; 5First = checklist
landing | Promise = valueprop; Benefits = benefit; Praise = testimonial; Prices = pricing; Compare = compare; Questions = faq; Free gift = leadmagnet; Last push = closing
store | All shoes = listing; Cart = cart
feed | More about = report; Like = reaction
booking | Month = monthview; Week = weekview; Agenda = agenda
maps | The Big Spoon = popup; Noodle Post = popup
grid | Put something = overflow
type | Sans = sans; Mono = mono
depth | Soft shadow = shadow; Glass = glass; Flat = flat; Realistic = skeuo
hierarchy | Line it up = alignment; Use real = scalec; Group what = proximity; Remove the = clutter; Calm the = density2; Pick one = focal
system | Sketch = wireframe; Picture = mockup; Clickable = prototype
layouts | Sidebar = sidebar; Holy grail = holy; Masonry = masonry; Asymmetric = asym; Zigzag = zigzag
styles | Editorial = editorial; Corporate = corporate
backdrops | Linear = linear; Radial = radial; Conic = conic; Mesh = mesh; Soft edge = mask; Tint = blend; Slant = clip; Grain = noise; Dark corners = vignette; Dark sheet = overlay; Photo = mask; Dots = pattern; Color = linear
icons | Lines = outline; Filled = filled; Round ends = cap; Thicker = optical
easing | In and out = easeinout
transitions | Shared element = shared; Expand = collapse
between | Push = push; Shared element = shared; Zoom = zoom; Modal = modalp
timing | Slow computer = dropped
async | In a row = sequential; Together = parallel
errors | Pause at = breakpointx; Run = error; Fix it = trycatch
render | Two different = mismatch
state | In the card = local; At the top = truth; Shared inside = contextp; In a store = store
values | Order number = leadingzero; Bowls = integer; Extras = rounding; Points = overflow; Name = encodingx; Note = trim; Ordered at = utc
regex | Order lines = anchor; Soups = alternation; All quotes = greedy; Each quote = lazy
git | Switch branch = branch
devtools | Elements = elementsp; Sources = sources; Network = networkp; Application = applicationp
github | Code = repox; Issues = issuex; Discussions = discussionx; Actions = actionsx
config | Your computer = devenv; The live site = prodenv
scale | Read copy = replica
architecture | One big app = monolith; Small services = microservices; Functions = serverlessa; Events = eventdriven
jobs | Fails = retryj; Hangs = timeoutj; Send photo 1 = idem
contracts | Read = queryg; Change = mutation; v1 = versionx; v2 = versionx
email | Receipt = transactional; Newsletter = unsub; Design = templatee; Text = plaintextv
stores | Tables = relational; Documents = document; Key and value = keyvalue; Files = objectstore; Meaning = vector; Words = searchindex; Time = timeseries; Links = graphdb; Reports = warehouse
changes | Undo = down; Edit live = drift
attacks | Leaked key = leak
secrets | One key = seckey; Two keys = publick; Sign = signature; Who can = intransit
privacy | Wren Bikes = cookiebar; My account = exportd
monitoring | Break something = incident
robot | Bad luck = flaky
containers | Run three = replica; Recipe = dockerfile; Start list = compose
versions | Fix a mistake = patchv; Add something = minor
incident | Call for help = escalation
phone | Open the sheet = sheet; Start typing = keyboard; Send a = notification; Go to the home = widget
desktop | Notes.dmg = installer; manifest.json = manifestb
outside | Lock the phone = lockscreen; Unlock = homewidget; Send a message = notifgroup; Move the van = liveactivity; May I send = notifpermission
native | Fix = ota
sensors | Tilt it = accelerometer; Scan = qrcode; Pay = nfc; Walk = gpsx
camera | First person = firstperson; Third person = thirdperson; Top down = topdown; Isometric = isometric; Side = sidescroll; Play a = cutscene; Two players = splitscreen
gameloop | New = seed; Slow computer = dropped
rewards | Odds = loottable; Skills = skilltree; Ranks = leaderboard; Season = seasonpass
research | 1. = interview; 2. = affinitymap; 3. = insight; 4. = usabilitytest
images | Mask the = mask
tokens | Big = modelsize; Medium = modelsize; Small = distillation; Think before = reasoningtokens
seo | Picture = ogimage
access | Without color = colorblind
network | Share my = tunnel
computer | Open 40 = swap
`
export const PICKS: Record<string, [string, string][]> = Object.fromEntries(
  text.trim().split('\n').map((l) => {
    const [b, rest] = l.split(' | ')
    return [b, rest.split('; ').map((p) => p.split(' = ') as [string, string])]
  }),
)
/** The word a button stands for, if there is one. */
export function meantBy(control: Element, board: string, list: Word[]): string | null {
  const label = flat(control.getAttribute('aria-label') || control.textContent || '')
  if (!label.trim()) return null
  const same = list.find((w) => flat(bare(w.name)) === label || flat(w.name.match(/\((.*)\)/)?.[1] ?? '') === label)
  return same?.id ?? PICKS[board]?.find(([start]) => label.startsWith(flat(start).trimEnd()))?.[1] ?? null
}
