export default `
# program
variable: The name total. Its value changes while the program runs.
constant: The name DISCOUNT. Its value stays 0.1.
string: The text between the quote marks.
number: 0.1, written without quote marks.
boolean: isMember. It can only be true or false.
function: The word function. A named set of steps starts here.
parameter: The word price between the brackets. It waits for a value.
returnv: The word return. What comes after it is the answer that goes back.
call: finalPrice(item). This is where the function gets used.
conditional: The word if. The lines inside only run when it is true.
operator: The * sign. It means times.
comment: The first line. It is a note for people, and the computer skips it.
print: console.log. It writes a message in the black box.
loop: The word for. It repeats the line below for every item.
# structures
array: The three boxes, fig, pear and kiwi, in a fixed order.
index: The small 0 under fig. Counting starts at zero.
element: One item in the list: pear.
object: Everything between the outer curly brackets. It describes one person.
key: The word name. It says what the value next to it is.
valuek: "Mina", the information itself.
nested: The city, tucked inside address.
stack: The pile A, B, C. You can only take the top one.
queue: The line 1, 2, 3. The first one in is the first one out.
set: red and blue. Add red again and nothing happens, because it is already there.
tree: The drawing on the left: one dot at the top, branching down.
graph: The drawing on the right: dots joined in any way.
# objects
class: The name Robot after the word class. It is the plan for making robots.
instance: The box named Rex. One real robot, made from the plan.
constructor: The word constructor. Its lines run once, when a robot is made.
property: The word name after this. A fact the robot remembers.
method: The word walk. Something the robot can do.
inheritance: extends Robot. A Drone gets everything a Robot has.
module: "./sounds", another file.
importx: The word import. It brings something in from another file.
exportx: The word export. It lets other files use this.
encapsulation: #battery. The # means code outside the robot cannot touch it.
# async
async: The word async. This function has to wait for things.
await: The word await. The code stops here until the answer is back.
promise: getUser(). You get a promise of an answer now, and the answer later.
blocking: The Ready line. Nothing else can happen until everything is done.
sequential: The three bars, one after another.
parallel: The three bars, all at the same time.
callback: The small function you hand over, to be called later.
timeout: timeout: 5000. It gives up after five seconds.
race: The note at the bottom. The old answer came last and replaced the new one.
debounce: The Debounced line. It searches once, after you stop typing.
throttle: The Throttled line. It searches now and then while you type.
eventloop: setTimeout. It puts work in the line to be done later.
# component
componentx: The name Counter. One reusable piece of a page.
jsx: The part that looks like HTML inside the code.
props: name and children in the brackets. The parent hands these in.
state: The word count. The component remembers it.
usestate: useState(0). It gives the component a memory.
render: The button on the right. It is drawn again each time something changes.
effect: useEffect. It does something extra after the drawing.
handler: The code after onClick. It runs when you press.
children: {children}. Whatever you put between the tags lands here.
keyprop: The last line. The key tells list items apart.
condrender: The line with &&. It only shows Wow when count is above 4.
lifting: The name box. The name lives in the parent, so both can use it.
# browser
html: <main>, at the top. This is what the page is made of.
css: The CSS switch. In Try it, turn it off and the page loses its looks.
js: button.on. This makes the page react.
tag: <h2>, the word in pointed brackets.
elementx: The title Desk fern on the page.
attribute: type="button", an extra detail inside a tag.
dom: The indented list. It is the page as a family tree.
selector: .card .price. It picks which part gets the style.
classname: class="card", a label you can style.
event: "click", the thing that happened.
bubbling: The Save button. A press here is also felt by the box around it.
devtools: The whole right side, where you look inside the page.
cookie: session=8f2, a small note sent along with every request.
localstorage: saved=false, a note that stays in this browser.
# errors
error: The red line in the black box.
message: The part after the colon. It says what went wrong.
type: TypeError, the first word. It says what kind of mistake it is.
trace: The two lines that start with at. They show how the code got there.
linenum: hello.js:2. The file, and the line to look at.
undefinedx: findUser("mina"). It found nobody, so the value is empty.
trycatch: The word try. If the lines inside fail, the program goes on.
throw: The word throw. The code raises an error on purpose.
crash: The whole black box, full of red. Nobody handled the error, so it stopped.
breakpointx: The red dot next to line 2. The program pauses there.
stepover: The Next line button.
edgecase: !user, the check for a rare case that is easy to forget.
repro: The two steps that make the problem happen again.
rootcause: user.name. This is where it really starts.
# quality
refactor: The Before and After buttons. The code does the same, but reads better.
dry: The two lines that are written twice.
naming: The name calc. It does not say what it works out.
magic: The number 1.05. Nobody explains what it is.
hardcoded: The web address typed straight into the code.
deadcode: The first line. This code is switched off but still there.
early: The line that leaves right away when there is nothing to do.
types: cart: Cart. It says what kind of thing cart must be.
lint: The number of warnings. A tool finds them for you.
format: The whole block, with neat, even spacing.
debt: The number of lines. Messy code costs you time later.
separation: The part that only adds up. Each part has one job.
abstraction: The note saying that one small helper is enough.
# algorithms
algorithm: The bars. The steps that put them in order are the algorithm.
sorting: The Sort the bars button.
compare: Two bars being checked against each other.
swap: Two bars trading places.
pass: The count of passes: how often it went through the whole row.
search: The Find 7, one by one button.
binary: The Find 7, by halves button. It throws away half each time.
recursion: The line where size uses size again inside itself.
bigo: The graph. It shows how the work grows with more items.
quadratic: The steep curve. Twice the items is four times the work.
hashmap: users["mina"]. It goes straight to the right place.
memo: cache[total]. The answer was kept from last time.
bottleneck: The dot on the steep curve. This is what makes it slow.
# langs
html: The HTML book on the shelf. Pressing it shows a line of it below.
css: The CSS book on the shelf.
js: The JavaScript book on the shelf.
ts: The TypeScript book on the shelf.
php: The PHP book on the shelf.
python: The Python book on the shelf.
sql: The SQL book on the shelf.
bash: The Bash book on the shelf.
swift: The Swift book on the shelf.
kotlin: The Kotlin book on the shelf.
java: The Java book on the shelf.
csharp: The C# book on the shelf.
cpp: The C, C++ book on the shelf.
rust: The Rust book on the shelf.
go: The Go book on the shelf.
compiled: The box Translate all, then run.
interpreted: The box Read one line, run it.
# render
csr: The Browser tab. The visitor's own browser builds the page.
ssr: The Server tab. The server builds the page for each visit.
ssg: The Ahead of time tab. The page was built before anyone came.
isr: The Ahead, redone tab. Built before, and refreshed now and then.
streamhtml: The In pieces tab. Parts arrive as soon as they are ready.
islands: The Mostly still tab. Only a few parts of the page can react.
rendering: The Build block on the time line. The page is being made.
hydration: The Wake block. The page is visible, and now its buttons start to work.
mismatch: The greeting. The server and the browser wrote different words.
spa: The two links. They swap the content without loading a new page.
edge: The Server near the visitor switch.
firstpaint: See it, 0.69 s. The first moment there is something to look at.
tti: Use it, 1.44 s. The first moment the buttons work.
# state
urlstate: ?size=large in the address. Send the link, and the choice goes with it.
persist: The Save the count switch. The number survives a reload.
truth: The count in the top box. It is kept only here.
local: The number inside the card. Nothing else knows about it.
drilling: The Page box. It only passes the number down, without using it.
contextp: The App box. Anything under it can read the number.
store: The Store box at the side. Every part can ask it.
action: "add". A message that says what happened.
reducer: 1 becomes 2. This step works out the new value.
derived: $16. It is worked out from the count, so it is not saved.
serverstate: 5 left. The real number lives on the server.
stale: The old number on the card. The server has a newer one.
refetch: The Ask again button.
# events
listener: The words listens for clicks.
delegation: The list, with one listener for all its rows.
target: The plus button. This is exactly what was pressed.
bubble: The line button, row, list, page. The press travels up it.
stopprop: The Stop at the list switch. The press goes no further.
prevent: The Save without a reload switch. The browser skips its usual reaction.
keyevent: The text box. Every key you press in it sends a message.
submit: The Save button. It sends the form.
payload: The What happened box, with all the details of one press.
emit: emit("soup added"). The code announces that something happened.
custom: "soup added", a name you made up for it.
subscribe: The Listening switch. The badge asks to be told.
cleanup: The Stop when closed switch. Otherwise it listens forever.
# types
enum: Small, Large. The only two values allowed.
interface: The name Order. The lines below it say what every order must have.
annotation: : string, after the name. It says this must be text.
union: number | "takeaway". Either one is fine.
nullable: string | null. It may be empty on purpose.
optional: note?. The question mark means it can be left out.
signature: The first line of the function: what goes in and what comes out.
guard: The line that checks for null before using the value.
inference: The type after text. The checker could work it out without your help.
cast: as Order. You tell the checker to trust you.
generic: The line with T. It works for a list of anything.
typeerror: The message saying that a number does not fit here.
anyx: The Use any here switch. It turns the checking off for this value.
strict: The Strict checking switch.
# patterns
singleton: The Settings box. There is only one, and both pages share it.
factory: The line Someone else builds it. The drawing shows how that works.
observer: The line Tell me when it changes. The drawing shows how that works.
pubsub: The line Shout into a channel. The drawing shows how that works.
adapter: The line Make two things fit. The drawing shows how that works.
strategy: The line Swap the rule. The drawing shows how that works.
injection: The line Hand it what it needs. The drawing shows how that works.
repository: The line One door to the data. The drawing shows how that works.
decorator: The line Wrap it with an extra. The drawing shows how that works.
facade: The line One button for many. The drawing shows how that works.
statemachine: The line Only these steps allowed. The drawing shows how that works.
command: The line Actions you can undo. The drawing shows how that works.
# values
leadingzero: 00742. Turned into a number, it loses its zeros.
integer: 3, a whole number.
float: 3 × $0.10. The computer gets a tiny bit wrong.
overflow: 127. Add one more and it jumps to a wrong number.
unicode: Zoë. Every letter in the world has its own number.
emptystr: The two quote marks with nothing between them.
timezone: Fri 09:30. The time alone does not say where.
rounding: 0.30, cut to two digits.
nan: NaN. The computer was asked for a sum with no answer.
encodingx: The broken name. The letters were read the wrong way.
trim: The text after the empty spaces at its ends were cut off.
utc: The same moment, in the one time the whole world shares.
iso: The long date that starts with the year.
timestamp: The long number. It counts seconds since 1970.
`
