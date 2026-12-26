/** Words people swap by accident. One line: board/word | board/word | the difference. */
export default `
overlays/modal | overlays/popover | A modal blocks the whole page. A popover floats next to what you clicked.
overlays/modal | overlays/drawer | A modal sits in the middle. A drawer slides in from an edge.
overlays/tooltip | overlays/popover | A tooltip only explains, on hover. A popover holds things you can click.
overlays/toast | overlays/alert | A toast leaves by itself. An alert waits for your answer.
overlays/toast | overlays/banner | A toast is brief and floats. A banner stays across the page until it is closed.
overlays/scrim | overlays/modal | The scrim is the dark layer. The modal is the box on top of it.
forms/toggle | forms/checkbox | A toggle works at once. A checkbox waits for you to press Save.
forms/checkbox | forms/radio | Checkboxes: pick any. Radio buttons: pick one.
forms/placeholder | forms/label | A placeholder disappears when you type. A label always stays.
forms/helper | forms/error | Helper text guides before. Error text explains after.
states/skeleton | states/spinner | A skeleton shows the shape of what is coming. A spinner only says wait.
states/spinner | states/progress | A spinner has no end in sight. A progress bar shows how much is left.
states/empty | states/errorstate | Empty means nothing is there yet. An error means something went wrong.
nav/tabs | forms/radio | Tabs switch what you see. Radio buttons set an answer.
nav/pagination | nav/infinite | Pagination has page numbers. Infinite scroll just keeps loading.
nav/breadcrumb | nav/tabs | Breadcrumbs show how deep you are. Tabs show sides of the same thing.
cards/badge | cards/chip | A badge is a small count or mark. A chip is something you can press or remove.
buttons/primary | buttons/secondary | One primary per screen: the thing you want people to press. The rest are secondary.
buttons/hover | buttons/focus | Hover is the mouse. Focus is the keyboard.
page/hero | page/header | The header is the bar at the very top. The hero is the big opening below it.
page/header | page/headline | The header is a strip. The headline is the big sentence.
spacing/margin | spacing/padding | Margin is outside the border. Padding is inside.
spacing/gap | spacing/margin | Gap is set once on the parent. Margin is set on each child.
type/lineheight | type/tracking | Line height is between lines. Tracking is between letters.
type/tracking | type/kerning | Tracking changes all letters evenly. Kerning fixes one pair.
type/typeface | type/weight | The typeface is the design. The weight is how bold it is.
type/serif | type/sans | Serifs are the little feet on letters. Sans means without them.
color/hue | color/saturation | Hue is which color. Saturation is how strong it is.
color/tint | color/shade | A tint has white added. A shade has black added.
color/opacity | color/lightness | Opacity lets things show through. Lightness only changes the color.
depth/shadow | depth/glow | A shadow is dark and falls away. A glow is light and spreads out.
grid/columns | grid/gutter | Columns hold the content. Gutters are the gaps between them.
flex/justify | flex/align | Justify works along the row. Align works across it.
flex/flexbox | grid/columns | Flexbox lays things in one direction. Grid does rows and columns together.
grid/responsive | grid/fluid | Fluid stretches smoothly. Responsive also changes the layout at certain widths.
system/wireframe | system/mockup | A wireframe is a rough plan. A mockup looks like the real thing.
system/mockup | system/prototype | A mockup is a picture. A prototype can be clicked.
system/component | system/variant | The component is the button. The variants are its versions: small, large, red.
easing/easeout | easing/easein | Ease out arrives gently. Ease in starts gently.
easing/duration | easing/delay | Duration is how long it moves. Delay is how long it waits first.
transitions/fade | transitions/crossfade | A fade is one thing appearing. A crossfade swaps two.
scroll/sticky | scroll/fixed | Sticky scrolls, then stops at the edge. Fixed never moves.
scroll/parallax | scroll/reveal | Parallax moves layers at different speeds. A reveal shows something once.
program/parameter | program/variable | A parameter is filled in by whoever calls the function. A variable is set inside.
program/variable | program/constant | A variable can change. A constant cannot.
program/returnv | program/print | Return hands a value back to the code. Print only shows it to you.
structures/stack | structures/queue | A stack serves the newest first. A queue serves the oldest first.
structures/array | structures/object | An array is a numbered list. An object has named values.
objects/class | objects/instance | The class is the plan. An instance is one thing made from it.
async/sequential | async/parallel | Sequential: one after another. Parallel: at the same time.
async/debounce | async/throttle | Debounce waits until you stop. Throttle allows one every so often.
component/props | component/state | Props come from outside. State lives inside.
browser/cookie | browser/localstorage | A cookie travels to the server each time. Local storage stays in the browser.
browser/html | browser/css | HTML is what is there. CSS is how it looks.
errors/error | errors/crash | An error can be handled. A crash ends the program.
git/commit | git/push | A commit saves on your computer. A push sends it to the shared copy.
git/pull | git/push | Pull brings changes in. Push sends yours out.
git/merge | git/rebase | A merge keeps both histories. A rebase rewrites yours on top.
git/branch | pr/fork | A branch is inside the same project. A fork is your own copy of it.
git/repo | git/clone | The repository is the project. A clone is your copy of it.
git/commit | pr/prq | A commit is one saved step. A pull request asks others to accept a set of them.
request/client | request/serverx | The client asks. The server answers.
request/dns | request/ip | An IP address is the number. DNS finds the number for a name.
request/domainx | request/hosting | The domain is the address. Hosting is the place it points to.
url/pathu | url/queryu | The path is which page. The query is extra settings after the question mark.
api/rest | api/graphql | REST has many addresses with fixed answers. GraphQL has one and you list what you want.
live/polling | live/webhook | Polling keeps asking. A webhook calls you.
live/websocket | live/sse | A WebSocket goes both ways. Server-sent events only go to the browser.
scale/horizontal | scale/vertical | Horizontal means more servers. Vertical means a bigger one.
scale/cacheh | scale/replica | A cache keeps recent answers. A replica is a full copy of the data.
architecture/monolith | architecture/microservices | One big app, or many small ones that talk.
architecture/frontend | architecture/backendx | The front end is what people see. The back end is what they do not.
tables/primary | tables/foreign | A primary key names this row. A foreign key points to a row in another table.
stores/relational | stores/document | Relational: every row has the same columns. Document: each record can differ.
login/authn | permissions/authz | Authentication: who are you? Authorization: what may you do?
login/session | login/jwt | A session is looked up on the server. A JWT carries its own proof.
attacks/xss | attacks/sqli | XSS runs code in other people's browsers. SQL injection runs commands in the database.
attacks/encryption | login/password | Encryption can be undone with a key. Hashing cannot be undone.
deploy/ci | deploy/cd | CI builds and tests every change. CD also puts it live.
deploy/staging | deploy/production | Staging is the rehearsal. Production is the show.
deploy/rollback | deploy/hotfix | A rollback goes back. A hotfix goes forward with a small repair.
cloud/vm | cloud/containerx | A virtual machine pretends to be a whole computer. A container only packs the app.
cloud/containerx | cloud/image | The image is the frozen recipe. The container is one running copy.
testing/unit | testing/integration | A unit test checks one piece. An integration test checks pieces together.
testing/integration | testing/e2e | Integration tests join parts of the code. End-to-end tests use the app like a person.
monitoring/metric | monitoring/log | A metric is a number over time. A log is a line about one event.
speed/minify | speed/compress | Minify removes spaces and long names. Compression packs the file for the trip.
speed/lcp | speed/inp | LCP is how soon you see it. INP is how soon it reacts.
phone/sheet | overlays/drawer | A bottom sheet comes from below and can be dragged. A drawer comes from the side.
phone/notification | overlays/toast | A push notification reaches you when the app is closed. A toast shows inside the app.
release/native | release/crossplatform | Native means one app per system. Cross-platform means one code for both.
game/sprite | game/hitbox | The sprite is what you see. The hitbox is what counts.
physics/velocity | physics/acceleration | Velocity is how fast. Acceleration is how quickly that changes.
physics/coyote | physics/jumpbuffer | Coyote time forgives a late jump. A jump buffer forgives an early one.
mesh/texture | mesh/material | The texture is the picture. The material is how the surface treats light.
world/ambient | world/bloom | Ambient occlusion darkens corners. Bloom lets bright things glow.
llm/token | llm/context | A token is one small piece. The context window is how many fit.
llm/hallucination | llm/cutoff | A hallucination is made up. A cutoff means it never learned the news.
prompt/systemprompt | prompt/promptx | The system prompt stands for every message. The prompt is this one request.
agents/agent | llm/model | A model answers. An agent also acts, looks and tries again.
rag/ragx | training/finetune | RAG looks things up while answering. Fine-tuning changes the model beforehand.
agents/skill | agents/memory | A skill is how to do something. A memory is something to remember.
training/loss | training/accuracy | Loss measures how wrong. Accuracy counts how often it is right.
training/overfit | llm/hallucination | Overfitting is memorizing the examples. Hallucination is inventing facts.
growth/retention | growth/churn | Retention is who stays. Churn is who leaves.
growth/activation | growth/conversion | Activation is the first real use. Conversion is any step you hoped for.
plan/mvp | system/prototype | An MVP is used by real people. A prototype only shows the idea.
payments/authorize | payments/capture | Authorize holds the money. Capture takes it.
payments/refund | payments/declined | A refund gives money back. A decline never took it.
seo/titletag | page/headline | The title tag shows in search and in the tab. The headline shows on the page.
access/alttext | access/captions | Alt text describes a picture. Captions write out the sound.
circuit/input | circuit/analog | Digital is on or off. Analog is a whole range.
network/localip | network/publicip | The local one works inside your home. The public one is what the internet sees.
network/portforward | network/tunnel | Port forwarding opens your router. A tunnel needs no open door.
formats/svg | formats/png | SVG is made of lines and never blurs. PNG is made of dots.
formats/png | formats/jpg | PNG can be see-through. JPG cannot, but photos are smaller.
formats/vectorx | formats/raster | Vector is a recipe for shapes. Raster is a grid of dots.
chain/wallet | chain/privatekey | The wallet is the app. The private key is the secret inside it.
`
