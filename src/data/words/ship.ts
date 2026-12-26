export default {
  deploy: `
deployx | Deploy | Putting a new version where people can use it. | Deploy this to staging first and send me the link. | put it online; publish; go live; launch it; upload the site
ci | Continuous integration (CI) | A machine that builds and tests every change by itself. | Set up CI so the tests run on every pull request. | automatic tests; github actions; runs on every push; robot that checks
buildx | Build | Turning your code into the finished files. | The build fails on the server but works on my computer. Compare the versions. | compile; make the final files; packing it; build failed
staging | Staging | A private copy of the live site for a last look. | Test the payment on staging with a test card. | test site; practice version; private copy; not the real one
production | Production | The real thing that real people use. | Never run this script on production without asking me. | live site; real version; prod; what customers see
preview | Preview deployment | A temporary live copy of one change, with its own link. | Give me the preview deployment link for this branch. | temporary link; try this change; test link
environment | Environment | One place where the app runs: your computer, staging, production. | Use a different API key for each environment. | dev and prod; where it runs; version of the setup
rollback | Rollback | Going back to the last version that worked. | Checkout is broken. Roll back first, then look for the cause. | undo a release; go back to the old version; it broke, bring it back
flag | Feature flag | A switch that turns a feature on or off without a new release. | Put the new checkout behind a feature flag. | hide it for now; switch for a feature; turn on for some people; toggle
canary | Canary release | Giving a new version to a few people first. | Do a canary release to 5% of users and watch the errors. | only some users; small group first; slow release; test on a few people
cd | Continuous deployment (CD) | Every change that passes the tests goes live by itself. | Set up continuous deployment from the main branch. | auto deploy; goes live by itself; push and it updates
hotfix | Hotfix | A small urgent fix that skips the line. | Make a hotfix for the login bug. Change nothing else. | urgent fix; quick fix; emergency; fix it now
downtime | Zero downtime | Updating without anyone noticing. | Change this database column with zero downtime. | site goes down; without turning it off; no interruption; maintenance
`,
  cloud: `
region | Region | The part of the world where the machines stand. | Host it in the region closest to our customers, in Canada. | location of the server; which country; data center place
provider | Cloud provider | A company that rents out computers: AWS, Google Cloud, Azure. | Which cloud provider has the simplest free plan for a small API? | aws; google cloud; azure; who you rent from
vm | Virtual machine (VM) | A pretend computer inside a real one, with its own system. | Start the smallest virtual machine that runs Ubuntu. | rented computer; vps; server i control; computer in a computer
containerx | Container | Your app packed with everything it needs, so it runs the same everywhere. | Put this app in a container so it runs the same on every machine. | docker; box with the app; works on my machine; packaged app
image | Container image | The frozen template a container starts from. | Make the image smaller. It is 1.2 GB. | docker image; template; dockerfile makes this
orchestrator | Kubernetes | A system that starts, stops and heals lots of containers. | We have two containers. Do we really need Kubernetes? | k8s; manages containers; many dockers; keeps them running
functionx | Cloud function | One small piece of code that runs only when called. | Turn this into a cloud function that resizes uploaded photos. | lambda; runs when needed; small code online; edge function
coldstart | Cold start | The extra wait when a sleeping function has to wake up. | The first request takes 4 seconds. Is that a cold start? | slow the first time; waking up; first click is slow
bucket | Storage bucket | A folder in the cloud for files. | Keep the uploads in a private bucket and hand out links that expire. | s3; file folder online; where uploads go; cloud folder
managed | Managed service | Someone else runs it, updates it and backs it up. | Use a managed database instead of running Postgres ourselves. | they take care of it; hosted for me; no maintenance
iac | Infrastructure as code | Your servers written down in files, so you can rebuild them. | Describe this setup as infrastructure as code with Terraform. | terraform; setup in a file; recreate the servers
billing | Usage-based billing | Paying for what you use. It can surprise you. | Set a budget alert at $20 before you turn anything on. | surprise bill; pay as you go; how much will it cost; cloud bill
`,
  testing: `
unit | Unit test | Checks one small piece on its own. | Write unit tests for the total function, including an empty cart. | test one function; small test; check this part
integration | Integration test | Checks that several parts work together. | Write an integration test that saves an order and reads it back. | parts together; with the database; do they work together
e2e | End-to-end test (E2E) | A robot clicks through the real app like a person. | Add an end-to-end test: sign in, add a plant, pay. | robot clicking; full test; test like a user; playwright; cypress
assertion | Assertion | The line that says what must be true. | Add an assertion that the total is never negative. | expect; should be; check that; must equal
fail | Failing test | A test whose claim turned out to be false. | Fix the code, not the failing test. | red test; test broke; not passing; x
mock | Mock | A stand-in for something slow or risky, such as a payment service. | Use a mock for the payment service so the tests never charge a real card. | fake version; pretend service; stub; dummy
coverage | Test coverage | How much of the code the tests touch. | Which important code has no test coverage? | percent tested; how much is tested; untested code
flaky | Flaky test | A test that sometimes fails for no clear reason. | This test is flaky. Find the timing problem. Do not just run it again. | fails sometimes; random failure; works the second time
regression | Regression | Something that used to work and now does not. | Add a test so this regression cannot come back. | it broke again; used to work; came back; old bug
tdd | Test-driven development (TDD) | Writing the test first, watching it fail, then writing the code. | Do this with test-driven development. Show me the failing test first. | test first; write tests before
smoke | Smoke test | A quick check that the main things work at all. | After each deploy, run a smoke test: does the home page load, can I sign in? | quick check; does it even start; basic test
manual | Manual testing (QA) | A person tries it and looks for problems. | Give me a manual testing checklist for this screen. | click through it; try it yourself; qa; someone tests it
`,
  monitoring: `
metric | Metric | A number you measure over time. | Track one metric for checkout: the share of payments that fail. | number to watch; measurement; stat; kpi
log | Log | A written line for each thing that happened. | Show me the log lines from around 10:42. | history of what happened; text output; records; print lines
tracex | Trace | The path of one request through every part, with times. | Use a trace to see which service makes this request slow. | follow one request; where the time goes; journey of a request
errorrate | Error rate | The share of requests that fail. | Alert me when the error rate goes above 1% for five minutes. | how many fail; percent of errors; how often it breaks
p95 | P95 latency | 95 out of 100 requests are faster than this. It shows the slow experiences an average hides. | Bring the P95 latency of search below 400ms. | slowest requests; average is fine but some are slow; worst case speed
threshold | Threshold | The line that should not be crossed. | Set the threshold at 80% disk use. | limit; the line; when it is too much
alertx | Alert | A message to a human when something needs action. | Send an alert only when someone must act. Too many and people ignore them. | notify me; warning message; text me when it breaks; alarm
incident | Incident | A period when something is broken for users. | Open an incident and write down the timeline as we go. | outage; it is down; emergency; big problem
oncall | On call | The person who gets woken up when it breaks. | Who is on call this weekend? | on duty; who fixes it at night; responsible person
uptime | Uptime | How much of the time it works. 99.9% still allows 43 minutes down a month. | Our uptime target is 99.9%. Are we meeting it? | always on; how often it is down; 99.9; reliable
health | Health check | A tiny address that answers "I am fine". | Add a health check endpoint that also tests the database. | is it alive; ping; still running; status check
postmortem | Postmortem | A calm write-up of what broke, why, and what changes. No blame. | Write a postmortem with a timeline, the root cause and three actions. | what went wrong report; after the outage; lessons learned
`,
  speed: `
waterfall | Waterfall | A chart of every file the page loads, and when. | Look at the network waterfall and tell me what blocks the page. | loading chart; bars in the network tab; what loads when
lcp | Largest Contentful Paint (LCP) | How long until the main content shows. Good is under 2.5 seconds. | Bring the LCP on phones below 2.5 seconds. Start with the hero image. | when the big picture shows; loading time; page appears slowly
inp | Interaction to Next Paint (INP) | How long a tap takes to show a result. Good is under 200 milliseconds. | The INP is 480ms. Find the slow click handler. | slow to react; tap does nothing; laggy buttons; feels stuck
cls | Layout shift (CLS) | Things jumping around while the page loads. Good is under 0.1. | Reserve space for the images to stop the layout shift. | page jumps; button moves when i click; content moves down; jumpy
lazy | Lazy loading | Loading things only when you are about to see them. | Lazy load every image below the first screen. | load later; only when you scroll; do not load everything
bundle | Bundle | All your JavaScript packed into a few files. | What are the ten biggest things in our bundle? | javascript file; too much code; big js file; app size
split | Code splitting | Cutting the bundle up so each page loads only its own part. | Use code splitting so the chart library loads only on the reports page. | only load what is needed; break the code into parts; smaller first load
minify | Minify | Squeezing code by removing spaces and long names. | Minify the CSS and JavaScript for production. | make the file smaller; remove spaces; compress the code; unreadable code
compress | Compression | Zipping files on the way to the browser. | Turn on Brotli compression for text files. | gzip; zip it; smaller download; brotli
imageopt | Image optimization | The right size and format for each image. | Optimize the images: AVIF or WebP, and no wider than they are shown. | pictures too big; compress images; slow photos; webp
cachehit | Browser cache | Files your browser kept from last time. | Let the browser cache fonts for a year. | faster the second time; saved files; clear your cache; hard refresh
preload | Preload | Telling the browser to fetch something important early. | Preload the headline font so the text does not flash. | load first; get it early; font flash; important first
skeletonx | Perceived performance | How fast it feels, which is not always how fast it is. | Improve the perceived performance: show the layout at once and fill it in. | feels slow; feels faster; seems quick; waiting feels long
`,
}
