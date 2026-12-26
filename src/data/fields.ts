// Every field and board. A board is one live scene. Columns: id | title | what it is about | what to try in the scene
export type Board = { id: string; title: string; about: string; tryit: string; field: Field }
export type Field = { id: string; name: string; color: string; ink: string; boards: Board[] }

const field = (id: string, name: string, color: string, rows: string, ink = '#fff'): Field => {
  const f: Field = { id, name, color, ink, boards: [] }
  f.boards = rows.trim().split('\n').map((r) => {
    const [b, title, about, tryit] = r.split('|').map((s) => s.trim())
    return { id: b, title, about, tryit, field: f }
  })
  return f
}

export const FIELDS: Field[] = [
  field('ui', 'Interface parts', '#2563eb', `
page | A web page | The pieces every website is built from, top to bottom. | Scroll the page and see which parts stay put.
buttons | Buttons | One job, many kinds. Which one you pick tells people what matters. | Press them. Hold one down. Press Save and watch.
slider | A slider | A small control with a surprising number of named parts. | Drag it, then turn on the hit area.
forms | A form | Every way a page can ask someone for information. | Type a bad email, then press Create account.
overlays | Things that pop up | "The popup" is really six different things. | Open each one from the buttons.
nav | Getting around | How people move through a site or an app. | Switch tabs and pages, then open the menu.
cards | Cards and lists | How a lot of items get shown without a mess. | Switch the layout and save an item.
states | Loading, empty, broken | What a screen shows when the real content is not there. | Step through every state of the same screen.
table | A data table | Rows, columns, and the tools around them. | Sort a column, tick rows, search.
charts | Charts | The names of the parts inside any graph. | Switch the chart type and point at a bar.
`),
  field('look', 'Look and layout', '#db2777', `
spacing | Space around things | The one that fixes most "it looks off" problems. | Drag the sliders and watch which space grows.
flex | Lining things up | How to say exactly where things should sit in a row or column. | Change direction, justify and align.
grid | Columns and screen sizes | How a layout rearranges itself from phone to desktop. | Drag the width and watch the columns.
type | Text | What designers mean when they talk about letters. | Change the size, weight and spacing.
color | Color | Words that beat "make it more blue". | Move hue, saturation and lightness.
depth | Shadows, blur and edges | What makes a flat box feel like an object. | Raise it, blur it, round it.
hierarchy | Why it looks messy | Same content, two layouts. Learn to name what is wrong. | Fix the poster one step at a time.
system | Design systems | The words designers use when handing work to developers. | Change one token and see everything follow.
`),
  field('motion', 'Motion', '#ea580c', `
easing | How it moves | Smooth, snappy, bouncy: each has a real name. | Pick a curve and race the two balls.
transitions | Appearing and changing | The ways things enter, leave and turn into something else. | Play each one.
micro | Tiny reactions | Small movements that make an interface feel alive. | Hover, press and like things.
scroll | Scroll effects | What happens while the page moves. | Scroll inside the window.
`),
  field('code', 'Code', '#7c3aed', `
program | A small program | Read real code and name every piece of it. | Change the inputs and run it.
structures | Ways to hold data | Lists, objects, stacks and trees. | Add and take away items.
objects | Classes and modules | How bigger programs are organized. | Make a few robots from one class.
async | Waiting for things | Why code runs out of order, and what to call it. | Run it in a row, then at the same time.
component | A React component | The building block of most modern apps. | Press the button and watch what re-renders.
browser | Inside the browser | What a page is made of underneath. | Point at the tree and the page together.
errors | When it breaks | Read an error like a developer does. | Run it, read the trace, then fix it.
quality | Clean and messy code | Words for asking an agent to tidy up. | Switch between before and after.
algorithms | Algorithms and speed | Why some code is slow, and what to ask for. | Sort the bars, then raise the number of items.
`),
  field('tools', 'Tools', '#3f3f46', `
terminal | The terminal | The black window with text in it. | Run the next command.
editor | The code editor | Every panel in the app where code is written. | Open files, find the problem, fix it.
git | Git history | How code is saved, split and joined back together. | Commit, branch and merge.
pr | A pull request | How a change gets checked before it goes in. | Read the diff, then approve it.
files | Files in a project | What all those files in the folder are for. | Open the folders.
`),
  field('server', 'Servers and APIs', '#15803d', `
request | Opening a web page | Everything that happens in the half second after you press Enter. | Press Load and follow the packet.
url | A web address | Every piece of a link has its own name. | Point along the address.
api | An API call | How one program asks another for something. | Change the method and send it.
live | Ways to connect | Asking again and again, or being told when something happens. | Compare the five side by side.
backend | Inside a server | The stops a request makes on its way through. | Send a good request, then a bad one.
scale | Handling a crowd | What to add when too many people show up. | Raise the traffic until it breaks, then fix it.
architecture | Shapes of a system | One big app or many small ones, and the words around that choice. | Switch between the shapes.
`),
  field('data', 'Data', '#0e7490', `
tables | A database | Where an app keeps everything it knows. | Point at the keys and see what they join.
query | Asking for data | How to get exactly the rows you want. | Turn parts of the query on and off.
stores | Kinds of storage | Not everything belongs in a table. | Pick a kind and see the shape of the data.
pipeline | Moving data around | How raw data becomes a chart someone trusts. | Send a batch through, dirty rows and all.
`),
  field('safe', 'Accounts and security', '#dc2626', `
login | Signing in | Every way to prove who you are. | Sign in and watch what gets created.
permissions | Who can do what | Being signed in is not the same as being allowed. | Switch the role and see what changes.
attacks | How apps get hacked | The words for each hole, and for closing it. | Try each attack with the defence off, then on.
`),
  field('ship', 'Shipping and running', '#facc15', `
deploy | From code to live | The road a change takes to reach real people. | Ship it, then roll it back.
cloud | Where it runs | What you are renting when you rent "the cloud". | Open the layers one at a time.
testing | Tests | Checking that it works, without clicking everything yourself. | Break the code and run the tests.
monitoring | Watching it run | How you find out something is wrong before users tell you. | Trigger a spike and follow the alert.
speed | Making it fast | What "it feels slow" is really made of. | Turn on each fix and watch the load shrink.
`, '#1a1a1a'),
  field('phone', 'Phone and desktop apps', '#0284c7', `
phone | A phone screen | Every strip and bar on a mobile app. | Open the sheet and switch tabs.
gestures | Fingers | The names for every way to touch a screen. | Swipe, hold and pull with your mouse or finger.
release | Getting into the store | What stands between your app and other people's phones. | Walk through the release steps.
desktop | Desktop apps and extensions | Windows, menus and things that live in the browser. | Open the menu and the extension.
`),
  field('play', 'Games and 3D', '#a21caf', `
game | A game screen | Everything on screen while you play. | Play it with the arrow keys or the buttons.
physics | Movement and feel | Why one jump feels great and another feels dead. | Change gravity and jump.
mesh | A 3D object | What a 3D model is made of. | Turn it around, then show the wireframe.
world | Building a world | Words that fix "make the street look nicer". | Turn each layer on and see the street improve.
`),
  field('ai', 'AI', '#4f46e5', `
chat | An AI chat screen | The parts of every chat app. | Send a message, then stop it.
llm | How a language model works | Tokens, context and why it makes things up. | Turn the temperature up and pick again.
prompt | A prompt that works | The parts of a request that gets good results. | Build the prompt piece by piece.
agents | AI agents | A model that can use tools and keep going. | Run the loop one step at a time.
rag | Answering from your files | How AI looks things up before it answers. | Ask a question and follow it.
training | Training a model | How a computer learns from examples. | Train it, then train it too much.
`),
  field('team', 'Product and team', '#4d7c0f', `
plan | From idea to done | The words people use to plan and track work. | Move a card across the board.
growth | Growth and numbers | How you tell if anyone actually likes it. | Fix one step of the funnel.
payments | Taking payments | What happens around the Pay button. | Pay, then ask for a refund.
seo | Search and sharing | How your page looks to Google and in a group chat. | Edit the title and watch both previews.
access | Making it work for everyone | Accessibility, in words you can ask for. | Turn on the screen reader view.
`),
  field('wires', 'Hardware and networks', '#0f766e', `
circuit | A tiny computer | Boards, pins and parts for real-world gadgets. | Press the button and light the lamp.
network | Your home network | How devices find each other. | Send a ping from the laptop.
formats | File types | Which format to ask for, and why. | Zoom in on both logos.
chain | Blockchain | What the words mean, without the hype. | Change an old block and see what breaks.
`),
]
export const BOARDS = FIELDS.flatMap((f) => f.boards)
export const boardOf = Object.fromEntries(BOARDS.map((b) => [b.id, b])) as Record<string, Board | undefined>

/** "What are you making?" Each answer is a route through the boards, in the order they help most. */
export const PATHS: { id: string; name: string; boards: string[] }[] = [
  { id: 'start', name: 'Not sure yet', boards: ['page', 'buttons', 'spacing', 'overlays', 'states', 'program', 'request', 'tables', 'git', 'prompt', 'agents', 'deploy'] },
  { id: 'website', name: 'A website', boards: ['page', 'nav', 'buttons', 'spacing', 'type', 'color', 'hierarchy', 'grid', 'forms', 'transitions', 'scroll', 'seo', 'access', 'speed', 'url', 'deploy'] },
  { id: 'app', name: 'A phone app', boards: ['phone', 'gestures', 'buttons', 'overlays', 'states', 'cards', 'easing', 'micro', 'component', 'login', 'api', 'release'] },
  { id: 'saas', name: 'A web app or SaaS', boards: ['component', 'forms', 'table', 'overlays', 'states', 'login', 'permissions', 'tables', 'api', 'backend', 'payments', 'testing', 'deploy', 'monitoring', 'growth'] },
  { id: 'game', name: 'A game', boards: ['game', 'physics', 'world', 'mesh', 'easing', 'micro', 'depth', 'program', 'objects', 'algorithms', 'speed'] },
  { id: 'ai', name: 'Something with AI', boards: ['llm', 'prompt', 'agents', 'rag', 'chat', 'api', 'live', 'backend', 'training', 'permissions'] },
  { id: 'data', name: 'A dashboard', boards: ['charts', 'table', 'tables', 'query', 'pipeline', 'stores', 'grid', 'color', 'growth', 'states'] },
  { id: 'gadget', name: 'A gadget', boards: ['circuit', 'network', 'program', 'errors', 'live', 'terminal', 'phone'] },
]
