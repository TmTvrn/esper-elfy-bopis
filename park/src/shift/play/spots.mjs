// What there is to do on a break, and where each one waits. l, x, z and yaw are where you stand to start it.
import {BOARD} from './board-line.mjs'
import {RADBUG_COURSE} from './radbug-course.mjs'

export const SPOTS = [
  {
    id: 'board',
    name: 'Hoverboard',
    where: 'Round the spring and up it',
    ...BOARD.start,
    stand: 1.5,
    verb: 'Ride the board',
    unit: 's',
    better: 'less',
  },
  {
    id: 'radbug',
    name: 'Radbug',
    where: 'South meadow, two laps',
    ...RADBUG_COURSE.start,
    stand: 0, // out of walking reach: chosen from the list
    verb: 'Drive the course',
    unit: 's',
    better: 'less',
  },
  {
    id: 'marbles',
    name: 'Moon Marbles',
    where: 'The Midway, Loop',
    l: '1',
    x: 37.7,
    z: 27.7,
    yaw: 1.34,
    stand: 1.5,
    verb: 'Play a round',
    unit: 'points',
    better: 'more',
  },
  {
    id: 'windup',
    name: 'Wind-up Walk',
    where: 'Clockwork Row, Loop',
    l: '1',
    x: -23.5,
    z: 34,
    yaw: 0,
    stand: 1.5,
    verb: 'Wind one up',
    unit: 'points',
    better: 'more',
  },
]
