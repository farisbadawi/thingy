import ui from './words/ui'
import look from './words/look'
import motion from './words/motion'
import code from './words/code'
import tools from './words/tools'
import server from './words/server'
import data from './words/data'
import safe from './words/safe'
import ship from './words/ship'
import phone from './words/phone'
import play from './words/play'
import ai from './words/ai'
import team from './words/team'
import wires from './words/wires'

/** Board id to its word lines. The line format is explained in ./index.ts */
export default { ...ui, ...look, ...motion, ...code, ...tools, ...server, ...data, ...safe, ...ship, ...phone, ...play, ...ai, ...team, ...wires } as Record<string, string>
