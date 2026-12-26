export default {
  game: `
player | Player character | The one you control. | Make the player character accelerate instead of moving at full speed right away. | the guy; the hero; me; main character
hud | HUD | The information drawn on top of the game: score, health, map. | Move the health bar to the top left of the HUD. | score on the screen; health bar thing; stuff on top of the game; overlay
healthbar | Health bar | Shows how much more you can take. | Make the health bar flash when it is under 25%. | life bar; red bar; hearts; hp
sprite | Sprite | A flat picture used for a character or a thing. | Draw a 32 by 32 pixel sprite for the coin. | character picture; 2d image; game image; pixel art guy
hitbox | Hitbox | The invisible box used to decide if things touch. | Make the hitbox a little smaller than the sprite, so near misses feel fair. | invisible box; got hit but did not touch; collision box; unfair hit
collision | Collision | Two things touching, and what happens then. | Fix the collision: the player falls through the platform at high speed. | goes through the wall; bumping; touching; falls through the floor
enemy | Enemy | Something that tries to stop you. | Make the enemy walk back and forth and turn around at the edge. | bad guy; monster; opponent
npc | NPC | A character run by the computer, friendly or not. | Add an NPC who explains the controls. | other characters; people in the game; shopkeeper
pickup | Collectible | Something you grab: a coin, a key, a power-up. | Play a short sound and pop the score when a collectible is picked up. | coin; item; loot; power up; thing you grab
platform | Platform | Something to stand on. | Add a moving platform over the gap. | ground; floor; ledge; thing to jump on
spawn | Spawn | When something appears in the game, or the place where it does. | Spawn a new enemy every ten seconds, but never on screen. | appears; shows up; where you start; respawn
level | Level | One stage of the game. | Build the first level so it teaches jumping without any text. | stage; map; world 1; area
cooldown | Cooldown | The wait before you can do something again. | Give the dash a 2 second cooldown and show it on the icon. | wait time; cannot use again yet; recharge
loopg | Game loop | The heart of a game: read input, move things, draw, many times a second. | Move the physics into a fixed step inside the game loop. | update function; runs every frame; main loop
`,
  physics: `
gravity | Gravity | The pull downward. | Raise the gravity on the way down so the jump feels less floaty. | falls too slow; floaty; pull down; drops
velocity | Velocity | Speed with a direction. | Set the upward velocity to 9 when the player jumps. | speed; how fast; moving direction
acceleration | Acceleration | How quickly the speed changes. | Add acceleration so the car takes a second to reach full speed. | speeds up slowly; instant speed; builds up
friction | Friction | What slows things down when they touch. | Lower the friction on ice so the player slides. | slides too much; stops too fast; slippery; drag
bounce | Bounciness | How much energy is kept after hitting something. | Set the bounciness of the ball to 0.7. | bounces back; restitution; bouncy ball
rigidbody | Rigid body | A thing the physics engine moves for you. | Give the crate a rigid body so it can be pushed. | physics object; can be pushed; falls by itself
deltatime | Delta time | The time since the last frame. Multiply by it so speed is the same on every computer. | Movement is faster on my friend's PC. Multiply it by delta time. | runs too fast on fast computers; speed depends on fps; different speed
framerate | Frame rate (FPS) | How many pictures are drawn each second. 60 feels smooth. | Find out why the frame rate drops to 20 near the water. | fps; laggy game; choppy; stutter
coyote | Coyote time | A tiny grace period in which you can still jump after leaving the edge. | Add 100ms of coyote time to the jump. | jump did not work at the edge; missed jump; unfair jump
jumpbuffer | Jump buffer | Remembering a jump pressed just before landing. | Add a 100ms jump buffer so early presses still count. | pressed jump too early; ignores my jump; jump does not register
shakes | Screen shake | A quick wobble of the camera on big hits. | Add a small screen shake on landing, and a setting to turn it off. | camera shakes; impact; rumble; shake the screen
juice | Game feel (juice) | All the small effects that make actions satisfying. | Add juice to the jump: squash and stretch, dust and a soft sound. | feels dead; make it satisfying; more fun to play; punchy
squash | Squash and stretch | Getting flatter on landing and longer in the air. | Add squash and stretch to the slime when it lands. | squishy; cartoon bounce; flattens; jelly
raycast | Raycast | An invisible line that asks "what is in this direction?" | Use a raycast down from the feet to check if the player is on the ground. | invisible line; what am i looking at; line of sight; laser check
`,
  mesh: `
meshx | Mesh | The skin of a 3D object, made of flat pieces. | Lower the detail of the mesh to under 5,000 triangles. | 3d model; 3d shape; object; the surface
vertex | Vertex | A corner point. | Move this vertex up a little to round the top. | corner; point; dot on the model
edgem | Edge | A line between two corners. | Round the sharp edges with a small bevel. | line on the model; side; border of the face
face | Face (polygon) | One flat piece between the edges. | Delete the hidden faces on the bottom. | flat part; triangle; polygon; side of the cube
wireframem | Wireframe | Seeing only the lines, not the surfaces. | Turn on the wireframe so we can see where the detail is wasted. | see through lines; grid on the model; only the lines
normal | Normal | The direction a face points. Light depends on it. | Some faces look black. Flip their normals. | arrow out of the surface; black faces; inside out; looks wrong in light
texture | Texture | A picture wrapped around the surface. | Use a 1024 pixel wood texture that repeats. | picture on the model; skin; pattern; image on the surface
material | Material | How a surface reacts to light: color, shine, roughness. | Make the material less shiny: raise the roughness to 0.8. | looks like metal; shiny; plastic look; surface look
uv | UV map | The flat pattern that says which part of the picture goes where. | The texture is stretched. Fix the UV map. | texture stretched; unwrapped model; how the picture is placed
pivot | Pivot point | The spot something turns around. | Move the pivot point of the door to its hinge. | spins around the wrong place; center of rotation; origin; hinge
rig | Rig | The skeleton inside a character that makes it move. | Rig this character with arms, legs and a head. | bones; skeleton; make it move; joints
scene3d | Three.js scene | The container on a web page that holds 3D objects, lights and a camera. | Build a Three.js scene with one spinning cube and a soft light. | 3d on a website; webgl; 3d page; canvas 3d
camera3d | Camera | The point you look from. | Move the camera back and lower the field of view to 35. | view; angle; where we look from; zoom out
light3d | Light source | Where the light comes from. | Add one warm light source from the top left and a faint one from behind. | lamp; sun; too dark; make it brighter
`,
  world: `
street | Curb | The raised edge between the road and the sidewalk. | Add a curb 15cm high along both sides of the road. | edge of the road; sidewalk edge; step by the street; kerb
crosswalk | Crosswalk | The painted stripes where people cross. | Add a crosswalk at every corner, with worn paint. | zebra stripes; white lines on the road; where people cross
setdressing | Set dressing | Small objects that make a place feel lived in. | Add set dressing: bins, posters, a parked bike, cables. | looks empty; add details; clutter; props; make it feel real; make the street look nicer
greybox | Greybox | A rough version made of plain blocks, to test the size and the route. | Greybox the street first. No textures until walking through it feels right. | plain blocks; rough version; layout first; blockout
ambient | Ambient occlusion | Soft darkness in corners and where things touch. | Turn on ambient occlusion so the buildings sit on the ground. | dark corners; looks like it floats; soft shadows; contact shadow
fog | Fog | Air that hides the distance and adds depth. | Add light fog that starts at 40 meters, in the color of the sky. | mist; haze; far away fades; depth
skybox | Skybox | The picture of the sky all around. | Use a sunset skybox and match the light to it. | sky; background; clouds picture; horizon
golden | Key light | The main light that sets the mood. | Make the key light low and warm, like an hour before sunset. | sun; mood lighting; warm light; nice light
pbr | PBR materials | Surfaces that behave like the real thing under any light. | Use PBR materials for the bricks and the wet road. | realistic look; real surfaces; looks fake; plastic looking
reflection | Reflection | A surface showing what is around it. | Add puddles with a reflection of the shop windows. | mirror; shiny floor; wet road; puddles
lod | Level of detail (LOD) | Simple versions of things that are far away, to save work. | Add two levels of detail for the trees. | far things look simpler; too slow with many objects; pops in
particles | Particle system | Many tiny pictures that make smoke, rain, sparks or leaves. | Add a particle system for falling leaves, about 60 at a time. | rain; smoke; sparks; dust; leaves falling
bloom | Bloom | Bright things bleed a little light around them. | Add a little bloom to the street lamps, not to the whole screen. | glow; shiny lights; blurry light; glowing lamps
postfx | Post-processing | Effects put on the finished picture, like a photo filter. | Add post-processing: a slight contrast curve and a dark edge. | filter; color grading; cinematic look; final look
`,
}
