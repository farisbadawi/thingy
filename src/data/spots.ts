// What to look at in the picture, for every word on every board. One line per word: `id: what you see`.
// Say what the outline is on, in words a beginner can match to the picture. What it means stands below it on the card.
// A line that starts with ~ is for an idea that has no part of its own. The test does not ask people to find those.
import ui from './spots/ui'
import look from './spots/look'
import motion from './spots/motion'
import code from './spots/code'
import tools from './spots/tools'
import server from './spots/server'
import data from './spots/data'
import safe from './spots/safe'
import ship from './spots/ship'
import phone from './spots/phone'
import play from './spots/play'
import ai from './spots/ai'
import team from './spots/team'
import wires from './spots/wires'
import studio from './spots/studio'

export default [ui, look, motion, code, tools, server, data, safe, ship, phone, play, ai, team, wires, studio].join('\n')
