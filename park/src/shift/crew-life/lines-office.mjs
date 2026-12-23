// The office after closing: excuses, the talking-to, write-ups, the bill, being let go and coming back.

/** An excuse is opening + cause + close. `w` moves the bill: below zero is a good excuse, above is a bad one. */
export const EXCUSE = {
  open: [
    {text: 'With respect,', w: -0.04},
    {text: 'Honestly?', w: -0.02},
    {text: 'Technically,', w: 0.04},
    {text: 'As a team player,', w: -0.08},
    {text: 'In fairness to me,', w: 0.1},
    {text: 'Not to make this about you, but', w: 0.18},
    {text: 'I will take some of this:', w: -0.14},
  ],
  cause: [
    {text: 'the guest appeared from nowhere', w: 0.06},
    {text: 'the cart pulls left and it pulled hard', w: -0.16},
    {text: 'I was hitting your new target', w: -0.22},
    {text: 'they were standing in my line', w: 0.14},
    {text: 'the floor was freshly inspirational', w: -0.02},
    {text: 'a balloon was in my eyes', w: -0.06},
    {text: 'my cuff said hurry and I believed it', w: -0.12},
    {text: 'physics did that, not me', w: 0.2},
    {text: 'I was looking at the poster', w: -0.2},
    {text: 'it was the other new hire', w: 0.26},
    {text: 'I rang the bell, twice, with feeling', w: -0.14},
  ],
  close: [
    {text: 'and I am deeply, visibly sorry.', w: -0.18},
    {text: 'and I have already learned so much.', w: -0.1},
    {text: 'and I would like that noted.', w: 0.08},
    {text: 'and the guest looked fine doing it.', w: 0.06},
    {text: 'and I think we both know whose fault that is.', w: 0.2},
    {text: 'and I brought you a doughnut.', w: -0.24},
    {text: 'and frankly it was quite a good crash.', w: 0.22},
    {text: 'and I will never do it again today.', w: -0.04},
  ],
}

/** What his face does and says after an excuse, from best to worst. */
export const REACTION = [
  {
    max: 0.75,
    mood: 'glad',
    lines: [
      'Oh, that is good. That is form-filling good.',
      'You may use that one. I will pretend you made it up.',
      'Beautiful. I am deducting.',
    ],
  },
  {max: 0.95, mood: 'happy', lines: ['I hear you. I have decided to believe some of it.', 'Lovely. A small discount for effort.']},
  {max: 1.1, mood: 'calm', lines: ['Mm. It is an excuse. It is shaped like one.', 'Noted. In pencil.']},
  {
    max: 1.35,
    mood: 'flat',
    lines: ['I see. The smile is still on. Please notice it is working very hard.', 'That is a new one. I will add it to the bill.'],
  },
  {
    max: 9,
    mood: 'cross',
    lines: ['Oh. Oh, you went there. I am rounding up.', 'My feelers are flat. Do you see them? Flat.', 'Interesting. Expensive.'],
  },
]

export const INCIDENT_FORM = {
  title: 'Incident form 7-B',
  sub: 'To be completed by whoever did it',
  ask: 'In your own words, or ours',
  pick: 'Choose an excuse',
  other: 'Other words',
  stamp: 'Received',
  day: 'Day',
  guest: 'Guest',
  unknown: 'Somebody',
  charge: 'Charge',
}

/** The talk, by what the day was like. {n} is how many. */
export const TALK = {
  great: ['Sit, sit! No, stay standing, this is quick. You were magnificent.', 'If you do that again I will have to invent a new target.'],
  good: ['Good day! Not my favorite word. My favorite word is better.', 'You are on the board. The board is small, but you are on it.'],
  poor: ['Let us talk about your numbers. Your numbers are shy.', 'I am not angry. I am smiling. Those are different.'],
  crash: ['Ambulance rides today: {n}. The ambulance counted too.', 'The crowd took photos. Several are on the break room wall.'],
}

export const WRITE_UP = [
  null,
  {title: 'Verbal warning', body: 'This is a verbal warning. I have written it down so that it stays verbal.', sign: 'Say "I understand"'},
  {
    title: 'Written warning',
    body: 'This is a written warning. It has a little star on it, so you know I still believe in you.',
    sign: 'Sign it',
  },
  {title: 'Final warning', body: 'Final. I practiced a serious face for this. Please appreciate it.', sign: 'Sign it, slowly'},
  {
    title: 'Your journey has concluded',
    body: 'We are letting you go. It is not personal. It is very, very personal.',
    sign: 'Hand back the cuff',
  },
]

export const WHY_EXTRA = 'Reason on file:'

export const LET_GO = [
  'You hand back the cuff. It beeps once, which the cuff was not supposed to do.',
  'Ottaline does not look up. Four hands go on working. One waves.',
  'Gutter sweeps the spot where you stood, very gently.',
]
export const REHIRE = [
  'Monday. A new envelope, a new badge, the same cart with your scuffs on it.',
  'Brightly: "We are SO short staffed. Welcome, stranger! You look experienced."',
  'The cuff remembers nothing. You remember every shortcut.',
]

export const BILL_NOTES = {
  person: ['Comfort and siren', 'Dignity, restored', 'Ambulance, hourly'],
  shelf: ['Carpentry and feelings', 'One shelf, leaning'],
  display: ['Balls, counted and recounted', 'Pyramid, rebuilt by hand', 'Arranged with love, destroyed with you'],
  prop: ['It was on the inventory, apparently', 'Sentimental value'],
  wall: ['Paint, one wall', 'The wall is fine. Mostly.'],
  cart: ['Wheel straightening', 'Bent corner, new corner'],
  other: ['Miscellaneous joy lost'],
}
export const BILL_TITLES = {total: 'Total', take: 'Taken from your spree', none: 'Nothing broken. Suspicious.'}
