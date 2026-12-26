export default {
  easing: `
curve | Easing | How the speed changes during a movement. | Add easing to the menu so it does not start and stop suddenly. | smoother animation; feels robotic; how it speeds up; movement curve; make it smoother
linear | Linear | The same speed from start to end. Good for spinners, stiff for everything else. | Use linear easing only for the loading spinner. | constant speed; robotic movement; same speed; stiff animation
easeout | Ease out | Starts fast and slows into place. The best default for things appearing. | Use ease out for the panel when it opens. | slows down at the end; soft landing; snappy; quick then slow
easein | Ease in | Starts slowly and speeds up. Best for things leaving. | Use ease in when the panel closes. | starts slow; speeds up; accelerates; slow then quick
easeinout | Ease in and out | Slow at both ends and fast in the middle. For things moving across the screen. | Use ease in and out when the card moves from one column to the other. | slow fast slow; smooth both ways; gentle start and stop
duration | Duration | How long the movement takes. Most interface motion should be 150 to 300ms. | Shorten the duration of the dropdown animation to 180ms. | how long it takes; too slow; animation drags; speed; faster
delay | Delay | A pause before the movement starts. | Add a 400ms delay before the tooltip appears. | wait before it starts; pause first; not right away; starts too early
spring | Spring | Motion that behaves like a real spring instead of following a fixed time. | Use a spring for the drawer with stiffness 300 and damping 30. | bouncy; natural movement; springy; feels alive; elastic
overshoot | Overshoot | Going a little too far, then settling back. | Add a slight overshoot when the badge pops in. | it opens then goes a bit too far and comes back; bounces past; pops; goes past and returns
stiffness | Stiffness | How strongly the spring pulls. More means faster and snappier. | Raise the stiffness of the spring to 400 so it feels quicker. | tighter spring; snappier; stronger pull; harder bounce
damping | Damping | How quickly the wobble dies out. More means less bounce. | Raise the damping so the panel settles without wobbling. | too bouncy; wobbles too much; less bounce; stop the shaking
jank | Jank | Stutter, when the screen cannot draw frames fast enough. | Remove the jank when scrolling: animate only transform and opacity. | laggy; choppy; stutters; not smooth; skips; freezes for a moment
`,
  transitions: `
fade | Fade | Slowly becoming visible or invisible. | Fade the image in over 200ms once it has loaded. | appears slowly; disappears slowly; ghost in; soft appear
slide | Slide | Moving in from an edge. | Slide the drawer in from the right over 250ms. | comes from the side; moves in; swoops in; flies in
scalein | Scale | Growing or shrinking into place. | Scale the modal from 96% to 100% while it fades in. | grows; zoom in; gets bigger; pops up; shrinks
stagger | Stagger | Items appearing one after the other with a small delay between them. | Stagger the list items by 40ms each as they come in. | one by one; one after another; cascade; like dominoes; wave of cards
crossfade | Crossfade | One thing fades out while another fades in, in the same place. | Crossfade between the two photos instead of cutting. | blend from one to another; swap smoothly; dissolve; melt into
shared | Shared element transition | The same thing travels from its old spot to its new one, so you never lose it. | Use a shared element transition so the thumbnail grows into the full photo. | picture grows into the page; card expands to full screen; moves to its new place; apple photos zoom
collapse | Expand and collapse | A part opening to show more and closing again. | Animate the height when the FAQ answers expand and collapse. | opens up; accordion; show more; folds; drops open
flip | Flip | Turning over like a card. | Flip the card to show the answer on the back. | turns around; card turning; spin over; rotate to the back
enter | Enter animation | How something arrives on the screen. | Give the toast an enter animation: fade in and move up 8px. | how it appears; coming in; show up animation; entrance
exit | Exit animation | How something leaves. It should be faster than arriving. | Add an exit animation to the toast, at half the duration of the enter animation. | how it leaves; goes away; disappears suddenly; closing animation
keyframes | Keyframes | The points an animation passes through: at the start, halfway, at the end. | Write keyframes for the logo: draw the line, pause, then fill it. | steps of the animation; animation points; stages; from this to this to this
loop | Loop | An animation that repeats forever. | Loop the background animation slowly and pause it when it is off screen. | keeps going; repeats; never stops; over and over
reduced | Reduced motion | A setting for people who feel sick from movement. Respect it. | Respect reduced motion: replace the slides with simple fades. | turn off animations; motion makes me dizzy; less movement
`,
  micro: `
micro | Microinteraction | A tiny reaction to something you did, such as a heart that pops when you like it. | Add a microinteraction to the like button: a quick pop and a color fill. | small animation; little reaction; makes it feel alive; satisfying click; delightful
lift | Hover lift | Something rises a little when you point at it. | Add a hover lift to the cards: move up 3px with a larger shadow. | goes up when you hover; raises; floats when i point; card moves up
press | Press feedback | Something shrinks a little while it is held, like a real button. | Add press feedback: scale the button to 97% while it is held. | feels like a real button; pushes in; squish; click feeling
ripple | Ripple | A circle that spreads from where you tapped. | Add a ripple that starts from the point where the button was pressed. | circle spreading; water effect; android click effect; wave from the click
shake | Shake | A quick side to side wobble that means no. | Shake the password field when the password is wrong. | wiggles when wrong; vibrates; wobbles; no no animation
tilt | Tilt | A card that leans toward the mouse, as if it were in 3D. | Add a slight tilt to the card that follows the mouse, up to 8 degrees. | 3d card; leans with the mouse; card moves with cursor; apple tv effect
countup | Count up | A number that runs up to its value. | Count up the total from 0 over 800ms when it scrolls into view. | numbers rolling up; number animation; counter going up; ticking numbers
typewriter | Typewriter effect | Text that appears one letter at a time. | Show the reply with a typewriter effect, about 40 characters a second. | letters appear one by one; types itself; typing animation; like chatgpt
confetti | Confetti | A burst of colored paper for a big moment. Use it rarely. | Fire a short burst of confetti when the first project is finished. | celebration; party effect; colored paper; explosion of paper
pulse | Pulse | A soft repeating swell that says "look here" or "live". | Add a slow pulse to the red dot next to Live. | blinking dot; throbbing; breathing; beating; keeps growing and shrinking
magnetic | Magnetic button | A button that leans toward the mouse when it comes close. | Make the main button slightly magnetic within 60px of the mouse. | button follows the mouse; pulls toward cursor; sticky button; attracted
haptic | Haptic feedback | A tiny vibration you feel in the phone. | Add light haptic feedback when the item snaps into place. | phone buzz; vibration; little buzz when i tap; feel it in my hand
`,
  scroll: `
reveal | Scroll reveal | Things appear as they come into view. | Reveal each section once as it scrolls into view, and never hide it again. | shows up when you scroll; fades in as i go down; appears on scroll
parallax | Parallax | The background moves slower than the front, which gives depth. | Add subtle parallax to the hero: the hills move at half the scroll speed. | background moves slower; depth when scrolling; layers moving; 3d scroll
sticky | Sticky | Something scrolls normally until it reaches an edge, then stays there. | Make the table of contents sticky, 24px from the top. | stays when you scroll; follows me down; stuck to the top; does not move away
fixed | Fixed | Something pinned to the screen that never scrolls. | Keep the chat button fixed in the bottom right corner. | always there; stays in the corner; does not scroll; floats in place
marquee | Marquee | A row that drifts sideways without end. | Show the customer logos in a slow marquee that pauses on hover. | moving logos; sliding text forever; ticker; news strip; scrolling logos
snapx | Scroll snap | Scrolling that settles neatly on each item. | Add scroll snap to the gallery so one photo is always centered. | locks to each slide; stops on each page; clicks into place; like tiktok
scrub | Scroll-linked animation | An animation that plays forward and back as you scroll. | Link the phone's rotation to the scroll position. | moves as i scroll; animation tied to scrolling; apple website effect; scrubs
progress | Reading progress | A thin bar that shows how far down you are. | Add a reading progress bar at the top of the article. | line at the top that fills; how far i scrolled; scroll bar at the top
pinned | Pinned section | A section holds still while things inside it change, then lets go. | Pin the product photo while the three features scroll past it. | page stops moving; stays while the text changes; locked section
smooth | Smooth scroll | Gliding to a spot on the page instead of jumping. | Use smooth scroll when a link points to a section on the same page. | glides down; jumps too fast; slides to the section; animated scroll
hijack | Scroll hijacking | When a site takes over how scrolling feels. People mostly hate it. | Remove the scroll hijacking and use normal browser scrolling. | scroll feels weird; cannot scroll normally; fights my mouse; scroll is slow
`,
}
