export default {
  page: `
announce | Announcement bar | A thin strip above everything else, used for one short piece of news. | Add an announcement bar above the header that says shipping is free this week, with a close button. | strip at the very top; banner on top; news bar; promo bar
header | Header | The bar across the top with the logo and main links. Many sites keep it in view while you scroll. | Make the header sticky and give it a solid background once the page has scrolled 10px. | top bar; the top thing; navigation bar; navbar; menu at the top
logo | Logo | The brand mark, almost always at the top left. People expect a click on it to go home. | Link the logo in the header to the home page and keep it 32px tall. | brand picture; company icon; the name in the corner
navlink | Nav link | One of the main links in the header. | Highlight the nav link for the page the visitor is on. | links at the top; menu words; menu items; tabs at the top
hero | Hero section | The first big block on a page. It says what this is and what to do next. | Redesign the hero section: one headline, one short line under it, one button, and a product image on the right. | big first part; the top of the page; main banner; big intro area; first thing you see
headline | Headline | The largest line of text, and the first thing people read. | Shorten the headline to eight words or fewer and lead with what the visitor gets. | big text; main title; big words; the title
sub | Subheading | One or two calmer sentences under the headline that explain it. | Add a subheading under the headline that says who this is for, no longer than 20 words. | smaller text under the title; text below the big text; description line; tagline
cta | Call to action (CTA) | The button for the one thing you most want people to do. | Make the call to action in the hero say "Start free" and repeat it at the bottom of the page. | main button; the big button; sign up button; button that makes people buy
fold | Above the fold | Everything visible before anyone scrolls. | Keep the headline and the call to action above the fold on a 390px wide phone. | what you see first; before scrolling; first screen; visible part
section | Section | A full width block of the page about one topic. | Add a section below the hero that explains the product in three steps, with 96px of space above and below it. | block; big chunk of the page; part of the page; row of content
proof | Social proof | Logos, reviews or numbers that show other people already trust this. | Add social proof under the hero: five customer logos in one grey row. | logos of companies; reviews part; trusted by; testimonials
footer | Footer | The block at the very bottom with small links, contact details and legal text. | Build a footer with four columns of links and the copyright line underneath. | bottom part; bottom of the page; stuff at the bottom; links at the end
`,
  buttons: `
primary | Primary button | The strongest button on the screen. There should be only one. | Make Save the primary button and turn every other button on this page into a secondary one. | main button; colored button; blue button; the important button; filled button
secondary | Secondary button | A quieter button for the next most useful action. | Make Preview a secondary button with a grey fill, so it does not compete with Save. | grey button; other button; less important button; outline button
ghostbtn | Ghost button | A button with no background until you point at it. Good for actions that should stay out of the way. | Turn Cancel into a ghost button. | button with no background; invisible button; text only button; see through button
danger | Destructive button | A button that deletes or ends something, usually red. | Make Delete a destructive button and ask for confirmation before anything is removed. | red button; delete button; dangerous button; warning button
iconbtn | Icon button | A button that is only a picture. It still needs a hidden name for screen readers. | Replace the Share text with an icon button and give it an accessible label. | button with just a picture; round button; heart button; symbol button; little icon you click
disabled | Disabled state | How a button looks when it cannot be pressed yet. | Keep the button disabled until the form is valid, and explain why next to it. | greyed out; faded button; button that does nothing; cannot click it
hover | Hover state | How something changes when the mouse is over it, before clicking. | Add a hover state to the cards: lift them by 2px and darken the border slightly. | when you put the mouse over it; mouse over effect; lights up when you point at it; changes color under the mouse
pressed | Pressed state | How something looks while it is being held down. | Add a pressed state that scales the button to 96% so it feels like it moves. | when you click it; pushing it down; click effect; button goes down; active state
loading | Loading button | A button that shows it is working, and cannot be pressed twice. | Show a spinner inside the button while it saves, disable it, and keep its width the same. | button that spins; saving button; button with a spinner; waiting button
focus | Focus ring | The outline around whatever the keyboard is on. Never remove it without replacing it. | Give every control a visible 3px focus ring when it is reached with the Tab key. | blue outline; box around the button; border when you press tab; outline around it
split | Split button | One button with a main action, plus a small arrow for related ones. | Make Publish a split button, with Schedule and Save as draft under the arrow. | button with an arrow; button with a dropdown; two part button
group | Button group | A few related buttons joined into one block. | Put the align left, center and right buttons into one button group. | buttons stuck together; joined buttons; row of buttons; connected buttons
fab | Floating action button (FAB) | A round button that hovers over the corner of the screen for the main action. | Add a floating action button in the bottom right for writing a new note, 16px from the edges. | round plus button; button in the corner; floating button; plus circle
`,
  slider: `
track | Track | The full line the handle slides along. | Make the slider track 6px tall with fully rounded ends. | the line; slider bar; the grey line; the long bar
fill | Fill | The colored part of the track, from the start up to the handle. | Color the slider fill with the brand blue and leave the rest of the track grey. | colored part; the blue part of the line; progress part; active track
thumb | Thumb | The round handle you drag. | Make the slider thumb 20px wide and let it grow a little while it is dragged. | the dot; the circle you drag; slider handle; knob; the ball on the slider; round thing you drag
hit | Hit area | The invisible zone that reacts to a finger or a mouse. It can be bigger than what you see. | Keep the thumb the same size but increase its hit area to 44px so it is easier to grab on a phone. | hard to tap; hard to click; too small to press; touch area; clickable area; tap target
value | Value label | The number that shows what is currently picked. | Show a value label above the thumb while it is being dragged. | the number; number above it; current amount; what it is set to
min | Minimum and maximum | The lowest and highest amounts you can pick. | Set the slider minimum to $5K and the maximum to $100K, and show both under the track. | lowest and highest; the ends; limits; start and end numbers
step | Step | How far the value jumps with each move. | Set the step to 5 so people can only pick 5, 10, 15 and so on. | jumps; goes up by; how much it moves; increments
ticks | Tick marks | Small marks along the track that show the stops. | Add tick marks to the slider at every 25. | little lines; dots on the line; ruler marks; notches
snap | Snap | When the handle jumps to the nearest stop as you let go. | Make the thumb snap to the nearest tick mark when it is released. | jumps into place; locks on; sticks to the marks; magnet effect
range | Range slider | A slider with two handles, for picking a from and a to. | Turn the price filter into a range slider with two thumbs. | slider with two dots; two handles; from and to slider; between two numbers
`,
  forms: `
label | Label | The name of a field, always visible beside or above it. | Put a visible label above every input and do not rely on the placeholder. | name of the box; text above the box; field name; word above the input
input | Text input | A box you type one line into. | Make the text inputs 44px tall with 16px text, so iPhones do not zoom in when they are tapped. | text box; the box you type in; field; typing box; text field
placeholder | Placeholder | Faint example text that disappears as you type. | Use the placeholder for an example such as name@example.com, not for instructions. | grey text in the box; fake text; example text inside; text that disappears when you type
helper | Helper text | A short hint under a field. | Add helper text under the password field that says it needs at least 12 characters. | small text under the box; hint; tip below the field; explanation under it
error | Validation error | The message that says what is wrong with an answer and how to fix it. | Show a validation error under the field when someone leaves it, and say exactly how to fix it. | red text; error under the box; wrong email message; it turns red
required | Required field | A field that must be filled in before the form can be sent. | Mark the optional fields instead of the required fields, because most are required. | red star; must fill in; asterisk; mandatory
select | Select | A box that opens a list so you can pick one option. | Use a select for the country and let people type to filter the list. | dropdown; drop down list; pick from a list; choose one box
checkbox | Checkbox | A small square for yes or no, or for picking several things from a list. | Use a checkbox for agreeing to the terms and leave it unticked by default. | tick box; square you tick; check mark box; pick many
radio | Radio buttons | A set of circles where only one can be picked. | Use radio buttons for the three plans so people can compare them all at once. | circles you pick; round options; pick only one; choose one circle
toggle | Toggle | A switch that turns something on or off right away, without a Save button. | Use a toggle for email notifications and apply the change immediately. | on off switch; slidy switch; iphone switch; flip switch; switch
stepper | Stepper input | A number with a minus and a plus beside it. | Use a stepper input for the number of guests, from 1 to 8. | plus and minus buttons; number with plus minus; quantity thing; count up and down
textarea | Text area | A larger box for writing several lines. | Make the message field a text area that grows as people type, up to 8 lines. | big text box; box for long text; comment box; message box
submit | Submit button | The button that sends the whole form. | Label the submit button "Create account", not "Submit". | send button; done button; button at the end of the form
autofill | Autofill | When the browser fills in saved details for you. | Set the autocomplete attributes on this form so autofill works for name, email and address. | fills itself in; saved address; remembers my details; auto complete my info
`,
  overlays: `
modal | Modal | A window on top of the page that must be dealt with before you can carry on. | Open the edit form in a modal, close it with Escape, and return focus to the button that opened it. | popup; pop up window; dialog; box in the middle; window that appears
scrim | Scrim | The dark see-through layer between a modal and the page behind it. | Add a black scrim at 45% opacity behind the modal, and close the modal when it is clicked. | dark background; dark part behind the popup; background goes dark; dimmed page; overlay; backdrop
closebtn | Close button | The X that gets rid of a window. | Add a close button to the top right corner of the modal with a 44px hit area. | the x; x in the corner; exit button; cross
drawer | Drawer | A panel that slides in from the side. | Show the cart in a drawer that slides in from the right and is 400px wide. | side panel; slides from the side; side menu that opens; sliding panel; sheet
popover | Popover | A small panel attached to the thing you clicked. | Open the filter options in a popover under the Filter button. | little box next to the button; small popup; bubble with options; mini window
tooltip | Tooltip | A tiny label that appears when you point at something. It should never hold anything essential. | Add a tooltip with the full name to every icon button, after a 400ms delay. | text when you hover; little black label; hint when you point; hover text
toast | Toast | A short message that appears, then leaves by itself. | Show a toast that says "Saved" at the bottom for 4 seconds, with an Undo button. | little message that pops up; notification that disappears; saved message; snackbar; black box at the bottom
menu | Dropdown menu | A list of actions that opens from a button. | Put Rename, Duplicate and Delete in a dropdown menu behind the three dots. | list that drops down; options list; list under the button; right click menu
alert | Confirmation dialog | A small modal that asks "are you sure?" before something serious. | Ask for a confirmation dialog before deleting, and name the thing that will be deleted. | are you sure popup; confirm box; yes or no window; warning popup
banner | Banner | A message across the page that stays until it is dealt with. | Show a banner at the top when the payment fails, with a link to fix it. | message across the top; yellow strip; warning bar; alert bar
zindex | Z-index | The number that decides what sits on top of what. | The dropdown menu is hidden behind the header. Fix the z-index so the menu sits on top. | on top of; behind the other thing; layers; it is hidden behind; wrong thing in front
`,
  nav: `
sidebar | Sidebar | A column of links down the side of an app. | Add a sidebar with five links that collapses to icons below 1000px. | menu on the left; left panel; side menu; column on the side
active | Active state | How the link for the current page stands out from the rest. | Give the sidebar link for the current page an active state with a tinted background. | highlighted link; the one you are on; selected menu item; current page
breadcrumb | Breadcrumbs | A small trail that shows where you are and lets you step back up. | Add breadcrumbs above the page title: Home, Orders, then the order number. | path at the top; home > shop > shoes; links with arrows between; where am i trail
tabs | Tabs | Buttons that switch between views in the same place. | Split the settings page into three tabs: Profile, Billing and Team. | switch between sections; folder tabs; buttons that change the page part; views at the top
pagination | Pagination | Splitting a long list into numbered pages. | Add pagination to the orders table with 25 rows per page. | page numbers; next page buttons; 1 2 3 at the bottom; pages of results
infinite | Infinite scroll | More items load as you reach the bottom, without a next button. | Replace the pagination with infinite scroll that loads 20 more photos at a time. | keeps loading; endless page; loads more when you scroll; never ends like instagram
hamburger | Hamburger menu | The three line button that opens the menu on small screens. | Collapse the nav links into a hamburger menu below 768px. | three lines; menu button on phones; the lines icon; mobile menu
search | Search bar | The field for finding things on the site. | Add a search bar to the header that shows results as people type. | search box; magnifying glass; find box; look up field
palette | Command palette | A search box, opened with a shortcut, that can jump anywhere and do anything. | Add a command palette that opens with Command K and lists every page and action. | cmd k; search everything popup; keyboard menu; spotlight thing
wizard | Step indicator | Shows which step of a longer process you are on. | Add a step indicator to checkout: Cart, Address, Payment, Done. | step 1 2 3; progress dots; circles with numbers; how many steps left
backtop | Back to top button | A small button that jumps to the start of a long page. | Show a back to top button after two screens of scrolling. | arrow up; go up button; jump to the top
`,
  cards: `
card | Card | A box that holds one thing: a product, a person, a post. | Show each recipe as a card with a photo, a title and the cooking time. | box with a picture; tile; rectangle with info; product box; square
thumbnail | Thumbnail | A small version of a picture, used as a preview. | Crop every thumbnail to a 4:3 ratio so the row lines up. | small picture; preview image; little photo; cover image
meta | Metadata | Small secondary details such as the date, author or length. | Put the metadata on one grey line under the title: date, then reading time. | small grey text; date and author; extra info; details under the title
avatar | Avatar | A small round picture that stands for a person. | Show the person's initials when there is no avatar photo. | profile picture; round photo; face circle; user picture; pfp
badge | Badge | A small number or dot that says something is new or waiting. | Put a red badge with the unread count on the bell, and show 9+ above nine. | red dot; little red number on the bell; notification number; number bubble; counter
chip | Chip | A small rounded label you can press to filter or remove something. | Show the active filters as chips with an X to remove each one. | little pill; tag; filter button; rounded label; small oval button
kebab | Overflow menu | The three dots that hide the less common actions. | Move Archive and Report into an overflow menu on each card. | three dots; dot dot dot; more button; kebab menu; more options
gridview | Grid view | Items side by side in rows and columns. Best when pictures matter. | Show the photos in a grid view, three across on a laptop and one on a phone. | boxes next to each other; tiles; gallery; squares layout
listview | List view | Items stacked one per line. Best when text matters. | Add a list view that shows more rows and hides the pictures. | rows; one under the other; lines; stacked layout
masonry | Masonry layout | A grid where items keep their own height and pack together like bricks. | Use a masonry layout for the photos, so nothing gets cropped. | pinterest layout; different heights; bricks; uneven grid
carousel | Carousel | A row of items you slide through sideways. | Turn the reviews into a carousel with arrows, and never move it automatically. | slideshow; sliding pictures; swipe through images; arrows left and right; image slider
truncate | Truncation | Cutting long text short with three dots. | Use truncation after two lines so every card stays the same height. | text with ... at the end; cut off text; dot dot dot at the end; text too long
rating | Rating | A score shown with stars or a number. | Show the rating as a number with one star, followed by the number of reviews. | stars; review score; five stars
`,
  states: `
skeleton | Skeleton screen | Grey shapes that stand in for the content while it loads. | Show a skeleton screen that matches the final layout while the list is loading. | grey boxes while it loads; loading placeholder; grey bars; shimmer; fake content loading
shimmer | Shimmer | The light that sweeps across a skeleton to show something is happening. | Add a slow shimmer to the skeleton, one pass every 1.5 seconds. | shiny moving effect; light moving across; glowing loading; wave animation
spinner | Spinner | A turning circle that means "please wait". Best for waits of a second or two. | Show a spinner only if loading takes longer than 300ms. | spinning circle; loading circle; loading wheel; round loading thing
progress | Progress bar | A bar that fills up to show how much is done. | Use a progress bar for the upload and show the percentage. | loading bar; bar that fills up; how much is left; percentage line
empty | Empty state | What a screen shows when there is nothing in it yet. | Design an empty state for the inbox: one friendly line and a button to create the first message. | nothing here yet; blank page; no items message; empty screen; no results
errorstate | Error state | What a screen shows when something went wrong. | Add an error state that says what failed in plain words and offers a Retry button. | something went wrong; broken screen; failed to load; error page
retry | Retry | A button that tries the failed thing again. | Add a Retry button to the error state, and retry twice automatically before showing it. | try again; reload button; do it again
success | Success state | The moment that confirms it worked. | Show a success state after payment with the order number and what happens next. | it worked screen; green check; done message; thank you page
offline | Offline state | What the app shows when there is no internet. | Show a small offline state at the top and keep the saved notes readable. | no internet; no wifi message; lost connection; not connected
optimistic | Optimistic update | Showing the result right away, before the server has confirmed it. | Use an optimistic update for likes, and undo it if the request fails. | instant like; shows before saving; feels instant; do not wait for the server
partial | Partial state | Only some of the content is there: a profile with no photo, or a list with one item. | Check how the page looks in a partial state, with one item and no picture. | half filled; missing picture; only one item; not enough content
`,
  table: `
colhead | Column header | The title at the top of a column. | Right align the number columns together with their column headers. | title of the column; top row; names at the top; header row
sort | Sort | Putting rows in order by one column. | Let people sort by any column, and show an arrow on the one in use. | arrow in the table; put in order; order by; a to z; click the title to order
row | Row | One line of the table: one order, one person, one thing. | Make the whole row clickable and open the order in a side panel. | line; one entry; horizontal line of data; record
cell | Cell | The single box where a row and a column meet. | Let people edit a cell by double clicking it. | one box; square in the table; single field
rowselect | Row selection | Ticking rows so you can do something to all of them at once. | Add row selection with checkboxes, and a checkbox in the header that picks every row. | tick many; select all; check boxes on the left; choose several
bulk | Bulk action | One action applied to every row you picked. | When rows are selected, show a bulk action bar with Export and Delete. | do it to all of them; delete many at once; mass edit; bar that shows up when you tick
filter | Filter | Hiding the rows that do not match. | Add a filter for order status and keep it in the page address, so it can be shared. | show only some; narrow down; hide the rest; only show paid
stickyhead | Sticky header | A header row that stays put while the rows scroll under it. | Make the table header sticky so the column names stay visible. | top row stays; frozen row; header that follows; stuck at the top
status | Status label | A small colored word that says what state something is in. | Show the order status as a status label: green for paid, amber for pending, red for failed. | colored word; green paid thing; colored tag in the table; state badge
total | Summary row | A row at the end that adds everything up. | Add a summary row with the total amount for the rows that are visible. | total at the bottom; sum line; last row; adds it up
density | Density | How tightly the rows are packed. | Add a density option: compact rows of 32px or comfortable rows of 48px. | rows too far apart; rows closer together; tighter table; more rows on the screen
export | Export | Saving the data as a file to use somewhere else. | Add an Export button that downloads the filtered rows as a CSV file. | download as excel; save to a file; get the data out; csv button
`,
  charts: `
xaxis | X axis | The line along the bottom, often time or categories. | Show only every second month on the x axis so the names do not overlap. | bottom line; dates at the bottom; horizontal line; names under the bars
yaxis | Y axis | The scale up the side that says how much. | Start the y axis at zero, so the bars are not misleading. | numbers on the side; vertical line; left side numbers; scale
gridline | Gridlines | Faint lines behind the data that help you read a value. | Keep only the horizontal gridlines and make them very light. | lines in the background; faint lines; lines behind the graph
series | Series | One set of numbers in a chart: one line, or one color of bars. | Add a second series for last year in a lighter color. | second line; another color; one of the lines; group of data
datapoint | Data point | A single value: one bar, one dot. | Highlight the highest data point and label it. | one dot; one bar; single value; a point on the line
legend | Legend | The key that says which color means what. | Remove the legend and label each line directly instead. | color key; what the colors mean; little colored squares; names of the lines
charttip | Chart tooltip | The small box with exact numbers that follows the mouse. | Add a chart tooltip that shows the month and the exact amount. | box when you hover the graph; numbers when you point at it; hover info on chart
bar | Bar chart | Compares amounts side by side. | Use a bar chart to compare sales per city, sorted from high to low. | blocks; columns graph; bars going up; compare amounts
line | Line chart | Shows how something changes over time. | Use a line chart for weekly visitors over the last year. | graph with a line; goes up and down; trend; over time graph
donut | Donut chart | Shows shares of a whole. Hard to read with more than four slices. | Use a donut chart only for the split between free and paid users. | pie chart; circle graph; ring chart; percentages in a circle
annotation | Annotation | A note on the chart that explains something in the data. | Add an annotation where the price changed, so the jump makes sense. | note on the graph; label with an arrow; comment on the chart; explain the spike
stat | Stat tile | One important number on its own, with how it changed. | Put three stat tiles above the chart: visitors, orders and revenue, each compared with last week. | big number; number box; kpi; total at the top; metric card
sparkline | Sparkline | A tiny line chart with no axes that sits next to a number. | Add a sparkline of the last 30 days beside each number. | tiny graph; mini chart; small line next to the number; little squiggle
`,
}
