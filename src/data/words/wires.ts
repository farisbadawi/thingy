export default {
  circuit: `
board | Microcontroller | A tiny computer on a board that runs one program, such as an Arduino. | Which microcontroller should I use for a battery powered plant sensor? | arduino; little computer; esp32; the board; green board
pin | Pin | A metal contact you connect a wire to. | Connect the button to pin 4. | little hole; metal leg; where the wire goes; gpio
input | Digital input | A pin that listens: is there power or not? | Set pin 4 as a digital input with a pull-up. | reads the button; on or off signal; listens
output | Digital output | A pin that speaks: it turns something on or off. | Use pin 9 as a digital output for the lamp. | turns on the light; sends power; controls
analog | Analog input | A pin that reads a range, not just on or off. | Read the soil sensor on an analog input and print the value. | reads a number; 0 to 1023; sensor value; how much
led | LED | A tiny lamp that needs very little power. It only works one way round. | Blink the LED once a second. | light; little lamp; blinking light
resistor | Resistor | A part that limits the current, so things do not burn out. | What size resistor does this LED need at 5 volts? | striped thing; limits the power; ohm; burned out led
breadboard | Breadboard | A board with holes for building circuits without soldering. | Draw how to wire this on a breadboard. | white board with holes; test board; plug in wires
sensor | Sensor | A part that measures the world: heat, light, moisture. | Which sensor measures soil moisture without rusting? | measures; temperature thing; detects; moisture stick
ground | Ground (GND) | The return path for the electricity. Everything must share it. | Check that all parts share the same ground. | gnd; minus; black wire; negative
firmware | Firmware | The program that lives on the board. | Write the firmware so the lamp fades instead of blinking. | code on the board; arduino code; program inside; sketch
flash | Flashing | Putting your program onto the board. | Flashing fails with a port error. What should I check? | upload the code; put it on the board; burn
serial | Serial monitor | The window where the board can print messages to you. | Print the sensor value to the serial monitor every second. | messages from the board; debug window; print from arduino
pwm | PWM | Switching so fast that a lamp looks dimmed. | Use PWM to fade the light. | dim the light; half power; fade; motor speed
`,
  network: `
router | Router | The box that passes traffic between your home and the internet. | How do I open this port on my router? | wifi box; internet box; modem; the thing with lights
localip | Local IP address | A device's number inside your home, such as 192.168.1.20. | Find the local IP address of my Mac so I can open the site on my phone. | 192.168; address at home; number of my computer
publicip | Public IP address | The number the rest of the internet sees for your whole home. | Is it safe to share my public IP address? | my ip; outside address; what websites see
wifi | Wi-Fi access point | What your devices connect to through the air. | The access point is far away. Would a second one help? | wifi; wireless; signal; hotspot
ping | Ping | A tiny "are you there?" and how long the answer takes. | Ping the printer and tell me if it answers. | is it there; test the connection; delay; ms
packet | Packet | A small piece of data with an address on it. | Why do some packets get lost on Wi-Fi? | piece of data; bit of the message; packet loss
bandwidth | Bandwidth | How much can pass each second. | How much bandwidth does a video call need? | internet speed; mbps; how fast my internet is
firewall | Firewall | The guard that blocks connections nobody asked for. | Allow port 5188 through the firewall for my local network only. | blocks connections; security wall; not allowed through
nat | NAT | How one public address is shared by every device at home. | Explain why NAT stops people from reaching my home server. | sharing one address; cannot reach my computer from outside
portforward | Port forwarding | A rule that lets one kind of outside traffic reach one device. | Do I need port forwarding, or is a tunnel safer? | open a port; let friends join my server; reach it from outside
vpn | VPN | A private tunnel through the public internet. | Use a VPN to reach the office files instead of opening a port. | private connection; hide my location; tunnel; work connection
bluetooth | Bluetooth | A short range link for small devices. | Use Bluetooth Low Energy for the sensor so the battery lasts. | connect headphones; short range; pairing
tunnel | Tunnel | A temporary public link to a site on your own computer. | Open a tunnel so my client can see localhost. | share my localhost; show someone my local site; ngrok
`,
  formats: `
svg | SVG | A drawing made of shapes. It stays sharp at any size. | Export the logo as an SVG. | logo that stays sharp; vector picture; blurry logo; drawing file
png | PNG | A picture made of dots that can have a see-through background. | Save the icon as a PNG with a transparent background. | no background; see through picture; screenshot file
jpg | JPG | A small file for photos. Loses a little quality each time you save it. | Save the photos as JPG at 80% quality. | photo file; normal picture; jpeg
webp | WebP and AVIF | Newer picture formats, much smaller for the web. | Convert the photos to WebP with a JPG fallback. | smaller images; new image format; cannot open this picture
vectorx | Vector | Built from lines and curves, so it can grow forever. | Is there a vector version of this logo? | scales without blur; made of lines; illustrator file
raster | Raster | Built from a grid of colored dots, so it gets blurry when enlarged. | This raster image is too small for print. What size do we need? | pixels; blurry when bigger; made of dots; pixelated
resolution | Resolution | How many dots there are. | Export it at double resolution for sharp phone screens. | image size; blurry; retina; how many pixels; hd
transparency | Transparency | Parts of a picture you can see through. | Remove the white box. The logo needs transparency. | no background; white box around my logo; see through
gif | GIF | A short looping picture. Big files and few colors. | Replace the GIF with a short MP4 or WebM. | moving picture; animated image; meme file
mp4 | MP4 | The most common video file. | Compress the MP4 to under 5 MB. | video file; movie; clip
csv | CSV | A plain table in a text file, one line per row. | Export the orders as a CSV that opens in Excel. | excel file; spreadsheet; comma file; table as text
jsonf | JSON file | Data with names and nesting, for programs. | Save the settings in a JSON file. | data file; curly brackets file; settings file
markdown | Markdown | Plain text with small marks for headings and lists. | Write the guide in Markdown. | md file; # headings; text with stars; readme format
pdf | PDF | A page that looks the same everywhere and is hard to edit. | Create a PDF of the invoice, A4 size. | document to print; fixed page; form to send
`,
  chain: `
blockx | Block | A page of records, sealed. | Explain what is inside one block with an example. | page of the ledger; bundle of transactions; box in the chain
hashx | Hash | A fingerprint of some data. Change one letter and it changes completely. | Use a SHA-256 hash to check that the file was not changed. | fingerprint; long random code; checksum; sha256
chainx | Blockchain | Blocks tied together, each holding the fingerprint of the one before. | Do we really need a blockchain, or would a database do? | crypto thing; linked blocks; shared ledger
ledger | Ledger | The list of who sent what to whom. | Show the ledger as a table with from, to and amount. | list of payments; record book; who paid who
transaction | Transaction | One entry, such as sending coins. | Show the status of the transaction: waiting, confirmed or failed. | payment; transfer; sending coins
node | Node | A computer that keeps a full copy and checks the rules. | How many nodes does this network have? | computer in the network; copy keeper; server
consensus | Consensus | How thousands of computers agree on one version. | Explain consensus in three sentences, without the word trustless. | how they agree; voting; who decides
mining | Mining | Doing hard sums to earn the right to add the next block. | How much energy does mining use compared with staking? | proof of work; making bitcoin; solving puzzles
wallet | Wallet | It holds the keys that prove coins are yours, not the coins. | Let people connect a wallet, but never ask for their secret words. | where my coins are; metamask; crypto account
privatekey | Private key | The secret that lets you spend. Lose it and nobody can help. | Never ask for, log or store a private key. | secret code; password for crypto; seed phrase; secret words
smartcontract | Smart contract | A small program that runs on the chain and that nobody can quietly change. | Write a smart contract that pays out when both sides agree. | code on the blockchain; automatic agreement; ethereum program
gas | Gas fee | What you pay to have it processed. | Show the gas fee before the person confirms. | transaction fee; network fee; why does it cost extra
immutable | Immutable | Cannot be changed after it is written. | Remember it is immutable: a mistake stays there forever. | cannot change it; permanent; cannot delete; forever
`,
}
