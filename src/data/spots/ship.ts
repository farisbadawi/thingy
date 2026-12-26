export default `
# deploy
deployx: The Ship it button. It sends your version to the real visitors.
ci: The Build and test box. A computer checks every change by itself.
buildx: The word Build. Your code is turned into files a browser can use.
staging: The Staging box. A copy of the site where only the team looks.
production: The Production box, the site real people see.
preview: pr-84.fern.dev, a web address made for this one change.
environment: The address bar. It says which copy you are looking at.
rollback: The Roll back button. It brings the last good version back.
flag: The Show the new button switch. The code is live, but still hidden.
canary: The row of little people. Only the yellow ones get the new version.
cd: The line to the Production box. Changes travel it on their own.
hotfix: The Hotfix button, for a repair that cannot wait.
downtime: 0 seconds offline. Nobody noticed the change.
# cloud
region: The big box, Montréal. It is a real building with computers.
provider: AWS, Google, Azure, the companies that rent out the computers.
vm: The box inside it: a pretend computer.
containerx: The next box in: your app with all it needs.
image: fern:14, the frozen copy that containers are made from.
orchestrator: The Kubernetes line. It keeps three copies running.
functionx: The smallest box: one piece of code that sleeps.
coldstart: The note that the first call takes longer, because it was asleep.
bucket: photos/, a place for files.
managed: Database, run for you. Somebody else looks after it.
iac: server.tf, a file that describes the computers you want.
billing: This month, and the amount below it.
# testing
unit: The first line. It tests one small part.
integration: The line that saves an order and reads it back. It tests parts together.
e2e: The line with a visitor who signs in and pays. It tests everything.
assertion: expect(...).toBe(5). This must come out as 5.
fail: The red line. This one did not come out right.
mock: fakePayment(). It only pretends to pay.
coverage: 82% covered. The rest of the code was never tried.
flaky: The last line. It says sometimes, because it does not always pass.
regression: The code on the right. It worked before and is now broken.
tdd: The test on the left. It gets written before the code.
smoke: The word smoke. A quick look at whether it starts at all.
manual: The tried it by hand box.
# monitoring
metric: The moving line. It is one number, watched over time.
log: The dark box. Every line is one thing that happened.
tracex: The three bars web, cart, pay. They follow one request through each part.
errorrate: Errors 0.6%.
p95: P95 310 ms. Out of 100 visits, 95 are faster than this.
threshold: The red dashed line. Cross it and someone gets called.
alertx: The red bell.
incident: The line Payments are failing.
oncall: Noor is on call. Noor gets woken up if it breaks.
uptime: Uptime 99.95%.
health: /health. The site is asked again and again if it is well.
postmortem: The note afterwards: what broke, why, and what changes.
# speed
waterfall: The whole chart. Every bar is one file, and longer means slower.
lcp: The big number: how long until the main picture shows.
inp: Tap answers in 380 ms.
cls: Page jumps by 0.21.
lazy: The Load photos later switch.
bundle: JavaScript 900 kB, all the code packed in one file.
split: The Split the code switch.
minify: The Minify switch.
compress: The Compress switch.
imageopt: The Smaller images switch.
cachehit: The Second visit switch. The files are already there.
preload: The Preload the font switch.
skeletonx: The Show the layout first link. It feels faster, even if it is not.
# robot
ci: The whole box on the right. A computer checks every change.
workflow: The file on the left. It is the to do list for that computer.
trigger: on: push. This is what starts it.
job: test. One part of the work.
stepx: Run 48 tests, one line of that part.
runner: Get a computer. It borrows one and gives it back after.
matrix: Node 22 and Node 24. The same work is done twice.
buildcache: The short time next to Get the packages. They were kept from before.
buildlog: The dark box with what the computer wrote.
artifact: fern.zip, the file that came out.
flaky: The test that failed for no good reason.
rerun: The Run again button.
statuscheck: The green tick next to test.
required: must be green to merge. Without it, the change cannot go in.
cdr: Put it live. The last step happens by itself.
# containers
dockerfile: The list on the left. It is the recipe for the box.
baseimage: FROM node:24-slim. You start from a box someone else made.
layer: One strip of the box. Each step adds one.
layercache: A strip that says reused. It did not have to be made again.
imagec: The finished box, fern/shop:14.
tagc: :14, the label that tells the versions apart.
registry: The shelf with older boxes: 11, 12, 13.
containerc: The shop box that is running now.
portmap: door 8080 : 3000. Your door leads to a door inside the box.
volume: 12 orders, kept outside. They stay when the box is thrown away.
compose: The file that starts several boxes together.
orchestrator: The Keep three alive switch.
pod: One group of boxes that always move together.
replica: Another copy of the same box.
mymachine: Mina's message. It works for you and not for her.
# versions
semver: The whole number, 2.4.1. Each part has a meaning.
major: The 2. It goes up when old things stop working.
minor: The 4. It goes up when something is added.
patchv: The 1. It goes up when something is repaired.
breaking: The Break the old way button.
deprecated: total() with a line through it. It still works, but not for long.
changelog: The What changed list.
betav: The Testers button.
rc: The Last check button.
releasetag: v2.4.1 in the list, stuck on one saved step.
versionrange: ^2.4.0. Newer is fine, as long as it still starts with 2.
pinned: 2.4.1. Exactly this one and no other.
lts: The note that version 2 gets repairs until 2029.
# incident
outage: The red Down sign with the minutes.
incidentx: The title Paying is broken. It gets a name so everyone knows which one.
severity: The SEV1, 2, 3 buttons. 1 is the worst.
blast: The three red lines. That is how much is broken.
commander: Ana, who leads. She makes the decisions.
escalation: Sam, who gets called when Noor does not answer.
runbook: The If paying breaks list. Someone wrote the steps down before.
mitigation: Move to the backup. It stops the pain, the repair comes later.
statuspage: The page on the left. Customers can see what is broken.
statusupdate: The short message to the customers.
nines: The 99.9% button. That is three nines.
errorbudget: The bar that says how many minutes a month may go wrong.
mttr: Back in 26 min. How long it took to be well again.
postmortemx: The What we learned list, written after it is over.
# bill
usage: The total for this month. It changes with how much you use.
freetier: The green part of the first bar. That much costs nothing.
overage: The yellow part of a bar. This is above the free amount.
invocation: The Code runs line.
storagecost: The Photos kept line.
egress: The Photos sent out line. Sending data to visitors costs money.
ondemand: $0.10 an hour. You pay only while you use it.
reserved: The Promise a whole year switch. It is cheaper, but you are tied to it.
idle: $61.32 for waiting. The server was on, and nobody came.
budgetalert: The Warn at buttons. You get an email, but it does not stop.
spendcap: The Never go over $200 switch. This one does stop.
costperuser: each person $0.04.
lockin: The Move somewhere else button. It shows how hard leaving is.
`
