export default {
  request: `
client | Client | The side that asks: your browser or app. | Do this check on the client for speed, and again on the server for safety. | browser; the user's side; the app on my phone; front side
serverx | Server | A computer that waits for requests and answers them. | Move this work to the server so the phone does not have to do it. | the computer that answers; back side; the machine online; host
requestx | Request | The message that asks for something. | Log every request with its address and how long it took. | asking for the page; what gets sent; call; ping the server
response | Response | The message that comes back. | The response takes 3 seconds. Find out where the time goes. | the answer; what comes back; reply; result from the server
domainx | Domain name | The address people type, such as shop.com. | Point the domain name at the new host. | website name; address; url name; dot com
dns | DNS | The internet's phone book. It turns a name into a number. | Add the DNS record that connects my domain to GitHub Pages. | phone book; connect my domain; name to number; the domain settings
ip | IP address | The number that identifies a machine on the internet. | Block this IP address after 20 failed logins. | computer number; address with dots; 192 something
https | HTTPS | The locked, scrambled version of web traffic, so nobody on the way can read it. | Force HTTPS on every page and redirect the old http links. | the lock icon; secure site; not secure warning; the s in https
certificate | SSL certificate | The proof that a site is who it says it is. HTTPS needs one. | Renew the SSL certificate automatically before it expires. | security certificate; ssl; connection not private; expired warning
latency | Latency | The delay before anything starts to come back. | Host it closer to our users to lower the latency. | delay; lag; slow to respond; ping
hosting | Hosting | Renting a place where your site lives and is always on. | Suggest free hosting for a site with no server code. | where the site lives; put it online; keep it online
`,
  url: `
urlx | URL | The full address of one thing on the web. | Give every product its own URL so people can share it. | link; web address; the thing at the top of the browser
protocol | Protocol | How the two sides talk. For web pages it is https. | Use the https protocol in every link. | the https part; before the slashes; first bit of the link
subdomain | Subdomain | A word in front of the domain that makes a separate address. | Put the help pages on a subdomain, help.fern.shop. | word before the name; blog dot; app dot; www
domainname | Domain | The name you buy. | Buy the domain first, then connect the email. | site name; the main name; what i pay for every year
tld | Top level domain | The last part of the name, such as .com, .org or .shop. | Check if the name is free with a .com top level domain. | dot com; ending of the website; dot io
pathu | Path | Which page or thing you want on that site. | Change the path from /p/12 to /plants/desk-fern. | part after the slash; page name; folders in the link
slug | Slug | The readable last piece of a path, made from a title. | Make the slug from the title: lower case, hyphens, no accents. | words with dashes; name in the link; readable url; title in the address
queryu | Query string | Extra options after a question mark. | Keep the filters in the query string so the link can be shared. | after the question mark; stuff at the end of the link; ?color=green
paramu | Query parameter | One name and value inside the query string. | Add a query parameter called sort. | the & parts; one option in the link; utm thing
hash | Fragment | The part after #. It jumps to a spot on the page. | Link straight to the reviews with a fragment. | hashtag in the link; jump to a section; after the hash; anchor
encoding | URL encoding | Swapping characters that links cannot hold, so a space becomes %20. | Apply URL encoding to the search text before you put it in the link. | percent 20; weird symbols in the link; %20
redirect | Redirect | Sending visitors from an old address to a new one. | Add a permanent (301) redirect from /shop to /plants. | sends you to another page; old link to new link; 301; forward it
deeplink | Deep link | A link that opens one exact place inside an app. | Add a deep link that opens the order screen from the email. | link that opens the app; opens the right page in the app
`,
  api: `
apix | API | A set of requests that one program lets other programs make. | Is there an official API for this, so we do not have to scrape the page? | connect two apps; let programs talk; get data from another site; integration
endpoint | Endpoint | One address in an API that does one thing. | Create an endpoint that returns the last ten orders. | api url; api address; link that gives data; route
method | HTTP method | The verb of a request: GET reads, POST creates, PATCH changes, DELETE removes. | Use the PATCH method so only the changed fields are sent. | get post; type of request; put; delete request
header | Header | Extra information about a request, kept outside the content. | Send the token in the Authorization header. | hidden info; extra details of the request; content type; settings sent along
body | Request body | The content you send, usually as JSON. | Put the new name in the request body as JSON. | what you send; the data part; payload; form data
json | JSON | The most common way to write data as text: names and values in curly brackets. | Return the result as JSON with id, name and price. | curly brackets data; data format; text data; the { } thing
status | Status code | A three digit result. 200 is fine, 404 not found, 500 the server broke. | Return status code 404 when the order does not exist, not 200 with an error text. | 404; 500 error; number of the error; error code; 200 ok
apikey | API key | A secret password that says which program is asking. | Keep the API key on the server. It must never reach the browser. | secret code; key for the service; token; password for the api
ratelimit | Rate limit | The most requests you may send in a period of time. | We hit the rate limit. Wait and retry with a growing delay. | too many requests; 429; blocked for a while; limit per minute
rest | REST | A common style of API where each address is a thing and the method says what to do. | Design a small REST API for plants and orders. | normal api; standard api style; api with urls
graphql | GraphQL | A style of API where you list exactly the fields you want in one request. | Would GraphQL help here, or are three REST endpoints enough? | ask for only what i need; one api address; query api
docs | API documentation | The pages that say what you can ask for and what you get back. | Read the API documentation first and quote the part you are relying on. | api docs; instructions; how to use the api; reference
sdk | SDK | A ready made library for using someone's API in your language. | Use the official SDK instead of writing the requests by hand. | library for the service; toolkit; official package
`,
  live: `
polling | Polling | Asking again every few seconds, in case something changed. | Replace the polling with server-sent events, because most answers are empty. | keeps asking; checks every few seconds; refresh over and over
longpoll | Long polling | Asking once, and the server holds the answer until there is news. | Use long polling as a fallback when WebSockets are blocked. | wait for the answer; keeps the request open; asks and waits
sse | Server-sent events (SSE) | One open connection where only the server talks. | Stream the AI reply to the browser with server-sent events. | live updates one way; streaming answer; text coming in live
websocket | WebSocket | One open connection where both sides can talk at any moment. | Use a WebSocket for the chat so messages arrive instantly both ways. | live chat connection; two way; real time; multiplayer connection
webhook | Webhook | Another service calls your address when something happens. | Add a webhook so the payment service tells us when an invoice is paid. | tells me when it happens; notify my server; callback url; do not ask, get told
realtime | Real time | Updates appear as they happen, without a refresh. | Make the comments real time, so new ones appear without a refresh. | live; instantly; without refreshing; updates by itself
stream | Streaming | Sending a long answer in pieces while it is still being made. | Stream the response so the first words show up right away. | word by word; bit by bit; as it loads; piece by piece
`,
  backend: `
route | Route | The rule that says which code answers which address. | Add a route for POST /orders. | which page goes where; url to code; path in the server
middleware | Middleware | A step every request passes through before the main code, such as a login check. | Write middleware that rejects requests without a valid session. | check in the middle; runs before everything; gate; filter
controller | Controller | The code that handles one kind of request from start to finish. | Keep the controller thin and move the price rules into a service. | handler; the main code for the request; what runs
service | Service layer | Where the business rules live, apart from web and database code. | Put the refund rules in the service layer so the app and the admin page share them. | business logic; the rules; main logic
validate | Server-side validation | Checking the data on the server, because anyone can skip the page. | Repeat every check with server-side validation. Never trust the browser. | check the input; make sure it is correct; reject bad data
orm | ORM | A tool that lets code use the database without writing SQL by hand. | Use the ORM for simple reads and plain SQL for the big report. | prisma; talk to the database in code; database library
jobqueue | Job queue | A waiting line for work that does not need to finish right now. | Put the welcome email in a job queue so signing up stays fast. | do it later; background tasks; waiting list of work
worker | Background worker | A program that takes jobs from the queue and does them. | Run the video conversion in a background worker. | does the work in the background; helper process
cron | Cron job | A task that runs on a schedule. | Add a cron job that sends the report every Monday at 8. | runs every day; scheduled task; every hour; automatic at a time
cachex | Cache | A fast copy of an answer you already worked out. | Cache the product list for 60 seconds. | saved copy; remember the answer; faster second time; old data showing
invalidate | Cache invalidation | Throwing away a saved copy once it is out of date. | Invalidate the cache when a price changes. | shows old data; not updating; clear the cache; still the old version
crud | CRUD | Create, read, update, delete: the four things most apps do with data. | Generate the CRUD endpoints for plants. | add edit delete; basic actions; create read update delete
`,
  scale: `
traffic | Traffic | How many requests are coming in. | Can this setup handle a traffic spike ten times larger than normal? | visitors; how many people; load; too many users
loadbalancer | Load balancer | It spreads incoming requests over several servers. | Put a load balancer in front of two servers. | spreads the users; shares the work; traffic cop; splits the traffic
horizontal | Horizontal scaling | Adding more machines. | Make the app ready for horizontal scaling: no files saved on the server itself. | more servers; add another one; scale out
vertical | Vertical scaling | Making one machine bigger. | Try vertical scaling first. A bigger database is simpler than two. | bigger server; more memory; more powerful; scale up
autoscale | Autoscaling | Adding and removing machines by itself as traffic changes. | Set up autoscaling between 2 and 10 servers at 70% load. | grows by itself; automatic servers; adds more when busy
replica | Read replica | A copy of the database that only answers questions. | Send the reports to a read replica so checkout stays fast. | database copy; second database; backup that can be read
cacheh | Cache | A memory of recent answers that saves the database from repeat questions. | Add a cache in front of the database for the home page. | saves the answer; redis; less work for the database
cdn | CDN | Copies of your files in many cities, so each visitor gets them from nearby. | Serve the images from a CDN. | copies around the world; faster in other countries; cloudflare
sharding | Sharding | Splitting one huge database into several smaller ones. | Do we really need sharding at 2 million rows? | split the database; too much data for one; divide by customer
failover | Failover | Switching to a spare when something dies. | Test the failover: turn off the main database and see what happens. | backup takes over; spare; switch when it breaks; plan b
stateless | Stateless | A server that remembers nothing between requests, so any server can answer. | Make the servers stateless and keep sessions in a shared store. | does not remember; logged out randomly; any server works
loadtest | Load test | Sending lots of fake traffic to see when it breaks. | Write a load test that climbs to 500 requests a second. | stress test; how many users can it take; fake visitors
`,
  architecture: `
frontend | Front end | The part people see and touch. | This is a front end bug. The data coming back is right. | the part you see; website side; ui; screen part
backendx | Back end | The part that runs on servers: rules, data, accounts. | Move the discount rule to the back end so nobody can cheat it. | behind the scenes; server side; the part you cannot see; logic and database
monolith | Monolith | One app that does everything. The right start for most projects. | Start as a monolith with clear folders. Do not split it yet. | one big app; everything together; all in one; single project
microservices | Microservices | Many small apps that each do one job and talk to each other. | Do we have a real reason to use microservices with a team of two? | many small apps; split it up; separate services
serverlessa | Serverless | You upload functions, someone else runs the machines, and you pay per use. | Write this as a serverless function that runs when a file is uploaded. | no server; functions in the cloud; pay when used; lambda
eventdriven | Event-driven | Parts announce what happened, and others react. | Make it event-driven: "order paid" starts the email and the packing list. | reacts when something happens; triggers; message goes out
gateway | API gateway | One front door that sends each request to the right service. | Put the login check in the API gateway instead of in every service. | front door; single entry; sends it to the right one
broker | Message broker | The post office between services, such as Kafka or RabbitMQ. | Use a message broker so a slow email service does not hold up orders. | middle man; messages between apps; post office; kafka
coupling | Coupling | How much one part breaks when another changes. | Lower the coupling between billing and shipping. | tied together; change one break the other; tangled; depends too much
spof | Single point of failure | One part that takes everything down when it fails. | List every single point of failure in this setup. | if this breaks everything breaks; weak spot; only one
stackx | Tech stack | The set of tools a project is built with. | Suggest a tech stack for a booking app built by one person. | what it is built with; tools and languages; which technologies
fullstack | Full stack | Working on both the front end and the back end. | Build it full stack: the form, the endpoint and the table. | both sides; whole thing; front and back
`,
}
