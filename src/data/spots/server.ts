export default `
# request
client: The Your browser box. It asks for the page.
serverx: The Server box. It is a computer that answers.
requestx: The line from the browser to the server: may I have this page?
response: The line back from the server: here it is.
domainx: fern.shop, the name you type.
dns: The DNS box. It turns the name into a number.
ip: 203.0.113.7, the real address of that computer.
https: https, at the start of the address. The line is private.
certificate: The small lock in front of the address.
latency: 320 ms, how long you had to wait.
hosting: The words rented by the shop. Somebody pays for that computer.
# url
urlx: The whole address, from https to the end.
protocol: https, how the two computers talk.
subdomain: www, the part in front of the name.
domainname: fern, the name that somebody bought.
tld: .shop, the ending.
pathu: /plants/desk-fern. It says which page.
slug: desk-fern, the readable name of this one page.
queryu: Everything after the question mark.
paramu: size=small, one choice with its value.
hash: #reviews. It jumps to one spot on the page.
encoding: %20. It stands for a space.
redirect: The old address. Visit it and you get sent to the new one.
deeplink: The Open in the Fern app button. It opens the right page inside the app.
# api
apix: The whole left box. It is how one program asks another.
endpoint: api.fern.shop/plants, the address you ask.
method: GET, POST, PATCH, DELETE: read, add, change, remove.
header: The two lines of extra facts sent along.
body: The text in curly brackets that you send.
json: The answer on the right, written as names and values.
status: 201 Created. A number that says how it went.
apikey: fern_k3y. It proves who is asking.
ratelimit: 3 requests left this minute.
rest: The REST button. Each kind of thing has its own address.
graphql: The GraphQL button. One address, and you list what you want.
docs: The Docs link, the instructions for all of this.
sdk: npm install fern. Ready made code, so you do not write the requests yourself.
# live
polling: The first row. Your browser asks again and again.
longpoll: The second row. You ask once and the server waits until there is news.
sse: The third row. The line stays open, and news only comes toward you.
websocket: The fourth row. The line stays open and both sides can talk.
webhook: The last row. There is no line. The other side calls you.
realtime: 3 messages. The number goes up by itself.
stream: The solid line, always open.
# backend
route: The first box, POST /orders. It decides who handles this address.
middleware: The second box. It checks everybody who passes.
controller: The Controller box. It takes the order and hands out the work.
service: The Service box, with the rules of the shop.
validate: The Order with price: -5 button. The server must refuse that.
orm: The Database box. The code talks to it without writing database language.
jobqueue: The Queue box, for work that can wait.
worker: The Worker box. It does that work in the background.
cron: The Every Monday box. The clock starts it.
cachex: The Cache box. It keeps answers it already knows.
invalidate: The Clear the cache button. Old answers get thrown away.
crud: create an order. Create, read, update and delete are the four basics.
# scale
traffic: The People per second slider.
loadbalancer: The Load balancer box. It shares the visitors between the servers.
horizontal: The Add a server button.
vertical: The Bigger servers switch.
autoscale: The Autoscale switch. Servers come and go on their own.
replica: The second database, a copy that is only for reading.
cacheh: The Cache switch. The database is asked less often.
cdn: The CDN box. It keeps photos close to the visitors.
sharding: The Database box, cut into parts when one is not enough.
failover: The Kill one switch. The others take over.
stateless: One server. Any of them can answer you, because none remembers you.
loadtest: The red number. You see how many visitors is too many.
# architecture
frontend: The Front end box, the part people see.
backendx: The words Back end, the part people never see.
monolith: The big box with everything inside it.
microservices: Three small boxes. Each one runs by itself.
serverlessa: Boxes that sleep until someone calls them.
eventdriven: The boxes that wait for news and do not call each other.
gateway: The Gateway box, the one door to all the others.
broker: The Broker box. It passes the news around.
coupling: The Payments part. If it breaks, the rest breaks with it.
spof: The Database box. There is only one, so everything depends on it.
stackx: React, Node, Postgres: the tools it is built with.
fullstack: one person, both ends.
# codes
okc: 200, in the row It worked.
created: 201, in the row It worked.
nocontent: 204, in the row It worked.
moved: 301, in the row Look elsewhere.
notmodified: 304, in the row Look elsewhere.
badreq: 400, in the row Asked wrong.
unauth: 401, in the row Asked wrong.
forbidden: 403, in the row Asked wrong.
notfoundc: 404, in the row Asked wrong.
conflictc: 409, in the row Asked wrong.
unprocess: 422, in the row Asked wrong.
toomany: 429, in the row Asked wrong.
servererr: 500, in the row Server broke.
badgate: 502, in the row Server broke.
unavail: 503, in the row Server broke.
gatetime: 504, in the row Server broke.
# dns
registrar: Nameyard, the shop where the name was bought.
renew: The Renews on 4 May switch.
nameserver: ns1.plotdns.net, the computer that keeps the list below.
zone: The whole list of records.
arecord: The A line. It points the name at a number.
cname: The CNAME line. It points one name at another name.
mx: The MX line. It says where the email goes.
txt: The TXT line. A note, often used to prove the name is yours.
apex: The @ sign. It means the bare name with nothing in front.
subdom: blog, a name in front of the main name.
ttl: The 1 hour box. Others remember the answer for that long.
propagation: The five cities. They do not all hear about a change at once.
lookup: The Look up button.
nxdomain: The answer NXDOMAIN. That name does not exist.
# jobs
job: One small picture tile. It is one piece of work.
enqueue: The Add job button.
queue: The long box where work waits for its turn.
depth: 0 waiting, how long the line is.
workerj: One of the three boxes in the middle. It does one job at a time.
concurrency: The At the same time buttons, 1, 2 or 3.
timeoutj: limit 2 s. After that it is stopped.
retryj: The Trying again corner.
backoff: The 1 s, 2 s, 4 s boxes. Each wait is twice as long.
maxtries: 4 tries at most.
deadletter: The Gave up box. A person has to look at these.
cronj: The Skip to 02:00 button. At that time a job starts by itself.
batchj: The 4 as one job button.
idem: Photo 1: sent 1, printed 1. Send it twice and it still prints once.
# caching
hit: The word hit. A copy was ready, so it was fast.
miss: The word miss. There was no copy, so it was slow.
browserc: The Browser box, with copies on your own computer.
edgec: The Edge box, with copies in a city near you.
originc: The Origin box, where pages are really made.
ckey: /menu, the name the copy is stored under.
cttl: The Fresh for 60 s slider.
stale: The word stale. The copy is too old.
swr: The switch that shows the old copy while a new one is fetched.
purge: The Purge edge button. It throws the copies away.
evict: Room for 2. When it is full, the oldest copy has to go.
cold: The boxes with nothing in them yet.
warm: The Warm edge button. It fills the boxes before anyone asks.
hardref: The Hard refresh button.
hitrate: 1 of 2 from a copy.
# contracts
restx: The question on the left. The address says which soup you want.
resource: /soups/7, the one thing you ask for.
overfetch: The extra lines in the answer. The app does not need them.
versionx: /v1, the version of the rules you are using.
breaking: The app, now broken. The answer changed and nobody told it.
cursor: "next": "after-8". It says where the next page starts.
openapi: The file that describes every question you may ask.
sdkx: Ready made code. You call a function and do not write a request.
graphqlx: The question on the left. It lists exactly what you want back.
queryg: The word query. You only want to read.
mutation: The word mutation. You want to change something.
schemag: The list of everything you can ask for.
grpc: The question on the left, sent as tiny codes and not as words.
proto: The file that gives every field a number.
soap: The old way. The question is wrapped in a lot of tags.
# email
transactional: Sent because Mina just paid. It answers something she did.
fromaddr: The From line.
preheader: The Preview line. You see it in the inbox before you open the mail.
templatee: The mail itself. The same layout is used for everybody.
mergetag: {{first_name}}. The real name goes here.
plaintextv: The same mail with only letters, for apps that show no design.
unsub: The Unsubscribe link at the end.
smtp: The box where the two mail servers talk to each other.
spf: The SPF switch.
dkim: The DKIM switch.
dmarc: The DMARC switch.
spamf: The Spam line.
bounce: The Came back line. That address does not work.
reputation: The Trust in you bar.
`
