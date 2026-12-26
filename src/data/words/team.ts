export default {
  plan: `
backlog | Backlog | The list of everything you might do, in order. | Sort the backlog by how much time each item saves a customer. | to do list; list of ideas; later; wish list
ticket | Ticket | One piece of work, written down. | Split this into tickets that each take less than a day. | task; card; issue; jira thing
column | Kanban board | Columns that show where each piece of work is: to do, doing, done. | Make a kanban board with four columns and let me drag cards. | trello; columns with cards; to do doing done; board
wiplimit | Work in progress limit | The most things you allow at once, so things get finished. | Set a work in progress limit of 2 in Doing. | too many things at once; doing too much; limit the tasks
sprint | Sprint | A fixed stretch, often two weeks, with a chosen set of work. | Plan a two week sprint from the top of the backlog. | two weeks of work; cycle; iteration
userstory | User story | A need written from the user's side. | Write it as a user story: as a parent, I want to pause deliveries, so that food is not wasted. | as a user i want; what the user needs; feature request
mvp | Minimum viable product (MVP) | The smallest version that teaches you something real. | Cut this down to an MVP I can show five people next week. | first version; simplest version; bare minimum; v1
scope | Scope | What is in and what is out. | Write the scope: three things we will build and three we will not. | how much to build; what is included; limits of the project
creep | Scope creep | The project quietly growing while you build it. | That sounds like scope creep. Put it in the backlog. | keeps growing; one more thing; getting too big
estimate | Estimate | A guess at how big something is. | Give me a rough estimate and tell me what could make it wrong. | how long will it take; how big; points; guess
blocker | Blocker | Something that stops the work completely. | List the blockers first, then what you can do without me. | stuck; waiting on; cannot continue; in the way
definition | Definition of done | The checklist that makes "done" mean the same to everyone. | Our definition of done: tested, reviewed, live and written down. | when is it finished; really done; checklist
milestone | Milestone | A big point on the way that you can celebrate. | Set a milestone: first paying customer by March. | big step; deadline; goal date; checkpoint
prd | Requirements document (PRD) | A short text on what to build, for whom and why. | Write a one page PRD before you write any code. | spec; plan document; what to build; requirements
retro | Retrospective | A talk about what went well and what to change. | Give me five questions for a retrospective. | look back; what went wrong; lessons; after the sprint
`,
  growth: `
funnel | Funnel | The steps people go through, with fewer left at each one. | Draw the funnel from first visit to payment and show where people leave. | steps to buying; where people drop off; how many make it
visitor | Unique visitor | One person, however many times they come. | Count unique visitors per week, not page views. | how many people; traffic; users who came
conversion | Conversion rate | The share of people who do what you hoped. | Raise the conversion rate of the sign up page. Start with the headline. | how many buy; percent who sign up; turning visitors into customers
dropoff | Drop-off | The people lost at one step. | The biggest drop-off is at the address form. Cut it to three fields. | people leave here; losing people; quit halfway
activation | Activation | The moment a new user first gets the value. | Our activation is the first watered plant. Get people there in two minutes. | aha moment; first win; when they get it; real first use
retention | Retention | The share of people who come back. | Show retention by week for people who joined in March. | come back; keep using it; stay; returning users
churn | Churn | The share of customers who leave. | Ask everyone who cancels one question, so we can understand churn. | cancel; leaving; losing customers; quit
abtest | A/B test | Two versions shown to different people to see which works better. | Set up an A/B test for the button text. Tell me how many visitors it needs. | compare two versions; test which is better; split test
significance | Statistical significance | How sure you can be that a difference is not luck. | Is this result statistically significant with 40 sign ups on each side? | is it real or luck; enough people; can i trust it
cohort | Cohort | A group that started at the same time. | Compare the January cohort with the February one. | group of users; people who joined in march; same month
onboarding | Onboarding | The first minutes that show a new person around. | Shorten the onboarding to one question and one action. | first time setup; tutorial; welcome screens; intro
event | Tracking event | A note sent each time someone does a thing. | Add a tracking event for "plant added", without any personal details. | track clicks; analytics; know what people press
northstar | North star metric | The one number that best shows people get value. | Suggest a north star metric for a habit app. | main number; most important stat; what we watch
cac | Acquisition cost (CAC) | What you spend to win one customer. | Work out the acquisition cost: $400 of ads brought 16 customers. | cost per customer; ad cost; how much to get a user
`,
  payments: `
checkout | Checkout | The steps between the cart and "paid". | Cut the checkout down to one page. | pay page; buying steps; cash register; order page
gateway | Payment processor | The company that moves the money, such as Stripe or PayPal. | Connect a payment processor and keep card numbers off our server. | stripe; paypal; takes the cards; payment company
tokenize | Tokenization | Swapping a card number for a safe stand-in. | Use tokenization, so the card number never touches our server. | do not store the card; safe card number; card token
testcard | Test card | A fake card number for trying things out. | Try the declined payment too, with the right test card. | fake credit card; 4242; try without paying; sandbox
authorize | Authorization hold | The bank sets the money aside, but it has not moved yet. | Authorize when the order is placed and capture when it ships. | pending payment; money on hold; reserved
capture | Capture | The moment the money is really taken. | Capture the payment when the parcel leaves. | take the money; charge now; complete the payment
declined | Declined payment | The bank says no. | Show what to try next when a payment is declined, and keep the cart. | card did not work; payment failed; refused
refund | Refund | Sending the money back. | Add a refund button for the last 30 days, with a reason. | give the money back; return; money back
subscription | Subscription | Paying again every month or year. | Add a monthly subscription with a 14 day free trial. | monthly payment; recurring; membership; pays every month
trial | Free trial | Time to use it before paying. | Send an email three days before the free trial ends. | try for free; first weeks free; before paying
dunning | Dunning | Trying again, politely, when a renewal fails. | Set up dunning: three tries over a week, with an email each time. | card expired; retry the payment; failed renewal
idempotency | Idempotency key | A tag that stops one payment from being made twice. | Send an idempotency key so a double click cannot charge twice. | charged twice; double payment; clicked twice; duplicate order
receipt | Receipt | Proof of what was paid. | Email a receipt with the tax on its own line. | bill; proof; invoice; order email
paywall | Paywall | The point where free ends. | Put the paywall after the third plant, not at the door. | pay to continue; locked part; upgrade screen; premium
`,
  seo: `
seox | SEO | Work that helps people find your page through search. | Check this page for SEO and list the three biggest fixes. | show up on google; get found; rank higher; google traffic
titletag | Title tag | The name of the page in search results and in the browser tab. | Write a title tag under 60 characters with the main phrase first. | blue link; page title; name in the tab; headline on google
metadesc | Meta description | The short text under the title in search results. | Write a meta description of about 150 characters that says why to click. | grey text on google; summary; text under the link
snippet | Search result | One entry on the results page. | How will this page look as a search result on a phone? | google entry; how it looks on google; listing
serp | Search results page | The page you get after searching. | What kinds of pages are on the first search results page for this phrase? | google page; first page of google; list of results
keyword | Keyword | The words people type when they look for you. | Find ten keywords a beginner would use for this. | search words; what people search; phrase
ogimage | Social preview (Open Graph) | The picture and text that show when a link is shared. | Add Open Graph tags and a 1200 by 630 image. | link preview; picture when i share it; whatsapp preview; share image
favicon | Favicon | The tiny icon in the browser tab. | Make a favicon that is still clear at 16 pixels. | tab icon; little logo in the tab; small icon
crawler | Crawler | The robot that reads your pages for a search engine. | Can a crawler read this page if JavaScript is turned off? | google bot; robot that reads the site; spider
sitemap | Sitemap | A file listing all your pages for search engines. | Generate a sitemap at every deploy. | list of pages; sitemap.xml; tell google my pages
robots | robots.txt | A file that asks robots which pages to skip. | Block the admin pages in robots.txt. | hide from google; do not index; tell robots no
structured | Structured data | Extra labels that let search show stars, prices and dates. | Add structured data for a recipe with time and rating. | stars on google; price in the search result; rich results; schema
backlink | Backlink | A link to your site from another site. | Suggest five honest ways to earn backlinks. | other sites link to me; links from others
canonical | Canonical URL | Which address counts when the same page has several. | Add a canonical URL, because filters create copies of this page. | duplicate pages; the main link; same page two links
`,
  access: `
screenreader | Screen reader | A program that reads the page out loud for people who cannot see it. | Check this page with a screen reader and fix whatever it announces wrong. | reads the page out loud; for blind people; voiceover; talking browser
alttext | Alt text | A short description of a picture. | Write alt text for each photo that says what matters in it. | describe the picture; image description; text for images
semantichtml | Semantic HTML | Using the tag that means what it is: button, nav, heading. | Replace the clickable divs with semantic HTML. | proper tags; real button; right html; meaning
aria | ARIA label | A hidden name for things that show no text, such as an icon button. | Give the icon buttons ARIA labels. | hidden label; name for the icon; accessible name; aria
keyboardnav | Keyboard navigation | Using the whole page without a mouse. | Make the menu work with keyboard navigation: Tab, arrows, Enter, Escape. | without a mouse; tab key; use the arrows; keyboard only
focusorder | Focus order | The order things are reached with the Tab key. | The focus order jumps around. Make it follow the page. | tab goes to the wrong place; jumps around; order of tabbing
focustrap | Focus trap | Keeping the keyboard inside an open window until it closes. | Add a focus trap to the modal and return focus when it closes. | tab goes behind the popup; stays inside the window; keyboard stuck
contrasta | Contrast | How clearly text stands out from its background. Aim for 4.5 to 1. | Fix the contrast of the grey labels. They need 4.5 to 1. | hard to read; too light; faint text
colorblind | Color alone | Never use color as the only signal, because not everyone sees it. | Do not rely on color alone. Add an icon and a word to the error. | color blind; red and green; only shown by color
landmark | Landmark | Named areas such as header, main and footer that people can jump to. | Wrap the content in landmarks: header, nav, main, footer. | areas of the page; main part; jump to a section
skiplink | Skip link | A hidden link that jumps past the menu to the content. | Add a skip link as the first thing on the page. | jump to content; skip the menu; skip navigation
captions | Captions | The words of a video, on the screen. | Add captions to the video, including the important sounds. | subtitles; text on the video; for deaf people
wcag | WCAG | The rulebook for accessible websites. Level AA is the usual target. | Check this page against WCAG 2.2 level AA and list what fails. | accessibility rules; legal rules for websites; standard; a11y
`,
}
