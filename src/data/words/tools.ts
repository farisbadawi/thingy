export default {
  terminal: `
prompt | Prompt | The bit of text that shows the terminal is ready for you. | My prompt shows the wrong folder. Which command takes me to the project? | dollar sign; percent sign; where you type; blinking line
command | Command | An instruction you type and run with Enter. | Give me the exact command to start the project, one per line. | thing you type; the code line; what to run; instruction
argument | Argument | What the command should act on, such as a file name. | Run the tests with cart.test.js as the argument, not the whole suite. | word after the command; the file name; input
flag | Flag | An option that changes how a command behaves. It starts with a dash. | Add the flag that shows more detail and run it again. | dash thing; the minus letters; option; double dash
output | Output | What the command prints back. | Here is the output of the build. What failed first? | what it says; the text that comes back; result; the log
cwd | Working directory | The folder the terminal is in right now. | Check that the working directory is the project root before you install anything. | current folder; where am i; which folder; wrong folder
exit | Exit code | A number a command leaves behind. 0 means it worked. | The build ends with exit code 1. Find the first real error above it. | exit code 1; failed with; code 0; did it work
env | Environment variable | A setting kept outside the code, such as a key or an address. | Read the API key from an environment variable, never from the code. | secret setting; .env thing; hidden config; key not in the code
pipe | Pipe | A vertical bar that feeds one command's output into the next. | Pipe the log into grep and show only the lines with error. | the straight line; bar between commands; send it to the next one
package | Package | Code someone else wrote that you can install. | Install the date-fns package and use it instead of our own date code. | library; plugin; npm thing; add on; module to download
manager | Package manager | The tool that installs packages and keeps their versions: npm, pip, brew. | Use pnpm as the package manager in this project, not npm. | npm; pip; installer; the thing that installs stuff
process | Process | A program that is running right now. | Find the process that is using port 3000 and tell me what it is before you stop it. | running program; still running; stuck program; kill it
port | Port | A numbered door on a computer. Your local site is usually behind 3000 or 5173. | Port 3000 is taken. Start the site on 3001 instead. | localhost 3000; number after the colon; port already in use; address in use
localhost | Localhost | Your own computer, as seen by your own browser. | It works on localhost but not on the live site. What is different? | my own computer; only i can see it; local version; 127.0.0.1
shell | Shell | The program inside the terminal that reads your commands: zsh, bash, PowerShell. | I am using zsh on a Mac. Give me the command for that shell. | bash; zsh; command line; powershell; black window
`,
  editor: `
explorer | File explorer | The list of folders and files on the left. | Tell me which file in the explorer I should open. | list of files; files on the left; folder tree; side files
tabx | Editor tab | An open file along the top. A dot means it is not saved. | You left unsaved changes in the cart.js tab. | open files on top; the dot on the file; unsaved dot
gutterx | Gutter | The strip with line numbers, where errors and changes are marked. | The green bar in the gutter shows which lines you added. | numbers on the left; line numbers strip; left edge of the code
minimap | Minimap | A tiny picture of the whole file on the right. | Hide the minimap to make room for the code. | small preview on the right; tiny code; zoomed out code
syntax | Syntax highlighting | Coloring code by meaning, so it is easier to read. | Add syntax highlighting to the code blocks on the docs page. | colored code; colorful text; code colors
squiggle | Squiggle | The wavy line under code that is probably wrong. | There is a red squiggle under total. What is wrong with it? | red wavy line; red underline; zigzag line; spell check for code
autocomplete | Autocomplete | Suggestions while you type. | Autocomplete does not know our types. Fix the TypeScript setup. | suggestions; it finishes the word; popup while typing; intellisense; tab to complete
panel | Terminal panel | The terminal built into the editor, at the bottom. | Run it in the terminal panel so we can both see the output. | bottom part; terminal in vscode; panel at the bottom
extensionx | Extension | An add-on that gives the editor new abilities. | Which extension do I need to format Python when I save? | plugin; add on; vscode plugin; install something in the editor
gotodef | Go to definition | Jumping from where a thing is used to where it is written. | Go to the definition of formatPrice and check what it returns. | where is this from; jump to it; command click; find the function
findreplace | Find and replace | Changing a word everywhere at once. | Find and replace the old brand name in every file, but show me the list first. | change everywhere; swap a word; command f; rename in all files
ide | IDE | A code editor with everything built in: running, testing, debugging. | Which IDE should I use for a Java project? | vscode; coding app; program for coding; where you write code; cursor
statusbar | Status bar | The thin strip at the bottom with the branch, errors and language. | Check the status bar: are you on the main branch? | strip at the bottom; bottom line; little info at the bottom
`,
  git: `
repo | Repository (repo) | A project folder whose whole history is saved. | Create a new repo for this project and add a README. | project folder; github project; the project; code folder
commit | Commit | A saved step in the history, with a note about what changed. | Commit this with a message that says why, not just what. | save point; checkpoint; saved version; snapshot
branch | Branch | A separate line of work that does not touch the main version. | Create a branch called fix-cart-total and work there. | copy to work on; side version; separate version; work without breaking it
main | Main branch | The official version that everything goes back to. | Never commit straight to the main branch. Open a pull request. | official version; master; the real one; live code
head | HEAD | Where you are right now in the history. | Show me what changed between HEAD and the last release. | where i am; current commit; latest one; detached head
merge | Merge | Joining a branch back into another one. | Merge main into my branch and fix the conflicts. | combine; put it together; join; bring it in
conflict | Merge conflict | Two people changed the same lines and git needs a human to choose. | There is a merge conflict in cart.js. Show me both versions before you choose. | two people edited the same line; conflict; arrows in my code; <<<<<<<; both changed
rebase | Rebase | Replaying your commits on top of the newest version, for a straight history. | Rebase my branch on main, but do not force push without asking. | move my changes on top; clean history; replay
remote | Remote | The copy of the project on a server such as GitHub. | Which remote does this repo push to? | online copy; github version; origin; the cloud one
push | Push | Sending your commits to the remote. | Push the branch, but do not open a pull request yet. | upload; send it to github; put it online
pull | Pull | Getting the newest commits from the remote. | Pull the latest changes before you start. | download; get updates; sync; latest version
stage | Staging area | The changes you picked for the next commit. | Stage only the two files that belong to this fix. | git add; green files; ready to commit; choose files
stash | Stash | Putting unfinished changes in a drawer for later. | Stash my changes, switch to main, then bring them back. | put it aside; save for later; hide my changes; not ready yet
revert | Revert | A new commit that undoes an old one, keeping the history honest. | Revert the last commit. Do not rewrite the history. | undo; go back; take it back; cancel that change
clone | Clone | Downloading a full copy of a repo, history included. | Clone the repo and tell me how to run it. | download the project; copy from github; get the code
tagx | Tag | A name stuck on one commit, usually a version number. | Tag this commit as v1.2.0. | version label; release number; mark this version
`,
  pr: `
prq | Pull request (PR) | Asking for your branch to be merged, so others can look first. | Open a pull request with a short summary and how you tested it. | ask to merge; pr; request to add my code; merge request
diff | Diff | A view of exactly what changed. Red lines went, green lines came. | Show me the diff before you commit. | red and green lines; what changed; before and after; differences
added | Added line | A line that is new in this change, shown in green. | Every added line should have a reason. Remove the extra logging. | green line; plus sign; new line of code
removed | Removed line | A line this change takes away, shown in red. | Why was this line removed? The test needs it. | red line; minus sign; deleted code
hunk | Hunk | One block of changes inside a file. | Commit only the first hunk of this file. | chunk of changes; block in the diff; section
review | Code review | Another person reading the change before it goes in. | Do a code review of this branch. Look for bugs first, style last. | someone checks my code; look over it; second pair of eyes; feedback
commentx | Review comment | A note on one line of the change. | Reply to each review comment with what you changed. | note on the line; feedback on the code; suggestion
checks | Checks | Automatic tests that run on every change. | The checks are failing on the lint step. Fix that first. | green tick; red x on github; tests running; build passing
approve | Approval | A reviewer saying this is good to go. | Do not merge until there is one approval. | thumbs up; accept; lgtm; ok to merge
reviewer | Reviewer | The person asked to check the change. | Add the person who last edited this file as the reviewer. | who checks it; person looking at it; assigned
draft | Draft | A pull request that is not ready yet. | Open it as a draft until the tests pass. | not ready; work in progress; wip
squash | Squash | Pressing many small commits into one. | Squash the commits into one when you merge. | combine commits; make it one commit; clean up commits
issue | Issue | A written report of a bug or a wish. | Turn this bug into an issue with steps to reproduce. | bug report; ticket; task; to do on github
fork | Fork | Your own copy of someone else's project. | Fork the project, fix the typo and open a pull request. | my own copy; copy someone else's repo; duplicate the project
`,
  files: `
root | Project root | The top folder that everything else lives in. | Run this from the project root. | main folder; top folder; outside folder; base folder
readme | README | The first file to read: what this is and how to run it. | Write a README with one paragraph, how to run it, and a screenshot. | instructions file; about file; explains the project
src | Source folder | Where the code you actually edit lives. | Keep all the code in the source folder and leave the build folder alone. | src; code folder; main code; where i edit
manifest | package.json | The list of what a JavaScript project needs and the commands it has. | Add a test script to package.json. | list of packages; project settings; scripts file; npm file
lockfile | Lockfile | The exact version of every package, so everyone gets the same ones. | Commit the lockfile and never edit it by hand. | package-lock; huge file; exact versions; yarn lock
deps | Dependencies | The packages your project needs to work. | List the dependencies we no longer use. | libraries it needs; installed stuff; what it depends on; requirements
nodemodules | node_modules | The folder where installed packages land. Never edit it or share it. | Delete node_modules and install again. | huge folder; folder with thousands of files; packages folder; so many files
envfile | .env file | A private file with keys and settings. It must never be shared. | Add the key to the .env file and make sure git ignores it. | secret file; keys file; hidden file; where the api key goes
gitignore | .gitignore | A list of files git should pretend not to see. | Add .env and the build folder to .gitignore. | files to skip; do not upload these; ignore list
config | Config file | A file of settings for one tool. | Which config file controls the port? | settings file; options file; tsconfig; vite config
build | Build output | The finished files made from your code, ready to put online. | Deploy the build output folder, not the source. | dist folder; final files; compiled; the version for the website
asset | Assets | Pictures, fonts, sounds and other files that are not code. | Compress the images in the assets folder. | images folder; media; pictures; static files; public folder
path | File path | The address of a file: folders separated by slashes. | Always give me the full file path when you mention a file. | where the file is; folder slash folder; location; address of the file
extension | File extension | The letters after the dot that say what kind of file it is. | Rename the file extension from .js to .ts. | ending of the file; dot something; file type; .jpg
testsdir | Test file | A file that checks another file does its job. | Write a test file next to cart.js that covers an empty cart. | checking file; spec file; .test
`,
}
