export default {
  program: `
variable | Variable | A name that holds a value, so you can use it again. | Store the tax rate in a variable instead of typing 0.05 in five places. | a box for a value; name for a number; saved value; the thing on the left of the equals
constant | Constant | A name whose value is not meant to change. | Move the shipping price into a constant at the top of the file. | fixed value; never changes; const; setting at the top
string | String | A piece of text in a program, written in quotes. | Turn this string into lower case before comparing it. | text; words in quotes; letters; writing in code
number | Number | A numeric value you can do math with. | Convert the price from a string to a number before adding it. | digits; math value; integer; decimal
boolean | Boolean | A value that is either true or false. | Use a boolean called isMember to decide if the discount applies. | yes or no; true or false; on or off value; flag
function | Function | A named set of steps you can run whenever you need it. | Write a function that takes a price and returns it with tax. | block of code that does something; reusable steps; mini program; the part that does the work
parameter | Parameter | A blank that a function needs filled in when you use it. | Add a parameter for the country, so the function can pick the right tax. | input of the function; the thing in the brackets; option you pass; argument
returnv | Return value | What a function hands back when it is done. | Change the function so its return value is a number, not text. | the answer; output; what it gives back; result
call | Function call | The moment you actually run a function. | Remove the second function call, because it sends the email twice. | running it; using the function; the name with brackets; execute it
conditional | Conditional | Code that only runs if something is true. | Add a conditional: if the cart is empty, show the empty state. | if statement; only when; check first; if this then that
operator | Operator | A symbol that does something with values, such as +, > or &&. | Use the && operator so both checks must pass. | plus sign; symbols; greater than; and or
comment | Comment | A note for humans that the computer skips. | Add a comment that explains why this delay is needed. | note in the code; text after the slashes; explanation; grey text
print | Console log | A line that prints a value so you can see what is happening. | Add a console log before the request, so we can see what is sent. | print; show me the value; debug message; write it out
loop | Loop | Code that repeats, usually once for each item in a list. | Loop over the cart items and add up their prices. | repeat; do it for each one; again and again; for every item
`,
  structures: `
array | Array | An ordered list of values. | Keep the selected files in an array and show how many there are. | list; row of things; several values; collection in order
index | Index | The position of an item in a list. Counting starts at 0. | The first item is missing. Check for an index that starts at 1 instead of 0. | position number; which one in the list; off by one; place in line
element | Element | One item inside a list. | Remove the last element from the array. | one item; a single thing in the list; entry
object | Object | A group of named values that describe one thing. | Return an object with name, email and role. | thing with details; dictionary; record; bundle of info; named values
key | Key | The name of one value inside an object. | Rename the key user_name to userName everywhere. | name on the left; label of the value; field name; property
valuek | Value | What is stored under a key. | If the value for phone is empty, hide that row. | the thing on the right; what is stored; the content
nested | Nested data | An object or list inside another one. | Read the city from the nested address object, and handle it being missing. | inside of inside; list in a list; deep data; object in an object
stack | Stack | A pile: the last thing in is the first thing out. | Use a stack to build undo: the newest change is undone first. | pile; undo history; last in first out; like plates
queue | Queue | A line: the first thing in is the first thing out. | Put the emails in a queue and send them one at a time. | waiting line; first come first served; in order; line up
set | Set | A collection where nothing appears twice. | Use a set for the tags so there are no duplicates. | no duplicates; unique list; only once each
tree | Tree | Items that branch out from one root, such as folders in folders. | Show the comments as a tree with replies under each one. | branches; folders inside folders; family tree; parent and child
graph | Graph | Things connected to each other in any direction, such as friends or roads. | Store who follows whom as a graph. | web of connections; network of dots; linked things; map of relations
`,
  objects: `
class | Class | A blueprint for making many things of the same kind. | Make a Robot class with a name, a battery level and a walk method. | blueprint; template for objects; mold; recipe for a thing
instance | Instance | One real thing made from a class. | Create one instance of the player when the game starts. | one of them; a copy made from the class; actual object; the thing it made
constructor | Constructor | The code that sets a new object up when it is made. | Pass the starting health into the constructor. | setup code; runs when created; first function; init
property | Property | A piece of information an object holds. | Add a property called isPaused to the player. | detail of the object; attribute; field; the values inside
method | Method | A function that belongs to an object. | Add a method called pause that stops the music and shows the menu. | thing it can do; function inside a class; action; ability
inheritance | Inheritance | When one class starts with everything another class has. | Make FlyingRobot inherit from Robot and add a fly method. | child class; extends; based on another; gets everything from the parent
module | Module | One file of code that others can use parts of. | Move the date helpers into their own module. | separate file; code file; piece of the program; split into files
importx | Import | Bringing in code from another file or library. | Import formatPrice from the utils file instead of writing it again. | bring in; use code from another file; line at the top; include
exportx | Export | Marking code so other files are allowed to use it. | Export only the functions that other files need. | share it with other files; make it available; let others use it
encapsulation | Encapsulation | Hiding the inner workings and offering only a few safe ways to use them. | Keep the battery level private and change it only through charge and walk. | hide the insides; private stuff; do not touch directly; black box
`,
  async: `
async | Async | Code that starts something slow and carries on without waiting. | Make the upload async so the page does not freeze. | runs in the background; does not wait; at the same time; later
await | Await | A pause until the slow thing is done, then use its result. | Await the save before closing the window. | wait for it; hold on until done; wait for the answer
promise | Promise | A stand-in for a value that will arrive later, or fail. | Return a promise from this function so the caller can wait for it. | result that comes later; i owe you; future value; [object Promise]
blocking | Blocking | Slow work that freezes everything else until it is done. | This loop is blocking the page. Move it to a web worker. | freezes; page hangs; stuck; nothing works while it loads
sequential | Sequential | One after another. Each waits for the one before. | These requests do not depend on each other. Stop running them sequentially. | one by one; takes turns; in order; waits for each
parallel | Parallel | All at the same time. The total is as long as the slowest one. | Load the user, the orders and the messages in parallel. | all at once; same time; together; load faster
callback | Callback | A function you hand over to be run later, when something is done. | Pass a callback that runs when the animation ends. | run this when done; call me back; function inside a function; after it finishes
timeout | Timeout | Giving up on something that takes too long. | Add a 10 second timeout to the request and show an error after that. | took too long; give up waiting; waits forever; stop after a while
race | Race condition | A bug where the result depends on which thing finishes first. | Fix the race condition: an old search result can replace a newer one. | sometimes wrong order; random bug; old result shows up; works sometimes
debounce | Debounce | Waiting until someone stops, then acting once. | Debounce the search box by 300ms so it does not search on every key press. | wait until they stop typing; too many requests while typing; fires too often
throttle | Throttle | Acting at most once in every so many milliseconds, however often it is asked. | Throttle the scroll handler to once every 100ms. | limit how often; not so many times; slow it down; once per second
eventloop | Event loop | How JavaScript juggles waiting jobs with only one worker. | Explain what the event loop does here and why the message prints last. | why it prints in the wrong order; order of running; one thing at a time
`,
  component: `
componentx | Component | A piece of the screen with its own look and behavior, used like a building block. | Split this page into three components: Header, OrderList and OrderRow. | building block; reusable part; piece of the page; custom tag
jsx | JSX | Tags that look like HTML, written inside JavaScript. | Keep the JSX short by moving the logic above the return. | html in javascript; the tags part; what it shows; markup
props | Props | Values handed to a component from outside. | Add a prop called size with the options small and large. | settings of the component; options; what you pass in; inputs
state | State | What a component remembers between renders. Changing it updates the screen. | Keep the open tab in state so the screen updates when it changes. | memory; what it remembers; current value; changes on the screen; it does not update
usestate | Hook | A function starting with "use" that gives a component an ability, such as memory. | Move the timer logic into a custom hook called useTimer. | useState; the use things; use functions; react special function
render | Re-render | Running the component again to get the new picture of the screen. | Find out why this list re-renders on every key press and stop it. | updates again; redraws; refreshes the part; runs too many times
effect | Effect | Code that runs after the screen updates, for things outside React. | Use an effect to start the timer, and clean it up when the component goes away. | useEffect; run after it loads; do something when it changes; side effect
handler | Event handler | The function that runs when someone clicks, types or scrolls. | Add an event handler that closes the menu when Escape is pressed. | on click; what happens when you press; click function; when clicked
children | Children | Whatever you put between a component's opening and closing tags. | Let the Card component accept children, so anything can go inside it. | stuff inside the tags; content inside; what goes in the middle
keyprop | Key | A unique name for each item in a list, so React can tell them apart. | Use the order id as the key, not the position in the list. | each child should have a unique key; warning about keys; list id
condrender | Conditional rendering | Showing something only when a condition is true. | Use conditional rendering: show the badge only when the count is above zero. | show only if; hide when empty; if logged in show this
lifting | Lifting state up | Moving shared memory to a parent, so two parts can both use it. | Lift the selected date up to the page, so the calendar and the list agree. | two parts need the same data; share between components; out of sync; keep them the same
`,
  browser: `
html | HTML | The language that says what is on a page: headings, text, buttons. | Use proper HTML: a nav for the links, a main for the content and a button for actions. | page code; tags; structure of the page; angle brackets
css | CSS | The language that says how the page looks. | Move the inline styles into a CSS file. | styles; the look; design code; colors and sizes code
js | JavaScript | The language that makes the page do things. | Add a little JavaScript that copies the link when the button is pressed. | makes it work; code that does things; js; interactive part
tag | Tag | The name in angle brackets that starts or ends an element. | Change this div tag to a button tag, so the keyboard works. | the thing in brackets; <p>; html word
elementx | Element | One piece of a page: the opening tag, what is inside, and the closing tag. | Hide this element on phones. | a piece of the page; item on the page; node; thing in the inspector
attribute | Attribute | Extra information inside a tag, such as a link's address. | Add an alt attribute to every image. | the part inside the tag; href; extra setting; alt text thing
dom | DOM | The page as a live tree of elements that code can change. | Wait until the element is in the DOM before measuring it. | page tree; the tree in dev tools; live version of the page; document
selector | Selector | A pattern that picks elements, such as .price for everything with the class price. | Use the selector .card button to style only the buttons inside cards. | dot name; how css finds things; pick this element; query
classname | Class | A label you put on elements, so you can style or find them together. | Add the class is-active to the open tab. | css name; style name; label on the element; group name
event | Event | Something that happened: a click, a key press, a scroll. | Listen for the submit event on the form, not for a click on the button. | when something happens; click; listen for; trigger
bubbling | Event bubbling | A click travels up from the inner element to everything around it. | Clicking Delete also opens the card. Stop the event from bubbling. | clicks both; also triggers the parent; click goes through; opens the card too
devtools | Developer tools | The panel in the browser that shows the page's code, network and errors. | Open the developer tools and tell me what the first red error in the console says. | inspect element; f12; that code panel; right click inspect; console
cookie | Cookie | A small note a site stores in your browser and gets back on every visit. | Keep the session in an HttpOnly cookie, not in local storage. | saved in the browser; tracking thing; remember me; cookie popup
localstorage | Local storage | A small space where a site can keep things on your device. | Save the theme choice in local storage so it is still there after a reload. | save in the browser; remember after refresh; keep settings; stored on my computer
`,
  errors: `
error | Error | The computer saying it cannot carry on, and why. | Here is the full error. Explain the cause first, then fix it. | red text; it broke; message; something went wrong
message | Error message | The sentence that says what went wrong. Paste it word for word. | The error message is: Cannot read properties of undefined (reading 'name'). | what it says; the text of the error; the red sentence
type | Error type | The family the error belongs to, such as TypeError or SyntaxError. | Catch only network errors here and let other error types through. | kind of error; name of the error; first word in red
trace | Stack trace | The list of functions that led to the error, newest first. | Paste the whole stack trace and start from the first line that is our own code. | long list of lines; all the red lines; at at at; where it came from
linenum | Line number | Exactly where in the file it happened. | The error is in cart.js at line 4. Look there first. | which line; colon number; where is it; the number after the file name
undefinedx | Undefined | The value something has when nobody gave it one. The most common cause of errors. | Handle the case where user is undefined because it has not loaded yet. | nothing there; missing value; null; cannot read properties of undefined; empty
trycatch | Try and catch | Try something risky, and have a plan if it fails. | Wrap the request in a try and catch, and show a friendly message if it fails. | handle the error; stop it from crashing; if it fails do this; safety net
throw | Throw | Raising an error on purpose, because going on would be wrong. | Throw an error if the amount is negative. | make an error; stop here; raise
crash | Uncaught error | An error nobody handled, so the program or page stops. | Add an error boundary so one uncaught error does not blank the whole page. | it crashed; white screen; app closes; blank page; page dies
breakpointx | Debugger breakpoint | A spot where the program pauses so you can look around inside. | Tell me where to set a breakpoint to see the value of total. | pause the code; stop here; red dot next to the line; freeze it
stepover | Step over | Running just one more line while paused. | I am paused on line 4. Should I step over or step into the function? | next line; go one line; run line by line
edgecase | Edge case | An unusual input that breaks code that normally works. | List the edge cases for this function, then handle them: empty, negative, huge. | weird input; rare situation; what if it is empty; special case
repro | Steps to reproduce | The exact clicks that make the bug happen again. | Steps to reproduce: open the cart, remove the last item, press Undo. | how to make it happen; what i did; how the bug happens; make it break again
rootcause | Root cause | The real reason, not just the place where it hurt. | Find the root cause before changing anything. Do not just hide the error. | why it really happened; actual problem; fix it properly; quick patch
`,
  quality: `
refactor | Refactor | Changing how code is written without changing what it does. | Refactor this function to be easier to read. Do not change what it does. | clean up the code; rewrite it nicer; tidy; reorganize
dry | Duplication | The same code copied into several places. | Remove the duplication: these three functions differ only in the tax rate. | copy paste code; repeated; same thing twice; dry
naming | Naming | Choosing names that say what a thing is. | Improve the naming: replace x, tmp and data2 with words that say what they hold. | bad names; confusing names; what does x mean; variable names
magic | Magic number | A number in the code with no explanation. | Replace the magic number 86400 with a constant called SECONDS_PER_DAY. | random number; where does that come from; hard coded number
hardcoded | Hard coded | A value written straight into the code that should be a setting. | The email address is hard coded. Move it to a setting. | written in the code; fixed in the code; cannot change it; baked in
deadcode | Dead code | Code that never runs anymore. | Delete the dead code, including the imports nobody uses. | unused code; leftover; not used anymore; old stuff
early | Early return | Leaving a function as soon as you know the answer, so the rest stays flat. | Use early returns instead of nested ifs. | too many ifs; nested code; pyramid of code; leave early
types | Types | Notes that say what kind of value goes where, so mistakes show before you run it. | Add types to this file and replace every any. | typescript; what kind of value; red underline; string or number
lint | Linter | A tool that points out likely mistakes and messy style. | Run the linter and fix the warnings without turning any rules off. | code checker; squiggly lines; warnings; style police
format | Formatter | A tool that fixes spacing and line breaks automatically. | Run the formatter on the files you changed, and only on those. | auto indent; prettier; fix the spacing; make it neat
debt | Technical debt | Shortcuts taken earlier that make every later change slower. | List the technical debt in this folder, worst first, and do not fix anything yet. | messy old code; shortcuts; hard to change; spaghetti; we will fix it later
separation | Separation of concerns | Each part has one job: fetching, calculating, or showing. | Separate the concerns: move the price math out of the component. | everything in one file; does too many things; split it up; one job each
abstraction | Abstraction | Hiding the details behind a simple name. Too early, it makes things worse. | Remove this abstraction. It is used once and makes the code harder to follow. | wrapper; too complicated; over engineered; hide the details
`,
  algorithms: `
algorithm | Algorithm | A fixed set of steps that solves a problem. | Explain the algorithm in plain words before you write it. | steps; recipe; how it works it out; method
sorting | Sorting | Putting things in order. | Sort by date, newest first, and by name when the dates are equal. | put in order; smallest to biggest; arrange; alphabetical
compare | Comparison | Checking two items against each other. | Write a comparison that treats upper and lower case as the same. | which is bigger; check two things; versus
swap | Swap | Two items trading places. | Animate the swap when two rows change places. | trade places; switch; exchange
pass | Iteration | One time around a loop. | Print the total after each iteration, so we can see where it goes wrong. | one round; each time; one pass; each loop
search | Linear search | Looking at every item, one by one, until you find it. | This does a linear search on every key press. Use a map to look it up instead. | check one by one; look through all; slow search; scan the list
binary | Binary search | Looking in the middle of a sorted list and throwing away half each time. | The list is sorted, so use a binary search. | cut in half; guess the middle; like a phone book; fast search
recursion | Recursion | A function that calls itself on a smaller piece. | Use recursion to go through the folders inside folders. | calls itself; function inside itself; loop in a loop; inception
bigo | Big O | How the work grows as the list grows. O(n) doubles when the list doubles. | What is the Big O of this function, and can we do better than O(n²)? | how slow it gets; o of n; scales badly; speed for big lists
quadratic | O(n²) | Work that grows with the square of the list: ten times the items, a hundred times the work. | This has a loop inside a loop, so it is O(n²). Rewrite it to be O(n). | loop inside a loop; gets really slow; slow with lots of data; freezes with big lists
hashmap | Hash map | A lookup table that finds things instantly by name. | Put the users in a hash map by id, so each lookup is instant. | dictionary; lookup table; find it instantly; key value
memo | Memoization | Remembering an answer so you never work it out twice. | Memoize the total so it is worked out only when the cart changes. | remember the answer; do not calculate again; save the result; cache it
bottleneck | Bottleneck | The one slow part that holds everything up. | Measure first, then find the bottleneck. Do not guess. | slowest part; what is slowing it down; stuck point; holds everything up
`,
}
