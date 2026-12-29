// The map of the world and of the states of every country, unpacked the first time they are needed.
import EARTH from 'earth'
import STATES from 'states'
import { inflate } from './drawings.mjs'
let had; export const atlas = () => (had ||= Promise.all([inflate(EARTH), inflate(STATES)]).then(([a, b]) => ({ E: JSON.parse(a), ST: JSON.parse(b) })))
