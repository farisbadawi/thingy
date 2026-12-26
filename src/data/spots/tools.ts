export default String.raw`
# regex
regexp: The whole line of odd signs at the top. It is a search pattern.
flag: The small letters g, i and m. They change how the search behaves.
matchx: mina@fern.shop, lit up because it fits the pattern.
literal: @. It means exactly that sign and nothing else.
charclass: [\w.], a list in square brackets. Any one of these will do.
quantifier: +. It means one or more of the thing before it.
groupx: The round bracket. It keeps a piece of the pattern together.
alternation: The upright line. It means or.
escapex: \. with the slash in front. It means a real dot.
anchor: ^. The match must begin at the start of the line.
boundary: \b, the edge of a word.
wildcardx: The dot. It fits any single letter.
greedy: + after the dot. It grabs as much text as it can.
lazy: +?. The question mark makes it stop as early as it can.
# terminal
prompt: shop %. The computer is ready and waits for you to type.
command: npm test, the thing you tell the computer to do.
argument: cart.js. It says which file to use.
flag: --verbose, an extra wish that starts with two dashes.
output: 12 passed, what the computer writes back.
cwd: /Users/mina/shop, the folder you are standing in.
exit: exit code 0. Zero means it worked.
env: SHOP_KEY=abc, a value set before the command.
pipe: The upright line. It hands the result to the next command.
package: date-fns, code written by someone else.
manager: npm, the tool that fetches that code.
process: The line saying that it is running. The program has not ended yet.
port: 3000, the door number on your computer.
localhost: http://localhost, the address of your own computer.
shell: The word zsh at the top. It is the program that reads what you type.
# editor
explorer: The list of files on the left.
tabx: The cart.js tab above the code.
gutterx: The narrow strip with the line numbers.
minimap: The tiny picture of the whole file on the right.
syntax: The colored words in the code.
squiggle: The wavy red line under withTx. Something is wrong there.
autocomplete: The small list that offers how to finish the word.
panel: The dark area at the bottom, where commands run.
extensionx: The button with blocks. It opens the add-ons.
gotodef: withTax. Press it in Try it and you jump to where it was made.
findreplace: The magnifying glass. It finds a word in every file.
ide: The whole window, with everything in one place.
statusbar: The thin strip at the very bottom.
# git
repo: The whole box. It holds the project and every version of it.
commit: One dot. It is one saved step.
branch: The name fix-cart. The line of dots under it is a separate copy to work on.
main: The name main, on the lower line. This is the real version.
head: The dot with the dashed ring. You are here.
merge: The Merge button. It brings the two lines back together.
conflict: The red box. Both sides changed the same line, so you have to choose.
rebase: The Rebase button. It moves your dots to the end of the main line.
remote: The GitHub box. It is the copy on the internet.
push: The Push button. It sends your steps to GitHub.
pull: The Pull button. It gets the newest steps from GitHub.
stage: cart.js, ready to commit. This file goes into the next saved step.
stash: The Stash button. It puts unfinished work aside.
revert: The Revert button. It undoes a step by adding a new one.
clone: The Clone button. It copies the whole project to your computer.
tagx: The label v1.0 on a dot.
# pr
prq: The title at the top. The whole page is one request to add a change.
diff: The block of code with red and green lines.
added: The green line with a plus.
removed: The red line with a minus.
hunk: The grey bar that says which lines you are looking at.
review: The row that shows whether the change was checked by tests and by a person.
commentx: The note Noor left on one line.
checks: 3 checks passed. The computer tested the change by itself.
approve: The Approve button.
reviewer: Noor, the person who has to look at it.
draft: The Ready button at the top. Before that, the change is only a draft.
squash: The Squash and merge button. All small steps become one.
issue: closes #84, the problem this change solves.
fork: from a fork. It comes from someone else's copy.
# files
root: shop, the folder that holds everything.
readme: README.md, the file people read first.
src: src, the folder with the code you write.
manifest: package.json, the project's list of facts.
lockfile: package-lock.json. It holds the exact version of every add-on.
deps: The text on the right, with the add-ons the project needs.
nodemodules: node_modules, the folder with all the code from others.
envfile: .env, the file with the secrets.
gitignore: .gitignore, the list of files that never get shared.
config: vite.config.js, the settings of one tool.
build: dist, the finished version made for visitors.
asset: assets, the folder with pictures and fonts.
path: The address of the file, above its content.
extension: .json, the end of the name. It says what kind of file it is.
testsdir: cart.test.js, a file that checks another file.
# devtools
inspect: The button with the arrow. Press it, then point at something on the page.
elementsp: The code of the page on the left.
computed: The list of sizes on the right. This is what the browser really uses.
consolep: The place where the page writes its messages.
sources: The place where you read the page's code files.
linebp: The marked number 3. The page pauses at this line.
networkp: The list of everything the page had to fetch.
waterfallx: The long bar. This picture took the most time.
throttling: The box that pretends your internet is slow.
preserve: The Preserve log box. The list stays when the page changes.
nocache: The Disable cache box. Everything is fetched again.
applicationp: The things this site saved in your browser.
devicebar: The small phone button. It shows the page at phone size.
lighthouse: The four scores from 0 to 100.
# github
repox: willow / bike-map. The owner, then the project.
visibilityx: The small label Public. Anyone can see it.
star: The Star button with 218. People press it to say they like this.
forkx: The Fork button with 14. It makes your own copy.
branchmenu: The box that says main. You switch versions here.
historyx: 42 commits. It opens the list of all saved steps.
codebtn: The web address you use to copy the project.
readmex: The text below the files, saying what this project is.
issuex: One problem that someone reported.
labelx: The small word bug. It sorts the problems.
discussionx: The questions people ask, without a bug to fix.
actionsx: The jobs that run by themselves after each change.
releasex: v1.4.0, a finished version with a number.
licensex: MIT. It says what others may do with the code.
contributors: The row of round letters. These people helped.
# config
envvar: PAYMENT_KEY. A name in capitals, with its value kept outside the code.
envfilex: The box named .env. It is only on your own disk.
envexample: .env.example. It shows which names are needed, without the real values.
ignorex: The switch that keeps the .env file from being shared.
apikeyx: The value test_8f2c41. Whoever has it can act as you.
hardcoded: GBP, typed straight into the code.
configfile: The box named config.ts. It is the same everywhere.
fallback: ?? 3000. Used when nobody gave a value.
flagx: The GIFT_CARDS switch. It turns a feature on without new code.
devenv: localhost:3000, the version only you can see.
prodenv: fern.shop, the version that real people use.
buildtime: The Build button. Some values are fixed at that moment.
runtimex: The Restart button. Other values are read when the app starts.
publicvar: PUBLIC_NAME. Everybody can see this one in the browser.
leakedx: The warning. The secret key has been shared with the world.
# automation
workflowx: The whole chain of boxes, from left to right.
triggerx: The first box. It starts everything.
webhookt: The note under the first box: the form app calls right away.
pollt: The note under the first box: it goes and looks every five minutes.
schedt: The note under the first box: it starts at a set time.
connectorx: Email app linked. The two apps are allowed to talk.
actionx: The Tell the team box. This is where something gets done.
filterx: The Has email? box. If the answer is no, it stops here.
branchp: The £500 up? box. Yes goes one way and no the other.
mapping: The To and Greeting lines. They say which answer goes where.
onerror: The If it fails buttons.
historya: The line about Ana. Every run is written down here.
testrun: The Test run button.
replay: The round arrow at the end of the line. It runs that one again.
`
