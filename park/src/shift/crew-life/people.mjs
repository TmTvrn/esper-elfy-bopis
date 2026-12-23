// The people you work with, as plain data: who they are, where they stand in the day, and how they sound.
// The ids are the day's crew ids (day.view().crew). Places are park meters, x east and z north, on the station level.

export const PEOPLE = {
  ottaline: {
    name: 'Ottaline',
    role: 'Shift lead',
    about: 'Four arms, one shelf apart. Knows who is late without looking.',
    voice: 'low',
    color: '#7c5cc9',
  },
  pim: {
    name: 'Pim',
    role: 'Runner, trainee',
    about: 'Keeps a chalk tally of races. Cannot clear the old curb. Watch.',
    voice: 'high',
    color: '#ff8a32',
  },
  pell: {
    name: 'Pell-Pell',
    role: 'Second runner',
    about: 'Remembers every overflow by feel. Writes none of them down.',
    voice: 'bright',
    color: '#ff6fa3',
  },
  gutter: {
    name: 'Gutter',
    role: 'Picker and custodian',
    about: 'Five segments, one lamp. Would like a name on the rota.',
    voice: 'deep',
    color: '#3f9a63',
  },
  desk: {name: 'The Desk', role: 'Packing bench', about: 'Four faces. Three of them say yes.', voice: 'many', color: '#c98a4b'},
  brightly: {
    name: 'Mr. Brightly',
    role: 'Shift manager',
    about: 'Delighted to see you. Has a new number.',
    voice: 'sing',
    color: '#ffb02e',
  },
}
export const IDS = Object.keys(PEOPLE)
