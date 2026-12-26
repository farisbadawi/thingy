export default `
# circuit
board: The big green board. It is a very small computer.
pin: One of the small squares on its edge. Wires go in here.
input: The wire from the button. The board listens to it.
output: The wire to the lamp. The board speaks on it.
analog: The wire from the soil sensor. It brings a number and not only on or off.
led: The small red lamp.
resistor: The striped part before the lamp. It keeps the lamp from burning out.
breadboard: The board with the many small holes. You plug parts in, without glue.
sensor: The two legs that go in the soil.
ground: The dark wire. The current flows back through it.
firmware: lamp.ino, the program inside the chip.
flash: The Send the program button.
serial: The dark box where the board writes back.
pwm: The Lamp strength slider. It blinks so fast that it only looks dimmer.
# network
router: The Router box in the middle. Everything goes through it.
localip: 192.168.1.20, an address that only counts at home.
publicip: 203.0.113.7, the address the world sees.
wifi: The line from the phone to the router, through the air.
ping: The Ping the printer button: are you there?
packet: The line from the laptop. Everything travels it in small pieces.
bandwidth: The line to the internet. How much fits through at once?
firewall: The Doors shut box. Nobody gets in from outside.
nat: one address for all. From outside, your home looks like one device.
portforward: The Open a door to the laptop switch.
vpn: private line to work.
bluetooth: The dotted line from the earbuds to the phone.
tunnel: The new line that leads from the internet to your laptop.
# formats
svg: logo.svg. It stays sharp however big it gets.
png: logo.png. It is made of dots, and its background can be empty.
jpg: logo.jpg. Good for photos, but always with a background.
webp: photo.webp. The same photo in a smaller file.
vectorx: made of lines.
raster: made of 784 dots.
resolution: The Dots across slider.
transparency: stuck in a white box. This kind of file cannot have an empty background.
gif: wave.gif, a very short picture that moves.
mp4: tour.mp4, a video.
csv: orders.csv, a table written with commas.
jsonf: fern.json, names and values in curly brackets.
markdown: guide.md, plain text with small signs for titles and lists.
pdf: bill.pdf. It looks the same everywhere.
# chain
blockx: Block 1, a box with a few payments in it.
hashx: The code after print. It is like a fingerprint of the block.
chainx: All the blocks. Each one remembers the print of the one before.
ledger: The full list of all payments.
transaction: Mina pays Noor.
node: One of the four computers, Cy.
consensus: 4 of 4 have the same list.
mining: The Sealed button. It takes a lot of work to seal a block.
wallet: Mina's keys.
privatekey: The dots. Whoever has this key has the money.
smartcontract: if both agree, pay. It runs without a person.
gas: Fee for this payment.
immutable: The lock. Nobody can change the old lines.
# computer
cpu: The Brain box. It does the thinking.
core: One small box inside the brain. More of them can do more at once.
clockspeed: The Ticks a second slider.
cpucache: The strip at the bottom of the brain. The very nearest memory.
ram: The Desk box. Things you use right now lie here.
ssd: The Disk box. Things stay here when the power is off.
swap: The small strip in the disk box. It is used when the desk is full.
gpu: The Pictures box. It draws everything on the screen.
motherboard: The big plate under all the boxes. It joins them.
psu: The Power box.
os: The strip at the top. It shares out the work.
driver: driver 27.1, the small program that lets the system use that part.
bottleneck: The longest bar. Everything waits for this one.
throttling: The temperature. Too hot, and it slows itself down.
# bits
bit: One switch. It is on or off, 1 or 0.
byte: All eight switches together.
binaryn: 0100 0001, the switches written as ones and zeros.
hexn: 41, the same number in a shorter way of writing.
ascii: The letter A. It has the number 65.
unicode: number 233. Every letter in the world has one.
bitdepth: The Switches for one dot slider. More switches, more shades.
overflowx: 255 is the most that fits. One more and it starts at 0 again.
checksumx: sent 94, arrived 94. Nothing got damaged on the way.
lossless: Packed. It gets shorter, but nothing is lost.
kilobyte: The A file of slider.
megabit: The 8, 80, 800 buttons. That is how fast your internet is.
# robotics
setpoint: The mark where the arm should end up.
encoder: The wheel with marks. It tells how far the arm has turned.
feedbackl: Sees 90, wants 90. It checks again and again.
pid: The three sliders with P, I and D.
overshoot: The top of the curve. The arm went too far.
settling: The line named still. From here on it no longer moves.
actuator: The part that makes the arm move.
servo: The motor in the hand. It turns to exactly where you say.
stepper: The motor in the elbow. It turns in small steps.
torque: The Motor effort bar.
limitswitch: The small switch at the side. Touch it and the arm stops.
dof: 3 joints that move.
endeffector: The hand at the end of the arm.
# printing
stl: The letter shape on its own, before anything is planned.
slicer: The panel with the settings. It cuts the shape into thin layers.
gcode: The dark line with commands for the printer.
filament: The roll of plastic string.
nozzle: The hot tip where the plastic comes out.
bed: The flat plate at the bottom.
adhesion: Where the first layer sticks to the plate.
layerheight: The Each layer slider.
infill: The pattern inside the shape.
wall: The outer skin of the shape.
overhang: The part that hangs in the air.
support: The extra pieces that hold up that part.
brim: The thin rim around the foot.
warping: The corner that bent up.
stringing: The thin hairs between the parts.
tolerance: The small gap around the peg.
`
