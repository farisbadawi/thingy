export default {
  spacing: `
margin | Margin | The empty space outside a box that pushes other things away. | Add 24px of margin above each section title. | space around it; push it down; gap outside; move it away from the others
padding | Padding | The empty space inside a box, between its edge and what it holds. | Increase the padding inside the card from 12px to 24px so the text can breathe. | space inside the box; text too close to the edge; breathing room; inner space
border | Border | The line drawn around a box. | Give the cards a 1px light grey border instead of a shadow. | outline of the box; line around it; edge line; frame
gap | Gap | The even space between items in a row, column or grid. | Set the gap between the cards to 16px. | space between things; distance between boxes; too close together; spread them out
content | Content | The thing inside the box: the text, the picture. | Let the box grow with its content instead of having a fixed height. | the stuff inside; text in the box; what it holds
maxwidth | Max width | The widest something may get, however big the screen is. | Give the article a max width of 680px and center it. | too wide on my monitor; stretches too much; stop it getting wider; limit the width
whitespace | White space | Empty room left on purpose so the eye knows what belongs together. | Use more white space around the headline and less decoration. | empty space; looks cramped; too crowded; airy; clean
scale8 | Spacing scale | A short list of allowed sizes, so spacing is never random. | Use a spacing scale of 4, 8, 16, 24, 32 and 48px everywhere. | 8 point grid; same spacing everywhere; spacing looks random; consistent gaps
bleed | Full bleed | When something runs right to the edge of the screen, ignoring the side margins. | Make the hero photo full bleed and keep the text inside the normal width. | edge to edge; full width picture; touches the sides; no space on the sides
offcenter | Inset | How far something sits in from an edge. | Place the close button with a 16px inset from the top and right. | distance from the edge; not touching the corner; in from the side
`,
  flex: `
flexbox | Flexbox | The CSS tool for lining items up in one row or one column. | Use flexbox to put the logo on the left and the links on the right. | line things up; put them side by side; in a row; next to each other
direction | Flex direction | Whether items go across (row) or down (column). | Set the flex direction to column on phones and row on larger screens. | sideways or down; stack them; row or column; on top of each other
mainaxis | Main axis | The direction the items flow in. Justify works along it. | Space the buttons evenly along the main axis. | the way they go; along the row; left to right line
crossaxis | Cross axis | The direction across the flow. Align works along it. | Center the icon on the cross axis so it lines up with the text. | up and down of the row; the other direction; across the row
justify | Justify content | How items share the space along the main axis. | Justify the header with space between, so the logo and the menu sit at opposite ends. | push to the right; spread out evenly; opposite sides; center sideways
align | Align items | How items line up across the row: top, middle, bottom or stretched. | Align the icon and the label in the center vertically. | center vertically; not lined up; line up the tops; middle of the row; icon is too low
wrap | Wrap | Letting items drop to the next line when they run out of room. | Let the tags wrap onto a second line instead of scrolling sideways. | go to the next line; falls off the side; does not fit; next row
grow | Flex grow | Letting one item stretch to fill the space that is left. | Let the search box grow to fill the space between the logo and the buttons. | fill the rest; take up remaining space; stretch it; make it as wide as possible
item | Flex item | One of the things inside the flex container. | Stop this flex item from shrinking, so the avatar stays round. | one of the boxes; child; thing in the row; squished
centered | Centered | Exactly in the middle, both ways. | Center the message in the middle of the screen, both horizontally and vertically. | put it in the middle; dead center; middle of the page
`,
  grid: `
columns | Columns | The invisible vertical lanes that content sits in. | Use three columns on a laptop, two on a tablet and one on a phone. | side by side; three across; lanes; how many in a row
gutter | Gutter | The empty strip between columns. | Set the gutters to 24px on desktop and 16px on phones. | space between columns; gap between the lanes
viewport | Viewport | The visible part of the page, which is the size of the browser window. | Make the first section as tall as the viewport. | screen size; window size; what you can see; visible area
breakpoint | Breakpoint | The width where the layout changes. | Add a breakpoint at 768px where the sidebar moves under the content. | when it switches to mobile; changes at a size; where the layout jumps; phone version starts
responsive | Responsive design | One layout that rearranges itself to suit any screen. | Make this page responsive and check it at 390, 768 and 1440px wide. | works on phones; looks bad on mobile; fits every screen; adapts to the screen
mobilefirst | Mobile first | Designing the phone layout first, then adding to it for bigger screens. | Write the CSS mobile first and add columns with min-width media queries. | start with the phone; phone version first; small screens first
span | Column span | When one item takes up more than one column. | Let the featured post span two columns. | one bigger box; twice as wide; takes two spots; wider than the rest
fluid | Fluid width | A width that is a share of the screen, not a fixed number. | Make the cards a fluid width so they shrink with the window. | stretchy; percent width; resizes smoothly; not a fixed size
overflow | Overflow | Content that is too big for its box and sticks out. | Something causes horizontal overflow at 390px. Find it and fix it. | sticks out; goes off the screen; scrolls sideways; cut off; spills out of the box
ratio | Aspect ratio | The shape of a box: its width compared with its height. | Keep every image at a 16 by 9 aspect ratio and crop what does not fit. | shape of the picture; stretched image; squashed photo; wide or square
container | Container | The wrapper that holds the layout and keeps it centered. | Put the page inside a container that is at most 1200px wide. | the box around everything; wrapper; outer box; main div
`,
  type: `
typeface | Typeface | The design of the letters. A font is one weight or size of it. | Change the typeface of the headings to something with more character. | font; letter style; the lettering; different writing
size | Font size | How big the letters are. Body text should be at least 16px. | Raise the body font size to 17px and the main title to 56px. | bigger text; too small to read; letter size
weight | Font weight | How thick the letters are, from 100 (thin) to 900 (black). | Set the headings to a font weight of 700 and the labels to 500. | bold; thicker letters; thin text; make it heavier
lineheight | Line height | The distance from one line of text to the next. | Set the line height of the paragraphs to 1.6. | space between lines of text; lines too close; text looks squished; leading
tracking | Letter spacing | The space added between all letters. | Tighten the letter spacing of the big headline to minus 2 percent. | letters too far apart; space between letters; tighter text; tracking
kerning | Kerning | Fixing the space between two particular letters, such as A and V. | Fix the kerning between the A and the V in the logo. | two letters look too far apart; gap in the logo letters; uneven letters
baseline | Baseline | The invisible line that letters sit on. | Align the price and the small "per month" on the same baseline. | bottom of the text; line letters sit on; text not level; small text sits too high
xheight | X-height | How tall the small letters are. Fonts with a tall one look bigger. | Pick a typeface with a tall x-height, so the small labels stay readable. | small letters look tiny; height of lowercase; font looks small
measure | Line length | How many characters fit on one line. 45 to 75 reads best. | Limit the line length of the article to about 65 characters. | lines too long; text too wide; hard to read paragraph; narrow the text
serif | Serif | Letters with little feet at the ends. Often feels classic. | Use a serif for the article text and a sans serif for the buttons. | letters with feet; newspaper font; fancy old font; like times new roman
sans | Sans serif | Letters without the little feet. Often feels modern. | Use one sans serif family for the whole interface. | plain letters; no feet; clean font; like helvetica; modern font
mono | Monospace | Letters that are all the same width, as in code. | Show the order code in a monospace font so the characters line up. | code font; typewriter font; hacker font; same width letters
tabular | Tabular numbers | Digits of equal width, so columns line up and counters do not jiggle. | Use tabular numbers in the table and the timer. | numbers jump around; numbers do not line up; wobbling timer
`,
  color: `
hue | Hue | Which color it is: red, green, blue. Measured around a wheel from 0 to 360. | Shift the hue of the brand blue a little toward purple. | the actual color; more red; different color; which color
saturation | Saturation | How strong the color is, from grey to vivid. | Lower the saturation of the background so the photos stand out. | too bright; washed out; more vivid; less intense; dull color
lightness | Lightness | How close the color is to white or black. | Raise the lightness of the grey text background to 96%. | darker; lighter; brightness; make it paler
hex | Hex code | A color written as # and six characters. | Use the hex code #2563EB for links. | color number; code with a hashtag; color code; exact color
contrast | Contrast ratio | How different two colors are in brightness. Normal text needs at least 4.5 to 1. | Raise the contrast ratio of the grey text to at least 4.5 to 1. | hard to read text; light grey on white; text is too faint; not visible enough
accent | Accent color | The one color that marks what matters or can be clicked. | Use the accent color only for buttons, links and the active tab. | main color; brand color; pop of color; highlight color
neutral | Neutrals | The greys that make up most of the screen. | Build the interface from five neutrals and one accent color. | greys; background colors; boring colors; off white
tint | Tint | A color mixed with white. | Use a light tint of the accent color behind the selected row. | lighter version; pale blue; soft background color; pastel
shade | Shade | A color mixed with black. | Use a darker shade of the accent color when a button is pressed. | darker version; deep blue; dark tone
palette | Palette | The full set of colors a product is allowed to use. | Create a palette with nine steps from light to dark for each color. | color scheme; set of colors; theme colors; which colors to use
semantic | Semantic colors | Colors with a job: red for errors, green for success, amber for warnings. | Add semantic colors for success, warning and error, and never use them for decoration. | red for bad green for good; warning yellow; status colors
opacity | Opacity | How see-through something is, from 0% to 100%. | Set the opacity of the watermark to 20%. | see through; transparent; faded; half visible; ghosted
gradient | Gradient | A smooth blend from one color to another. | Replace the flat header with a very subtle gradient, top to bottom. | fades from one color to another; blend of colors; two colors mixed; ombre
`,
  depth: `
shadow | Drop shadow | The soft darkness under a box that makes it look lifted. | Give the menu a soft drop shadow: 12px down, 32px blur, 12% black. | shadow; makes it float; 3d look; stands out from the page
elevation | Elevation | How high something seems to sit above the page. Higher things get bigger, softer shadows. | Use three levels of elevation: page, card and modal. | how high it floats; layers; above the page; lifted
spread | Shadow blur | How soft the edge of the shadow is. | Double the blur of the shadow so it looks softer and less harsh. | soft shadow; hard edge shadow; harsh shadow; fuzzy edge
radius | Border radius | How round the corners are. | Set the border radius to 16px on cards and 10px on buttons. | rounded corners; round the edges; curvy corners; less sharp
glass | Backdrop blur | Frosted glass: whatever is behind the panel goes blurry. | Give the header a backdrop blur of 16px with a white background at 70%. | frosted glass; blurry background; see through blur; apple glass look; glassmorphism
hairline | Hairline | The thinnest line a screen can draw, used to divide things quietly. | Separate the rows with hairlines instead of boxes. | very thin line; divider; separator; light line between
inner | Inner shadow | A shadow inside the box, so it looks pressed in. | Add an inner shadow to the input so it looks slightly sunken. | shadow inside; pressed in look; sunken; dented
glow | Glow | A colored light around something. Easy to overdo. | Remove the glow around the buttons and use a plain hover color. | shining edge; neon; light around it; halo
flat | Flat design | A style with no shadows or shine, only shape and color. | Restyle this in a flat design: no shadows and no gradients. | simple look; no shadows; plain style; 2d
skeuo | Skeuomorphism | Making a screen thing look like the real object, such as a leather notebook. | Give the volume knob a skeuomorphic look, with metal and a real shadow. | looks like the real thing; realistic buttons; old iphone look; real texture
layer | Stacking order | Which things sit in front of which. | Check the stacking order: page, sticky header, menu, modal, toast. | what is on top; in front; behind; order of layers
`,
  hierarchy: `
hier | Visual hierarchy | Making the most important thing look the most important. | Improve the visual hierarchy: the price should be the first thing people notice. | everything looks the same; what to look at first; nothing stands out; make it pop
focal | Focal point | The one spot the eye lands on first. | Make the product photo the focal point and shrink everything around it. | main thing to look at; center of attention; eye catching part
scalec | Scale contrast | Using clearly different sizes, instead of nearly the same. | Add scale contrast: make the title three times the size of the body text. | bigger title; sizes too similar; make it pop; bold big text
alignment | Alignment | Lining edges up so the layout feels tidy. | Fix the alignment: everything in the card should share one left edge. | not lined up; crooked; messy edges; off by a bit; line up the left side
proximity | Proximity | Things that belong together sit close together. | Use proximity: move each label closer to its own field than to the one above. | group related things; which label goes with which; too spread out; belongs together
consistency | Consistency | The same thing looks and works the same everywhere. | Check the app for consistency: button sizes, corner radius and spacing. | everything looks different; mismatched; all the same style; does not match
clutter | Clutter | Too many things fighting for attention. | Reduce the clutter: remove the borders and icons that carry no information. | too busy; messy; too much going on; crowded; overwhelming
balance | Balance | Visual weight spread so the layout does not feel like it tips over. | Improve the balance: the left side feels heavy compared with the right. | one side too heavy; lopsided; uneven; feels off
scan | Scannable | Easy to understand from a quick look, without reading every word. | Make this page scannable with short headings and one idea per paragraph. | wall of text; too much to read; quick to read; skim it
density2 | Visual weight | How strongly something pulls the eye: big, dark and bold things weigh more. | Lower the visual weight of the secondary text with a lighter grey. | too strong; too loud; draws too much attention; tone it down
`,
  system: `
token | Design token | A named value, such as "color primary", used everywhere instead of a raw number. | Replace the hard coded colors with design tokens. | color variable; one place to change the color; named color; change it everywhere
component | Component | A reusable piece, such as one button used on fifty screens. | Turn this card into a reusable component. | reusable part; same button everywhere; building block; template piece
variant | Variant | A version of a component: primary, secondary, small, large. | Add a small variant of the button for use inside tables. | another version; types of the same button; different kinds; smaller version of it
frame | Frame | The box in a design file that stands for one screen. | Design this as a 390 by 844 frame for a phone. | artboard; screen in figma; the page in figma; canvas box
autolayout | Auto layout | Figma's way of making boxes stretch and space themselves. It matches flexbox. | Rebuild this frame with auto layout, 16px padding and a 12px gap. | figma spacing thing; resizes itself; figma flexbox
wireframe | Wireframe | A rough grey sketch of what goes where, with no styling. | Sketch a wireframe of the settings page before writing any code. | rough sketch; grey boxes plan; layout draft; blueprint
mockup | Mockup | A detailed picture of the finished design that does not work yet. | Build this page to match the mockup exactly. | picture of the design; final look; design image; how it will look
prototype | Prototype | A clickable fake used to try an idea before building it. | Build a quick prototype of the checkout flow with made up data. | clickable demo; fake version; test version; try it out version
styleguide | Style guide | The written rules for how the product looks and sounds. | Read the style guide first, then use only the colors and sizes it allows. | design rules; brand rules; how things should look; brand book
theme | Theme | A full set of colors and styles you can swap, such as light and dark. | Add a dark theme that switches with the system setting. | dark mode; color mode; skin; change the look of everything
iconset | Icon set | A family of icons drawn in one matching style. | Use one icon set, Lucide, at 20px with a 2px line. | matching icons; icons look different; icon pack; symbols
handoff | Handoff | When a finished design goes to the person who builds it. | Prepare the handoff: list sizes, colors, states and what happens on small screens. | giving the design to the developer; send to dev; specs
`,
}
