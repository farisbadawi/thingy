/** Things that go wrong. "## group", then "### id | title | patterns split by ;;" then one line of meaning,
 *  "- " likely causes (most likely first), "> " what to tell your agent, "@ " the word to read more about.
 *  In patterns, (groups) can be used in the title, meaning and sentence as {1}, {2}. */
export default String.raw`
## Errors in the browser
### undefinedprop | Something is empty that should not be | cannot read propert(?:y|ies) of (undefined|null)(?: \(reading '([^']+)'\))? ;; (undefined|null) is not an object \(evaluating '([^']+)'\)
The code tried to read {2|a value} from something that does not exist yet. Usually the data had not arrived, or its shape was different.
- The data is still loading when the page first draws
- The server sent a different shape, or an empty answer
- A name is misspelled somewhere
> This crashes with "cannot read {2|a property} of {1|undefined}". Find where that value comes from and why it can be empty. Show a loading state until it exists. Do not just hide the error with a question mark.
@ errors/undefinedx
### notfunction | That is not a function | ([\w.$\[\]']+) is not a function
The code tried to run {1|something} like a function, but it is something else, often a missing import or a misspelled name.
- Wrong import: default instead of named, or the other way around
- The value is empty or a list when this runs
- The library changed in a newer version
> {1|A call} is not a function. Print what it really is at that moment, check the import and the installed version, then fix the cause.
@ program/function
### notdefined | A name nobody knows | ([\w$]+) is not defined ;; can't find variable: ([\w$]+)
The code uses the name {1|x}, but nothing with that name exists at that place.
- A missing import
- A spelling mistake, or wrong capital letters
- Browser code running on the server: window and document do not exist there
> "{1|x} is not defined". Find where it should come from: a missing import, a spelling mistake, or browser code that runs on the server.
@ program/variable
### mapfn | The list is not a list | \.map is not a function ;; \.(?:filter|forEach|reduce) is not a function
The code expected a list, but got something else, often an error message from the server or an object with the list inside.
- The server answered with an error object
- The list sits one level deeper, for example in data.items
- It is empty until the data loads
> The value is not an array when .map runs. Log the real response, use the right field, and start with an empty array.
@ structures/array
### cors | The browser blocked the request (CORS) | blocked by cors policy ;; no 'access-control-allow-origin' ;; cross-origin request blocked ;; \bcors\b
A web page may only call another site if that site says so. The server did not give permission to your address. The fix is on the server, not in the page.
- The server does not list your site's address
- The server crashed, so its answer has no permission header
- You are calling a service that is meant to be called from a server
> The API call is blocked by CORS. Allow exactly our site's address on the server, including localhost for development. If it is not our server, call it from our backend instead. Do not turn CORS off for everyone.
@ attacks/cors
### failedfetch | The request never arrived | failed to fetch ;; networkerror when attempting ;; load failed ;; net::err_
The page asked a server for something and got no answer at all. Not even an error page.
- The server is not running, or the address is wrong
- The page is https but the address is http
- An ad blocker, a VPN, or no internet
> The request fails before any answer. Check in the network tab: the exact address, if the server is running, and if https and http are mixed.
@ api/endpoint
### hydration | The server and the browser disagree (hydration mismatch) | hydration ;; did not match\. server ;; text content does(?: not|n't) match
The server sent one version of the page and the browser drew a different one. The page may flicker or lose clicks.
- Dates, random numbers or the window size used while drawing
- A browser extension changed the page
- Wrong HTML nesting, such as a div inside a paragraph
> Fix this hydration mismatch. Find what differs between server and browser: dates, random values, window, localStorage or invalid nesting. Move that part to run after the page loads.
### tooManyRenders | It redraws forever | too many re-renders ;; maximum update depth exceeded
A React component changes its own state while drawing, which makes it draw again, without end.
- onClick={save()} instead of onClick={save}
- An effect that sets something it also depends on
- A new object or list made on every draw
> Infinite re-render. Find the state update that runs during render or in an effect that depends on its own result, and fix that. Show me which one it was.
@ component/render
### hooks | Hooks in the wrong place | invalid hook call ;; rendered (?:more|fewer) hooks ;; hooks can only be called
React functions that start with "use" must run in the same order every time, at the top of a component.
- A hook inside an if, a loop, or after an early return
- Two copies of React installed
- A hook called from a normal function
> Fix the hook order: move every hook to the top of the component, before any early return. If that is fine already, check for two copies of React.
@ component/usestate
### keyprop | The list items need a key | unique "key" prop ;; each child in a list
React wants a steady name tag on each item in a list, to know which one changed. Without it, items can mix up.
- No key on the outer element
- The position in the list used as a key while items move
> Give each list item a stable key from its own id, not from its position.
@ component/keyprop
### csp | Blocked by the site's own safety rules | content security policy ;; refused to (?:load|execute|connect|apply)
The site has a list of places it may load things from, and this one is not on it.
- A new script, font or image host was never added
- Code written directly into the page
> A Content Security Policy blocks this. Add only the exact host it needs to the right rule. Do not switch the policy off.
### mixedcontent | Mixed content | mixed content
A secure page (https) tried to load something over an insecure address (http), so the browser stopped it.
- An old link that starts with http
> Change that address to https. If the other side has no https, load it through our server.
@ request/https
### quota | Browser storage is full | quotaexceedederror ;; exceeded the quota
The page keeps too much in the browser. localStorage holds about 5 MB per site.
- Images or long lists saved in localStorage
> localStorage is full. Store less there, move large data to IndexedDB or the server, and handle the error so nothing is lost.
@ browser/localstorage
### jsonparse | That was not JSON | unexpected token '?<'? ;; is not valid json ;; unexpected end of json ;; json\.parse
The code expected data, but got something else. If it starts with "<", the server sent a web page, usually an error page.
- The address is wrong, so you got the 404 page
- You are not signed in and got the sign in page
- The server crashed halfway
> The response is not JSON. Show me the status code and the first 200 characters, then fix the address or the server error. Check the status before parsing.
@ api/json
### unexpectedtoken | A typing mistake in the code | syntaxerror ;; unexpected token ;; unexpected identifier ;; missing \) after ;; unterminated string
The code is not written correctly, so nothing in that file runs. Often one missing bracket, comma or quote.
- A bracket or quote opened and never closed
- Half of an edit is missing
- Modern code running in an old version
> Syntax error. Fix only that spot, then run the formatter on the file to make sure every bracket closes.
@ errors/linenum
### chunk | An old tab after an update | loading chunk .* failed ;; failed to fetch dynamically imported module ;; importing a module script failed
The site was updated while this tab was open, so it asks for files that are gone. Refreshing fixes it for one person.
- A new version was published
> After a deploy, open tabs fail to load old files. Catch that error and offer a reload, and keep old files on the server for a while.
@ speed/bundle

## Answers from a server
### e400 | 400: the request was wrong | \b400\b ;; bad request
The server understood that you asked something, but the data you sent is missing something or has the wrong shape.
- A required field is missing
- Text where a number should be
- The body was not sent as JSON
> The API returns 400. Show me the exact body we send and compare it with what the docs require, field by field.
@ codes/badreq
### e401 | 401: the server does not know who you are | \b401\b ;; unauthorized ;; invalid api key ;; incorrect api key ;; invalid token ;; authentication (?:failed|required)
You are not signed in, or the key is missing, wrong or expired.
- The key is not loaded from the .env file
- A space or line break was copied with the key
- The session or token has expired
> We get a 401. Check that the key is really loaded and sent in the right header, without ever printing it. Then check if it has expired.
@ login/authn
### e403 | 403: known, but not allowed | \b403\b ;; forbidden ;; permission denied for ;; access denied
The server knows who you are and still says no.
- Your account or key lacks that permission
- A rule in the database or storage blocks it
- A firewall thinks you are a bot
> We get a 403. Find which rule says no: role, key scope, row level security or storage policy. Tell me the smallest permission that fixes it.
@ permissions/denied
### e404 | 404: nothing lives at that address | \b404\b ;; page not found
The server works, but there is nothing at that address.
- A typo, or the page moved
- The server does not send all addresses to your single page app
- The item was deleted
> This address gives a 404. Check that the route exists and is deployed. If only a refresh breaks it, the host must send every path to index.html.
@ codes/notfoundc
### e405 | 405: wrong method | \b405\b ;; method not allowed
The address exists, but not for this kind of request, for example POST where only GET is allowed.
- GET instead of POST
- A redirect turned your POST into a GET
> 405: we use the wrong method for this endpoint. Check the docs and our route, and look for a redirect in between.
@ api/method
### e409 | 409: conflict | \b409\b ;; duplicate key value ;; unique constraint ;; already exists
You tried to create something that already exists, or someone else changed it first.
- That email or name is taken
- The same form was sent twice
> We hit a unique rule. Show a friendly message that says what is taken, and stop the form from being sent twice.
@ tables/uniquex
### e413 | 413: too big | \b413\b ;; payload too large ;; request entity too large
What you sent is larger than the server accepts.
- A large image or file
> The upload is over the size limit. Tell me the limit at each step (host, proxy, app), shrink images before sending, and show a clear message.
### e422 | 422: the data makes no sense | \b422\b ;; unprocessable
The shape is right but a value is not, such as an end date before the start.
- A value breaks a rule
> The API returns 422. Read the details in the response, show which field is wrong and why, next to that field.
@ backend/validate
### e429 | 429: too many requests | \b429\b ;; too many requests ;; rate limit ;; quota exceeded
You asked more often than allowed. Wait and slow down.
- A loop that calls again and again
- No waiting after a failure
- The free plan is used up
> We hit a rate limit. First check that nothing calls in a loop. Then wait as long as the Retry-After header says, try again with growing pauses, and cache repeated answers.
@ api/ratelimit
### e500 | 500: the server crashed | \b500\b ;; internal server error
Something broke in the server's code. The real reason is in the server's log, not on your screen.
- A missing setting on the live server
- An unexpected empty value
- The database cannot be reached
> The server returns 500. Read the server log for that moment, tell me the real error and the line, then fix the cause. If it works locally, compare the environment variables.
@ monitoring/log
### e502 | 502 or 503: nobody is home | \b50[23]\b ;; bad gateway ;; service unavailable
The front door works, but the app behind it is down, starting, or overloaded.
- The app crashed on start
- It listens on a different port than the host expects
- Too much traffic, or a deploy in progress
> We get a 502 or 503. Check if the app starts, read its first log lines, and make sure it listens on the port the host gives it.
@ monitoring/health
### e504 | 504: it took too long | \b504\b ;; gateway time-?out ;; function (?:invocation )?timed? ?out ;; task timed out
The server started working, but did not finish before the time limit.
- A slow database query
- Waiting for another service
- Work that should happen in the background
> This request times out. Find the slow step with timings. Make it faster, or move it to a background job and show progress.
@ jobs/timeoutj

## Errors in the terminal
### command | The computer does not know that command | command not found: ?(\S+)? ;; (\S+): command not found ;; is not recognized as an internal
The program {1|you typed} is not installed, or the terminal does not know where it is.
- It is not installed
- You need to open a new terminal after installing
- A typo
> "{1|That command}" is not found. Check if it is installed and on the PATH. Tell me the exact install command for my system before running it.
@ terminal/command
### modulenotfound | A missing package | cannot find module '([^']+)' ;; module not found: (?:error: )?can't resolve '([^']+)' ;; no module named '?([\w.]+)'? ;; modulenotfounderror
The code needs {1|a package or file} and it is not there.
- Packages were never installed after downloading the project
- The path or the capital letters are wrong
- Python: the wrong virtual environment is active
> Cannot find {1|a module}. If it is a package, check that it is in the manifest and install it. If it is our file, fix the path and the capital letters.
@ terminal/package
### eaddrinuse | Something already uses that port | eaddrinuse.*?(\d{4,5})? ;; port (\d+) is (?:already )?in use ;; address already in use
Two programs want the same door. Usually an older copy of your own app is still running.
- An earlier run is still open in another window
> Port {1|3000} is in use. Show me which program uses it. If it is an old copy of this app, stop it, otherwise use another port.
@ terminal/port
### econnrefused | Nobody answers at that address | econnrefused ;; connection refused
The computer is there, but no program listens at that port.
- The database or server is not started
- Wrong port
- In a container, localhost means the container itself
> Connection refused. Check that the service is running and on which port. If we use containers, use the service name instead of localhost.
@ terminal/localhost
### enotfound | That name does not exist | enotfound ;; getaddrinfo ;; err_name_not_resolved ;; could not resolve host
The name could not be turned into an address. It is spelled wrong, or there is no internet.
- A typo in the address
- An empty setting, so the address is half there
- No internet, or a new domain that is not known everywhere yet
> The host name cannot be found. Print the full address we use and check the environment variable that builds it.
@ request/dns
### enoent | That file is not there | enoent ;; no such file or directory
The program looked for a file or folder and it does not exist at that place.
- You are in a different folder than you think
- The file name differs by one capital letter
- It should have been created by an earlier step
> File not found. Print the full path it looks for and the current folder, then fix the path. Do not create an empty file to silence it.
@ terminal/cwd
### eacces | You are not allowed to touch that | eacces ;; eperm ;; permission denied(?! for)
Your user may not read, write or run that file.
- The file belongs to the system
- A script is not marked as runnable
> Permission denied. Tell me which file and who owns it. Do not use sudo or open permissions for everyone. Find the proper fix.
@ terminal/shell
### npmpeer | Two packages do not get along | eresolve ;; peer dep ;; conflicting peer dependency
One package needs a version of another that you do not have.
- A new major version of React or another base package
- An old library that is no longer updated
> Peer dependency conflict. Tell me which two packages disagree and which versions work together. Do not use force or legacy-peer-deps without telling me the risk.
@ files/deps
### nodeversion | Wrong Node version | unsupported engine ;; requires node ;; ebadengine ;; err_ossl_evp
The project needs a different version of Node than the one installed.
- A new project on an old Node, or the other way around
> The Node version does not fit. Tell me which one the project needs, add an .nvmrc file, and show me the command to switch.
### tserror | TypeScript says the types do not match | is not assignable to ;; property '([^']+)' does not exist on type ;; \bts\d{4}\b ;; object is possibly '?(?:undefined|null)
TypeScript checks the code before it runs. It found a value that may not be what the code expects.
- A value can be empty and the code ignores that
- A field name is wrong
- The type is out of date
> Fix this type error at its cause. Do not use any, a cast or ts-ignore. If the value can be empty, handle that case.
@ types/typeerror
### indentation | Wrong spaces (Python) | indentationerror ;; unexpected indent ;; taberror
In Python, the spaces at the start of a line have meaning. Some do not line up.
- Tabs and spaces mixed
> Indentation error. Use four spaces everywhere in this file and run the formatter.
### keyerror | A missing name in a dictionary (Python) | keyerror: '?([^'\n]+)'?
The code asked for {1|a name} and it is not in the data.
- The data has no such field, or a different spelling
> KeyError: {1|a key}. Print the keys that are really there, use the right one, and handle data without it.
@ structures/key
### nonetype | Nothing where something should be (Python) | 'nonetype' object
A function gave back nothing (None) and the code used it as if it were a real value.
- Nothing was found
- The function has no return
> Something is None here. Find which call returned it and why, and handle the not found case.
@ tables/nullx
### oom | Out of memory | heap out of memory ;; oomkilled ;; killed: 9 ;; memoryerror ;; exit code 137
The program needed more memory than it was given, so it was stopped.
- Loading a huge file at once
- A list that only grows (a memory leak)
- The server is too small for the build
> It runs out of memory. Find what grows. Process data in pieces instead of loading it all. Raise the limit only if the need is real.
@ computer/ram
### ssl | The certificate is not trusted | certificate has expired ;; self.signed certificate ;; unable to verify ;; err_cert ;; ssl(?:error| handshake)
The secure connection could not be checked.
- The certificate expired
- It is made for another name
- Your computer's clock is wrong
> Certificate problem. Tell me which name and which date is wrong and renew it. Never switch certificate checks off.
@ request/certificate
### buildfails | It works here, but the build fails | build failed ;; failed to compile ;; command "?(?:npm|yarn|pnpm) run build"? exited
The version for the live site could not be made. The first error in the log matters, the rest often follow from it.
- Capital letters in file names: Linux cares, your Mac does not
- A setting that exists only on your computer
- Warnings are treated as errors
> The build fails on the server. Read the first error in the log, run the same build command locally, and compare Node version, environment variables and file name capitals.
@ deploy/buildx

## Git
### gitconflict | Two changes to the same lines | conflict \(content\) ;; automatic merge failed ;; <<<<<<< ;; merge conflict
You and someone else changed the same lines, and Git cannot choose.
- Both branches edited the same place
> Resolve this merge conflict. Explain in one sentence what each side wanted, keep both intentions, then run the tests. Ask me if they really contradict.
@ git/conflict
### gitrejected | Someone pushed before you | \[rejected\] ;; non-fast-forward ;; updates were rejected ;; fetch first
The shared copy has newer changes that you do not have yet.
- Someone else pushed, or you did from another computer
> The push was rejected. Pull the new changes first, solve conflicts, run the tests, then push. Do not force push.
@ git/push
### gitdetached | You are not on a branch | detached head
You are looking at an old version. New commits made here can get lost.
- You opened a commit or a tag directly
> I am on a detached HEAD. If I have changes here, put them on a new branch first, then take me back to main.
@ git/head
### gitauth | GitHub does not let you in | permission denied \(publickey\) ;; authentication failed for ;; support for password authentication was removed
GitHub does not accept a password in the terminal. It wants a key or a token.
- No SSH key added to your account
> GitHub refuses my login. Check whether the project uses https or SSH, then walk me through signing in with the GitHub CLI. Never put a token in a file of the project.
### secretpushed | You pushed a password or key | secret scanning ;; push protection ;; leaked (?:key|secret|token) ;; pushed my (?:api )?key
Anyone who saw it may have copied it. Deleting the file is not enough, because Git remembers.
- The .env file was not in .gitignore
> I leaked a key. First tell me where to cancel it and make a new one. Then remove it from the code, add the file to .gitignore, and tell me if cleaning the history is worth it.
@ attacks/leak

## Database
### dbrelation | That table does not exist | relation "([^"]+)" does not exist ;; no such table:? ?(\w+)? ;; table '([^']+)' doesn't exist
The code asks for the table {1|x}, but this database does not have it.
- The migrations were not run on this database
- You are connected to the wrong database
> Table {1|x} is missing. Check which database we are connected to and which migrations have run there. Show me before you run anything on live data.
@ tables/migration
### dbforeign | It points to something that is not there | foreign key constraint
A row refers to another row that does not exist, or you try to delete something others still point to.
- Things are saved in the wrong order
- The item is still in use
> Foreign key error. Tell me which row points where. Save the parent first. For deletes, ask me if the children should go too or keep an empty link.
@ tables/foreign
### dbpool | Too many connections | too many connections ;; remaining connection slots ;; connection pool ;; timed out fetching a new connection
Every open connection takes a place, and they are all taken.
- Serverless functions that each open their own
- Connections that are never closed
> The database runs out of connections. Use one shared pool with a limit, use the pooled address for serverless, and find code that opens connections in a loop.
### rlsempty | No rows, but they exist | row.level security ;; returns empty array supabase ;; violates row-level
A safety rule hides rows from you, without an error message.
- Row level security is on and no rule lets you read
- You are not signed in when the query runs
> The query returns nothing although rows exist. Check the row level security rules for this table and whether the user is signed in at that moment. Do not switch the rules off.
@ permissions/rls
### deadlock | Two jobs wait for each other | deadlock
Each one holds something the other needs, so neither can go on.
- Two places lock the same tables in a different order
> Deadlock. Find the two transactions, make them take locks in the same order, keep them short, and try again on failure.
@ query/transaction

## It looks wrong
### centered | It is not in the middle | not cent(?:er|re)d ;; off cent(?:er|re) ;; won't cent(?:er|re) ;; not in the middle
The box around it decides where it sits. Often the box is not as tall or as wide as you think.
- The parent is only as tall as its content
- Hidden extra space on one side
> Center {?this} both ways inside its parent with flexbox. Check that the parent has the full height and that no margin pushes it off center.
@ flex/centered
### shifts | Things jump while the page loads | jumps? (?:around|when|while) ;; layout shift ;; content moves ;; page jumps
Something arrives late and pushes everything else down. Its name is layout shift.
- Images without a width and height
- A font that swaps late
- A banner or ad that appears on top
> The page has layout shift while loading. Give images and embeds a fixed aspect ratio, reserve space for late content, and get CLS under 0.1.
@ speed/cls
### sideways | The phone scrolls sideways | scrolls? (?:sideways|horizontally) ;; horizontal scroll ;; white space on the right ;; too wide on (?:my )?phone
One thing is wider than the screen and stretches the whole page.
- A fixed width in pixels
- A long word, link or table
- An image without a maximum width
> The page scrolls sideways at 390px. Find the one element that is wider than the screen and fix it. Do not hide it with overflow hidden on the body.
@ grid/overflow
### stylesmissing | It looks like plain text from 1995 | no styl(?:e|ing) ;; css (?:is )?not (?:loading|working|applied) ;; looks unstyled ;; styles (?:are )?missing
The page is there, but its style file did not load or does not match.
- The path to the CSS is wrong after publishing in a subfolder
- An old copy is cached
- Tailwind does not look in that folder
> The styles do not load. Check the network tab for the CSS file, the base path of the site, and the content setting if we use Tailwind.
@ browser/css
### cached | My change does not show up | (?:change|update)s? (?:does not|doesn't|do not|don't|not) (?:show|appear|work) ;; still (?:see|shows?) the old ;; old version
You look at a saved old copy, or the new version never went live.
- The browser cache
- The deploy failed or went somewhere else
- You edited a file that is not used
> My change is not visible. Check in this order: was the right file changed, did the build succeed, is the new version live, is something cached. Tell me which one it was.
@ caching/hardref
### behind | It is hidden behind something | behind (?:the|another|other) ;; hidden behind ;; z-?index ;; covered by
Things are stacked like paper. A high number only counts inside its own pile.
- A parent starts its own pile (stacking context)
- A parent cuts off what sticks out
> {?The menu} is hidden behind {?the header}. Find which parent creates the stacking context or clips it. Do not just raise the z-index to 9999.
@ overlays/zindex
### blurry | It looks blurry | blurry ;; pixelated ;; fuzzy (?:image|logo|text)
The picture has fewer dots than the screen shows, or it is being stretched.
- A small image shown large
- No version for sharp screens
- An element moved by half a pixel
> {?The logo} is blurry on a sharp screen. Use SVG for logos and icons, and photos at twice the shown size.
@ formats/resolution
### darkbroken | Unreadable in dark mode | dark mode (?:is )?(?:broken|wrong|unreadable|looks) ;; can't read .* dark ;; white text on white
Some colors change with the theme and some are fixed.
- Text or background written as a fixed color
> In dark mode some text cannot be read. Find every fixed color, replace it with a theme token, and check contrast in both themes.
@ system/theme
### fontwrong | The font is wrong | wrong font ;; font (?:is )?not (?:loading|working|showing) ;; font (?:flash|changes)
The font file did not arrive, so the browser used a spare one.
- Wrong path or name
- That weight was never loaded
- It loads late and swaps
> The font does not load. Check the file, the family name and the weights we use. Preload the main one and pick a fallback with similar widths.
@ type/typeface
### squished | Pictures are stretched | squi?shed ;; stretched ;; distorted image ;; image .* weird
The box has another shape than the picture.
- Width and height are both forced
> Images are stretched. Keep their proportions with object-fit cover, and set where the crop should be centered.
@ media/ratio
### textcut | Text is cut off or spills out | text (?:is )?(?:cut|cutting) off ;; text overflow ;; spills? out ;; doesn't fit
The box has a fixed size and the text needs more room.
- A fixed height
- One very long word
- A longer language or a larger text setting
> Text does not fit in {?the button}. Remove the fixed height, let it wrap, and test with text twice as long and with 200 percent zoom.
@ cards/truncate

## It acts wrong
### clicknothing | I click and nothing happens | (?:click|press|tap).*(?:nothing happens|does nothing|not work|doesn't work|no response) ;; button (?:is )?(?:broken|dead|does nothing|not working|doesn't work)
Either the click never arrives, or the code behind it fails quietly.
- An error in the console stops the code
- Something invisible lies on top of the button
- The action was never connected
> Clicking {?Save} does nothing. Look at the console and the network tab while clicking, check if something covers the button, then fix the cause and show an error to the user when it fails.
@ browser/event
### twice | It happens twice | (?:happens|runs|sent|created|charged|fires|submits?|called) twice ;; duplicate (?:order|entr|row|request|email)s? ;; double (?:click|submit|charge)
The same action runs two times.
- The button can be pressed again while it works
- In development, React runs effects twice on purpose
- A failed try is repeated without a check
> {?The order} is created twice. Disable the button while it works, and make the server treat the same request id as one. Tell me if it is only React's strict mode in development.
@ payments/idempotency
### refreshlost | It is gone after a refresh | (?:gone|lost|disappears?|resets?) (?:after|when|on) (?:i |a |the )?(?:refresh|reload) ;; not saved ;; doesn't save ;; forgets
It lived only in the page's memory and was never stored.
- Never written to storage or a database
- Saving failed silently
> {?My list} disappears after a refresh. Tell me where it is kept now. Save it in {?the database} and load it at start.
@ state/persist
### refresh404 | It works, until I refresh | (?:404|error|blank) (?:after|when|on) (?:i |a |the )?(?:refresh|reload) ;; refresh(?:ing)? (?:gives|shows|causes)
The address exists only inside the app. The server does not know it.
- The host needs a rule that sends every address to the app
> Refreshing a page inside the app gives an error. Add a fallback on the host that serves index.html for every path, and tell me which file sets it.
@ render/spa
### whitescreen | A blank white page | white screen ;; blank (?:page|screen) ;; nothing (?:shows|loads|appears) ;; empty page
The app crashed before it could draw anything. The reason is in the console.
- One error with nothing to catch it
- Wrong base path, so the script is not found
- A missing environment variable
> The page is blank. Read the first error in the console and the network tab, fix the cause, and add an error boundary so one crash never blanks the whole page.
@ errors/crash
### localonly | It works for me, but not live | works (?:on my|locally|on local|in dev).*(?:not|but|fail) ;; (?:broken|not work\w*) (?:in production|when deployed|after deploy|live)
Your computer and the server differ in something: a setting, a version or a file.
- Environment variables are missing on the server
- An address still says localhost
- Capital letters in file names
> It works locally but not live. Compare environment variables, addresses with localhost, Node version and file name capitals. Give me a list of differences.
@ containers/mymachine
### flicker | It flickers or flashes | flicker ;; flash(?:es|ing) ;; blink
Something is drawn, removed and drawn again.
- A loading state shown for a split second
- The theme is set after the page is drawn
- A state that changes back and forth
> {?The page} flickers. Find what is drawn twice. Show a loading state only after 200ms, set the theme before the first paint, and keep old content until new content is ready.
@ states/skeleton
### stale | It shows old information | (?:shows?|displays?) old (?:data|info) ;; doesn't update ;; not updating ;; have to refresh ;; out of date
The page keeps its own copy and nobody told it that the real one changed.
- A saved copy (cache) that is not cleared
- The list is not loaded again after a change
> {?The list} does not update after a change. Find which copy is stale. After saving, refresh exactly that data and show the change at once.
@ state/stale
### backbutton | The Back button does something odd | back button ;; go(?:es|ing)? back
Screens change without the address changing, so the browser does not know them.
- Popups and tabs that are not in the address
- The scroll position is not kept
> Back does not do what people expect. Give each screen its own address, let Back close {?the popup}, and return to the same scroll position.
@ nav/backtop
### loggedout | I keep getting signed out | (?:logged|signed|logs|signs|kicked) (?:me )?out ;; keep(?:s)? logging ;; session (?:expired|lost)
The proof that you are signed in is lost or not sent along.
- The cookie does not fit the address or needs https
- The session is short and is never renewed
> I get signed out {?after a refresh}. Check the cookie settings (domain, secure, same site, lifetime) and whether the session is renewed.
@ login/session
### emailspam | My emails land in spam | (?:goes?|lands?|going|end) (?:to|in|up in) spam ;; emails? (?:not|never) (?:arriv|deliver|sent|received) ;; spam folder
Mail services want proof that you may send for that address.
- SPF, DKIM or DMARC records are missing
- A new domain with no history
> Our emails land in spam. Check SPF, DKIM and DMARC for our domain and give me the exact records to add. Then check the text for spam triggers.
@ email/spf
### timezone | The date is off by one day or a few hours | (?:date|time|day) (?:is )?(?:off|wrong) ;; off by one day ;; wrong (?:date|time|day) ;; time ?zone
Computers keep time for the whole world and show it for your place. Somewhere the change is missing or done twice.
- A date without a time zone is read as midnight in London
- The server is in another zone
> Dates are off by {?one day}. Store moments in UTC, show them in the visitor's time zone, and keep plain dates such as birthdays as text without a time.
@ values/timezone
### mobileonly | It works on my computer but not on my phone | (?:not|doesn't|broken|weird) (?:work )?on (?:my |the )?(?:phone|mobile|iphone|android|safari) ;; only on (?:iphone|safari|mobile|android)
Phones have small screens, no mouse, and often another browser engine.
- It depends on hover
- 100vh is taller than the visible screen on phones
- Something Safari does differently
> {?The menu} is broken on {?iPhone Safari}. Test at 390px with touch. Check hover-only actions, 100vh, safe areas and features Safari lacks.
@ grid/viewport
### inputzoom | The phone zooms in when I tap a field | zooms? (?:in )?(?:when|on|if)
iPhones zoom into fields with text smaller than 16 pixels.
- The field's text is too small
> iPhone zooms in when tapping an input. Make the text in all fields at least 16px. Do not block zooming.
@ forms/input

## It is slow
### slowload | It takes long to open | (?:slow|takes (?:so |too )?long|ages|forever) (?:to )?(?:load|open|start) ;; loads? slow ;; slow (?:site|page|website|app)
Too much has to arrive before anything can be shown.
- Huge pictures
- One large bundle of code for everything
- The server thinks for a long time first
> The first load is slow. Measure LCP, total size and server time. Fix the largest of the three first, then measure again.
@ speed/lcp
### laggy | It stutters | lagg?y? ;; \blag\b ;; stutter ;; chopp?y ;; janky ;; not smooth ;; freez(?:es|ing) ;; hangs
The computer has about 16 thousandths of a second per picture, and something takes longer.
- Animating width, height or position instead of transform
- Drawing a list with thousands of rows
- Heavy work on every scroll or key press
> {?Scrolling} stutters. Record a performance profile, find the long tasks, animate only transform and opacity, and draw only the rows on screen.
@ easing/jank
### slowquery | The database is slow | slow quer(?:y|ies) ;; database (?:is )?slow ;; query (?:takes|is slow)
It reads far more than it needs.
- No index on the searched column
- One query per row instead of one for all
> This query is slow. Show me its plan, check for a missing index and for one query per row, and give me the time before and after.
@ query/nplus1
### slowtyping | Typing feels slow | typing (?:is|feels) (?:slow|laggy|delayed) ;; (?:input|keyboard) (?:lag|delay) ;; slow (?:when|while) (?:i )?typ
Every letter makes the page do too much work.
- The whole page redraws on each key
- A search runs on each key
> Typing lags in {?the search box}. Keep the text local to the field, wait 200ms before searching, and stop the rest of the page from re-rendering.
@ async/debounce
### coldslow | Slow only the first time | (?:slow|long) (?:the )?first (?:time|request|visit) ;; cold start ;; wakes? up
The server went to sleep and has to wake up.
- A free host that sleeps
- A serverless function starting fresh
> The first request after a pause is slow. Measure the cold start, shrink what loads at the start, and tell me what keeping it awake costs.
@ cloud/coldstart

## Your AI agent
### agentbroke | It fixed one thing and broke another | (?:broke|breaks) (?:something|everything|other|another) ;; fix(?:ed|es)? .* (?:broke|breaks) ;; keeps breaking
It changed code that other parts use, and nothing checked them.
- No tests
- The request was too wide
> Your last change broke {?the menu}. Undo it. Write a test for what must keep working, then fix the first problem again with the smallest change.
@ testing/regression
### agentlies | It says done, but it is not | says? (?:it'?s |it is |its )?(?:done|fixed|works?|working) ;; still (?:broken|not (?:fixed|working)|doesn't work) ;; claims?
It never checked. It only expects that it works.
- No way to run or see the result
- You did not ask for proof
> It is not fixed. Do not tell me it should work. Run it, show me the output or a screenshot, and only then say it is done.
@ evals/testset
### agentloop | It tries the same thing again and again | (?:going|goes) in circles ;; same (?:thing|mistake|error) (?:again|over) ;; keeps (?:trying|failing|doing) ;; stuck in a loop
It guesses, and old guesses fill its memory.
- The cause was never found
- The conversation is very long
> Stop. List what you tried and what each try proved. Name three possible causes and test the cheapest first, without changing code.
@ coding/compaction
### agentforgets | It forgets what I said | forg[eo]t(?:s|ten)? (?:what|my|the|everything) ;; ignor(?:es|ing) my ;; doesn't remember ;; doesn't listen
Its memory is limited. Old messages get shortened or dropped.
- A very long conversation
- Rules said once in the chat, not written down
> Write the rules I gave you into the project's instruction file, short and clear. Then make a handoff note, so I can start a fresh chat.
@ llm/context
### agenttoomuch | It changed far more than I asked | (?:changed|changes|did|does|adds?|added) (?:too much|more than|everything|stuff|things) ;; didn't ask ;; rewrote
Your request left room, and it filled it.
- No limits in the request
> You changed more than I asked. Undo everything except {?the button color}. From now on, change only what I name and list other ideas instead of doing them.
@ plan/creep
### agentinvents | It uses things that do not exist | (?:made|makes|making) (?:it |things |stuff )?up ;; does(?: not|n't) exist ;; hallucinat ;; invent(?:s|ed)
It wrote something that sounds right. This is called hallucination.
- The library is newer than what it learned
- It had no documentation
> {?That function} does not exist. Look at the installed version and its real documentation, then rewrite this using only what is there, with a link.
@ llm/hallucination
### agentexpensive | It uses too many tokens | (?:too many|so many|uses|burn\w*|wast\w*) tokens ;; (?:hit|reached) (?:my |the )?limit ;; expensive ;; usage limit
Everything in the conversation is read again with every message. Long chats and large files cost the most.
- One endless chat for many tasks
- Reading whole files and printing long logs
> Work with fewer tokens: search before opening files, read only the parts you need, print only failures, and keep answers short. Start a new chat for each new task.
@ tokens/inputtokens
`
