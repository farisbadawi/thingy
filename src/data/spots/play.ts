export default `
# game
player: The purple figure on the left. You move this one.
hud: The box in the corner with your score. It never moves with the world.
healthbar: The three red bars. That is how much life you have left.
sprite: The small picture under the game. The figure is this drawing.
hitbox: The square around the figure. The game only checks this square.
collision: The moment two things touch.
enemy: The red spiky one.
npc: The small one that says Up arrow jumps. The computer plays it.
pickup: A coin.
platform: The ledge you can stand on.
spawn: The flag, where you start.
level: The whole stage, from left to right.
cooldown: The lightning button. After you use it, you have to wait.
loopg: keys, move, draw, again. This happens many times a second.
# physics
gravity: The Pull down slider.
velocity: The arrow above the figure. It shows how fast, and which way.
acceleration: The Speeds up slider.
friction: The Grip slider.
bounce: The Bounce slider.
rigidbody: The wooden box. It falls and tumbles by itself.
deltatime: The Same speed on slow computers switch.
framerate: The 60 and 20 pictures a second buttons.
coyote: The yellow dot just past the edge. You can still jump there.
jumpbuffer: The Jump button. Press it a little early and it still counts.
shakes: The ground. Everything shakes when you land hard.
juice: The Squish and dust switch. It only makes it feel good.
squash: The two shapes at the top: flat when it lands, tall when it jumps.
raycast: The dashed line under the figure. It feels for the ground.
# mesh
meshx: The whole cactus. It is a skin made of flat pieces.
vertex: One corner point.
edgem: The line between two corner points.
face: The one flat piece that is lit up.
wireframem: The Only the lines switch.
normal: The small pin that sticks out. It shows which way that piece faces.
texture: The Stripes on the skin switch.
material: The Roughness slider.
uv: The flat green picture. It is the skin, cut open and laid out.
pivot: The red cross. It turns around this point.
rig: The bones inside. Move a bone and the skin follows.
scene3d: The whole picture: the thing, the light and the camera.
camera3d: The Step back slider.
light3d: The yellow sun.
# world
street: The Raised edges button.
crosswalk: The Crossing button.
setdressing: The Small objects button.
greybox: The first button. The street starts as plain grey blocks.
ambient: The Dark corners button.
fog: The Far haze button.
skybox: The Sky button.
golden: The Low warm sun button.
pbr: The Real surfaces button.
reflection: The Wet road button.
lod: The Trees, simple far away button.
particles: The Falling leaves button.
bloom: The Lamp glow button.
postfx: The Photo filter button.
# engine
sceneview: The picture in the middle, where you build.
hierarchy: The list on the left with everything in it.
gameobject: The boat. Everything you place is one of these.
childobject: Lamp, set a little to the right in the list. It belongs to the lighthouse.
inspector: The panel on the right with all the facts about the boat.
transform: X, Y, Turn and Size.
componentg: The Bob part. It adds one ability to the boat.
script: The Bob file. It is code that you hang on something.
gizmo: The green and red arrows on the boat. Drag it by them.
assets: The row at the bottom with things you can use.
prefab: Crate. Change it once and every copy changes.
playmode: The Play button.
tag: The Tag box.
layer: The Layer box.
build: The Build button. It makes a game that other people can open.
# gameloop
frame: The one still picture you see now.
poll: Read keys, the first step.
tick: Move, the second step.
render: Draw, the third step.
budget: The upright mark on the bar. All three steps must be done before it.
dropped: The gap in the row. That picture came too late.
fixedstep: The word next to Move. It can move twice to catch up.
statemachine: The four boxes: waiting, aiming, tongue out, eating. It is always in one of them.
entity: One fly.
spawner: The reed. The flies come out of it.
pool: The five numbered boxes. The same five flies are used again.
seed: Seed 7. The same number always gives the same flies.
savefile: The box that says no save yet.
# levels
safezone: The camp at the start. Nothing can hurt you there.
tutorial: The first step up. You learn to jump without being told.
tilemap: The ground. It is built from the same small squares.
hazard: The red spikes.
signpost: The coins. They show you where to go.
patrol: The dashed line with an arrow. The enemy walks along it.
checkpoint: The flag. If you die, you start again from here.
powerup: The thing that gives you a new ability.
gate: The wall you cannot pass without that ability.
secret: The hidden room.
pathfinding: The dotted line. The enemy finds its way to you.
boss: The big enemy at the end.
difficulty: The line under the game. Higher is harder.
# camera
firstperson: The picture as if you look through the figure's own eyes.
thirdperson: The picture from behind the figure.
topdown: The picture from straight above.
isometric: The picture from above, at a slant.
sidescroll: The picture from the side.
followcam: The Glide after the player switch.
deadzone: The box in the middle. The camera waits until you leave it.
fov: The Field of view slider. It shows more to the left and right.
orthographic: The Far things stay the same size switch.
drawdistance: The See this far slider.
minimap: The small round map in the corner.
cutscene: The picture while the camera moves by itself. You only watch.
letterbox: The dark strips at the top and the bottom.
splitscreen: The line down the middle. Each player gets a half.
# materials
basecolor: The row of colors.
roughness: The Roughness slider. Low is shiny.
metalness: The Metalness slider.
normalmap: The Fake bumps switch.
emissive: The Glowing cracks switch.
specular: The bright spot on the ball. That is the lamp, mirrored.
fresnel: The edge of the ball, where it shines more.
pointlight: The lamp. Drag it in Try it and the light moves with it.
filllight: The Left light switch. It makes the dark side softer.
rimlight: The thin line of light at the back edge.
envmap: The Reflects buttons. This is the room you see in the ball.
castshadow: The dark patch on the floor.
shader: The Realistic and Cartoon buttons.
# online
lobby: The strip at the top. Everybody waits here before the game starts.
party: You and Juno. You always stay together.
matchmaking: The Find new rivals button.
rtt: The Lag slider: the time there and back.
tickrate: The Updates a second buttons.
prediction: The blue dot on your screen. It moves before the server says yes.
interpolation: The blue dot on Kit's screen. Its steps are smoothed out.
authoritative: The server's own picture. This one decides.
hitreg: The server's call: was it a hit or not?
lagcomp: The Judge by what the shooter saw switch.
desync: Screens apart by. The two screens no longer show the same.
rubberband: The line that pulls you back to where the server has you.
packetloss: The Lose messages for a moment switch.
# rewards
xp: The bar next to Level 3. It fills as you play.
levelup: The big 3. It just went up.
quest: The Supper for five box.
softcurrency: The coins. You earn them by playing.
hardcurrency: The gems. You buy them with real money.
sink: The Better rod button. It takes coins away again.
loottable: The list of chances.
rarity: The word Rare. Each kind has its own color.
grind: About 2 more casts. The same thing over and over.
skilltree: The abilities you unlock one after the other.
dailyreward: The row of days. Come back tomorrow for the next one.
leaderboard: The list of the best players.
seasonpass: Autumn, 24 days left. It ends with the season.
lootbox: The Mystery box button. You pay before you know what is inside.
`
