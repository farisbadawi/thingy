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
search | A search page | Finding one thing among thousands. | Type in the box, tick a filter, change the sort.
pickers | Pickers and uploads | Controls for when typing is the wrong way to answer. | Pick a date, drop a file, type the code.
dashboard | A dashboard | A screen that answers "how are we doing?" at a glance. | Change the date range and point at a tile.
settings | A settings page | Where people change how the app treats them. | Change something and watch the bar at the bottom.
onboarding | The first five minutes | What a brand new user sees before they know anything. | Go through the steps, then skip one.
landing | A page that sells | The blocks a sales page is built from, and what each one is for. | Switch between monthly and yearly.
store | An online store | From looking at a shoe to paying for it. | Pick a size and add it to the cart.
feed | A social feed | Posts, replies and everything around them. | Like, reply and follow.
media | Pictures and video on a page | Players, galleries and why images jump around. | Play the video and open the gallery.
booking | A calendar | Dates, times and the trouble they cause. | Switch the view and book a slot.
writing | A text editor | Everything around the box where people write. | Select some words, then type a slash.
maps | A map | Pins, areas and finding where someone is. | Zoom in and out and press a pin.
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
layouts | Page layouts | Named ways to arrange a whole page. | Switch the layout and watch the same blocks move.
styles | Visual styles | Names for a whole look, so you can ask for one. | Put the same card in each style.
backdrops | Backgrounds and textures | What goes behind the content. | Switch the background and drag the angle.
icons | Icons and logos | Small pictures, and the words for how they are drawn. | Change the line weight and the size.
wording | The words on the screen | Bad wording breaks good design. | Switch every label from vague to clear.
`),
  field('motion', 'Motion', '#ea580c', `
easing | How it moves | Smooth, snappy, bouncy: each has a real name. | Pick a curve and race the two balls.
transitions | Appearing and changing | The ways things enter, leave and turn into something else. | Play each one.
micro | Tiny reactions | Small movements that make an interface feel alive. | Hover, press and like things.
scroll | Scroll effects | What happens while the page moves. | Scroll inside the window.
loaders | Waiting animations | Ways to say "hold on" without annoying anyone. | Start the load and compare them.
kinetic | Moving text | Named effects for words that arrive, change or count. | Play each line.
hover | Cursor and hover effects | What happens when the pointer gets close. | Move your pointer over each tile, or press it on a phone.
between | Going from one screen to the next | How a new screen takes over from the old one. | Open the photo with each kind of change.
timing | Timing things together | Why ten moving things can feel calm or chaotic. | Move the bars on the timeline and play it.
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
langs | Which language is which | What each one is for, in one line. | Pick a job and see which languages light up.
render | Where a page gets built | On the server, in the browser, or ahead of time. | Pick a way and watch who does the work.
state | What the app remembers | Most "it did not update" bugs live here. | Change the count and see which boxes follow.
events | Reacting to things | How code hears a click, a key or a message. | Press the inner button and follow the event.
types | Types | Labels that catch mistakes before the code runs. | Give the function the wrong thing.
patterns | Common code patterns | Shapes that good code keeps repeating. | Switch the pattern and see who talks to whom.
values | Numbers, dates and text | Small values that cause strange bugs. | Pick a value and see what the computer does with it.
regex | Finding text by its shape | The line of symbols that finds every email. | Change the pattern and watch what gets marked.
`),
  field('tools', 'Tools', '#3f3f46', `
terminal | The terminal | The black window with text in it. | Run the next command.
editor | The code editor | Every panel in the app where code is written. | Open files, find the problem, fix it.
git | Git history | How code is saved, split and joined back together. | Commit, branch and merge.
pr | A pull request | How a change gets checked before it goes in. | Read the diff, then approve it.
files | Files in a project | What all those files in the folder are for. | Open the folders.
devtools | Browser dev tools | The panel that shows what a page is really doing. | Open each tab and find the slow request.
github | A project on GitHub | Every button on the page where code is shared. | Switch tabs and open an issue.
config | Settings and secrets | Where keys and options live, and where they must never go. | Switch from your computer to the live site.
automation | Automations without code | Joining apps together so work does itself. | Run it, then make a step fail.
`),
  field('server', 'Servers and APIs', '#15803d', `
request | Opening a web page | Everything that happens in the half second after you press Enter. | Press Load and follow the packet.
url | A web address | Every piece of a link has its own name. | Point along the address.
api | An API call | How one program asks another for something. | Change the method and send it.
live | Ways to connect | Asking again and again, or being told when something happens. | Compare the five side by side.
backend | Inside a server | The stops a request makes on its way through. | Send a good request, then a bad one.
scale | Handling a crowd | What to add when too many people show up. | Raise the traffic until it breaks, then fix it.
architecture | Shapes of a system | One big app or many small ones, and the words around that choice. | Switch between the shapes.
codes | Status codes | The three digit answer every server gives. | Press a number and see what happened.
dns | Domains | How a name like thingy.com finds a computer. | Change a record and look the name up.
jobs | Work in the background | Slow jobs that should not make anyone wait. | Add jobs, then make one fail.
caching | Keeping a copy | The oldest trick for making things fast. | Ask twice and compare the time.
contracts | Kinds of API | REST, GraphQL and the rest, side by side. | Ask each one for the same thing.
email | Sending email from an app | Why your message landed in spam. | Send it with and without the checks.
`),
  field('data', 'Data', '#0e7490', `
tables | A database | Where an app keeps everything it knows. | Point at the keys and see what they join.
query | Asking for data | How to get exactly the rows you want. | Turn parts of the query on and off.
stores | Kinds of storage | Not everything belongs in a table. | Pick a kind and see the shape of the data.
pipeline | Moving data around | How raw data becomes a chart someone trusts. | Send a batch through, dirty rows and all.
changes | Changing a live database | How to change the engine while the car is driving. | Run the change, then undo it.
sheets | Spreadsheets | The words that make a sheet do the work. | Change a number and watch what follows.
stats | Reading numbers honestly | How the same data can tell the truth or lie. | Add one extreme value and watch the average.
`),
  field('safe', 'Accounts and security', '#dc2626', `
login | Signing in | Every way to prove who you are. | Sign in and watch what gets created.
permissions | Who can do what | Being signed in is not the same as being allowed. | Switch the role and see what changes.
attacks | How apps get hacked | The words for each hole, and for closing it. | Try each attack with the defence off, then on.
secrets | Locks and keys | Encryption, hashing and why they are not the same. | Type a message and lock it.
privacy | Privacy and consent | What you owe people whose data you hold. | Answer the cookie question, then ask to be deleted.
bots | Keeping bots out | Telling people from scripts. | Send the bots in and turn on the defenses.
`),
  field('ship', 'Shipping and running', '#facc15', `
deploy | From code to live | The road a change takes to reach real people. | Ship it, then roll it back.
cloud | Where it runs | What you are renting when you rent "the cloud". | Open the layers one at a time.
testing | Tests | Checking that it works, without clicking everything yourself. | Break the code and run the tests.
monitoring | Watching it run | How you find out something is wrong before users tell you. | Trigger a spike and follow the alert.
speed | Making it fast | What "it feels slow" is really made of. | Turn on each fix and watch the load shrink.
robot | The build robot | What runs by itself every time you push code. | Push a change and follow the steps.
containers | Containers | Packing an app with everything it needs. | Build it, run it, then run three.
versions | Versions and releases | What 2.4.1 means and why it matters. | Make each kind of change and watch the number.
incident | When it all goes down | The words for the worst hour of the week. | Start the outage and work through it.
bill | What it costs to run | Where the money goes after launch. | Drag the number of users and read the bill.
`, '#1a1a1a'),
  field('phone', 'Phone and desktop apps', '#0284c7', `
phone | A phone screen | Every strip and bar on a mobile app. | Open the sheet and switch tabs.
gestures | Fingers | The names for every way to touch a screen. | Swipe, hold and pull with your mouse or finger.
release | Getting into the store | What stands between your app and other people's phones. | Walk through the release steps.
desktop | Desktop apps and extensions | Windows, menus and things that live in the browser. | Open the menu and the extension.
outside | Outside the app | Everything your app can show while it is closed. | Press the app icon and swipe the lock screen.
native | How a phone app gets made | Native, cross-platform, or a website in disguise. | Pick a way and see what gets shared.
sensors | What a phone can sense | The hardware you can ask for, and how to ask. | Tilt it, scan it, pay with it.
`),
  field('play', 'Games and 3D', '#a21caf', `
game | A game screen | Everything on screen while you play. | Play it with the arrow keys or the buttons.
physics | Movement and feel | Why one jump feels great and another feels dead. | Change gravity and jump.
mesh | A 3D object | What a 3D model is made of. | Turn it around, then show the wireframe.
world | Building a world | Words that fix "make the street look nicer". | Turn each layer on and see the street improve.
engine | A game engine | The program where games get built. | Pick an object and change its numbers.
gameloop | How a game runs | What happens sixty times a second. | Step one frame at a time.
levels | Level design | How a level teaches you without a word. | Walk the level and see why each piece is there.
camera | Cameras | How the player sees the world. | Switch the camera and move.
materials | Light and materials | What makes a ball look like gold or rubber. | Change the material and move the light.
online | Playing online | Why you were shot behind a wall. | Raise the lag and watch both screens.
rewards | Keeping players playing | Levels, loot and coming back tomorrow. | Finish the quest and spend the coins.
`),
  field('ai', 'AI', '#4f46e5', `
chat | An AI chat screen | The parts of every chat app. | Send a message, then stop it.
llm | How a language model works | Tokens, context and why it makes things up. | Turn the temperature up and pick again.
prompt | A prompt that works | The parts of a request that gets good results. | Build the prompt piece by piece.
agents | AI agents | A model that can use tools and keep going. | Run the loop one step at a time.
rag | Answering from your files | How AI looks things up before it answers. | Ask a question and follow it.
training | Training a model | How a computer learns from examples. | Train it, then train it too much.
coding | Coding with an AI agent | The words for steering Claude Code, Cursor and friends. | Send the task, then approve the plan.
images | Pictures made by AI | What to say to get the picture in your head. | Move the steps, change the seed, paint a mask.
voice | Talking to AI | Speech in, speech out, and what goes wrong between. | Press talk, then interrupt it.
evals | Checking if AI is right | How to know it got better and not just different. | Run the test set on both versions.
tokens | What AI costs | Why one question costs a cent and another a dollar. | Make the prompt longer and pick a model.
learning | Kinds of machine learning | Sorting, guessing, grouping, suggesting. | Pick a kind and see what it does to the dots.
`),
  field('team', 'Product and team', '#4d7c0f', `
plan | From idea to done | The words people use to plan and track work. | Move a card across the board.
growth | Growth and numbers | How you tell if anyone actually likes it. | Fix one step of the funnel.
payments | Taking payments | What happens around the Pay button. | Pay, then ask for a refund.
seo | Search and sharing | How your page looks to Google and in a group chat. | Edit the title and watch both previews.
access | Making it work for everyone | Accessibility, in words you can ask for. | Turn on the screen reader view.
slang | What developers say | The jokes and shorthand nobody explains. | Press a message to translate it.
startup | Business words | What investors and founders mean. | Move the sliders and see how long the money lasts.
pricing | Ways to charge | How apps ask for money. | Switch the model and see who pays what.
launch | Getting the first users | How strangers find out you exist. | Spend the budget and see who comes.
research | Finding out what people want | Asking before building. | Run the interview, then sort the notes.
licenses | Who owns the code | What you may copy, sell and change. | Pick a license and see what you may do.
`),
  field('wires', 'Hardware and networks', '#0f766e', `
circuit | A tiny computer | Boards, pins and parts for real-world gadgets. | Press the button and light the lamp.
network | Your home network | How devices find each other. | Send a ping from the laptop.
formats | File types | Which format to ask for, and why. | Zoom in on both logos.
chain | Blockchain | What the words mean, without the hype. | Change an old block and see what breaks.
computer | Inside a computer | What each part does when an app runs. | Open an app and follow it through the parts.
bits | Ones and zeros | How everything becomes numbers. | Flip the switches.
robotics | Things that move | Motors, sensors and staying on target. | Set the target and tune the arm.
printing | 3D printing | From a shape on screen to a thing in your hand. | Slice it, then print it layer by layer.
`),
  field('sound', 'Sound, video and photos', '#be123c', `
audio | Sound | Volume, tone and why it sounds cheap. | Press play and move the controls.
video | Editing video | Everything on the timeline. | Drag the playhead and cut the clip.
photo | Editing pictures | The words for fixing a photo. | Move the sliders and turn layers off.
`),
]
export const BOARDS = FIELDS.flatMap((f) => f.boards)
export const boardOf = Object.fromEntries(BOARDS.map((b) => [b.id, b])) as Record<string, Board | undefined>

/** "What are you making?" Each answer is a route through the boards, in the order they help most. */
export const PATHS: { id: string; name: string; boards: string[] }[] = [
  { id: 'start', name: 'Not sure yet', boards: ['page', 'buttons', 'spacing', 'overlays', 'states', 'program', 'request', 'tables', 'git', 'prompt', 'coding', 'deploy'] },
  { id: 'website', name: 'A website', boards: ['page', 'landing', 'nav', 'buttons', 'spacing', 'type', 'color', 'hierarchy', 'layouts', 'styles', 'grid', 'media', 'wording', 'hover', 'seo', 'speed', 'dns', 'deploy'] },
  { id: 'app', name: 'A phone app', boards: ['phone', 'gestures', 'onboarding', 'buttons', 'overlays', 'states', 'native', 'sensors', 'login', 'api', 'outside', 'release'] },
  { id: 'saas', name: 'A web app or SaaS', boards: ['component', 'state', 'forms', 'table', 'dashboard', 'settings', 'login', 'permissions', 'tables', 'api', 'backend', 'jobs', 'email', 'payments', 'pricing', 'testing', 'deploy', 'monitoring'] },
  { id: 'store', name: 'An online store', boards: ['store', 'search', 'landing', 'forms', 'payments', 'email', 'privacy', 'seo', 'speed', 'growth'] },
  { id: 'game', name: 'A game', boards: ['game', 'engine', 'gameloop', 'physics', 'camera', 'levels', 'world', 'mesh', 'materials', 'audio', 'online', 'rewards'] },
  { id: 'ai', name: 'Something with AI', boards: ['llm', 'prompt', 'tokens', 'chat', 'agents', 'rag', 'evals', 'voice', 'images', 'api', 'live', 'backend', 'training'] },
  { id: 'data', name: 'A dashboard', boards: ['dashboard', 'charts', 'table', 'stats', 'sheets', 'tables', 'query', 'pipeline', 'stores', 'color', 'states'] },
  { id: 'gadget', name: 'A gadget', boards: ['circuit', 'computer', 'bits', 'robotics', 'sensors', 'printing', 'network', 'program', 'live', 'terminal'] },
]
