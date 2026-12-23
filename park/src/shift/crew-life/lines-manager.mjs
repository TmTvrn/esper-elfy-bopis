// Mr. Brightly over the speakers, and the posters. Never quite a villain. Always a new number.

export const ANNOUNCE = {
  opening: [
    'Good morning, stars! The doors are open and so is my spreadsheet.',
    'Welcome, team! Today is a great day to beat yesterday. Yesterday is very tired.',
    'Morning! I brought no donuts and a lot of enthusiasm.',
  ],
  midday: [
    'Lunch is a feeling. Feel it quickly!',
    'Halfway, friends! Some of you are less than halfway. You know who.',
    'The flash orders are here! They are fast, and so are you, I have decided.',
  ],
  break: ['Break time! Your break is important to us. Please keep it short enough to prove it.', 'Go rest! Rest hard! I will be counting.'],
  rush: [
    'Rush hour! Smile with your whole cart!',
    'Attention: the parade is crossing. Please go around it faster than it goes.',
    'Guests are arriving! Every car is a new friend with a stopwatch.',
  ],
  closing: ['Final hour! Let us finish strong, or at least finish.', 'The park closes soon. Your targets never do!'],
  crash: [
    'Cleanup on the street! Also cleanup of my expectations.',
    'A tiny ambulance is on the way. It bills by the siren. Just saying.',
    'Please do not photograph the incident. Photograph the signage.',
  ],
  praise: ['Fast hands, team! Who was that? I have a sticker ready.', 'Look at these numbers. Look at them! I am weeping into my mug.'],
  late: [
    'A guest is waiting. Waiting is not one of our products.',
    'Somebody has a car in a bay and a heart full of patience, which is running out.',
  ],
  quiet: [
    'Friendly reminder: the cuff knows where you are. I just like knowing you know.',
    'Did you know a smile saves four seconds? I made that up, and I love it.',
    'We are a family here. A family with a quota.',
    'Please bring your whole self to work. Leave your slow self at home.',
  ],
}

/** This week's poster: a target, a picture word and a line. One per weekday, Monday first. */
export const POSTERS = [
  {day: 'Monday', big: '0 SECOND', small: 'HANDOFFS', foot: 'Be there before they are!', color: '#ffb02e'},
  {day: 'Tuesday', big: '110%', small: 'OF THE CARTS', foot: 'Borrow ten percent from yourself', color: '#ff6fa3'},
  {day: 'Wednesday', big: 'RUN', small: '(POLITELY)', foot: 'Walking is running that gave up', color: '#35c3cf'},
  {day: 'Thursday', big: '3 HANDS', small: 'PER TEAM MEMBER', foot: 'Find your third hand today', color: '#9ad94a'},
  {day: 'Friday', big: 'WOW', small: 'THE GOAL', foot: 'Every order. Every car. Wow.', color: '#b58cff'},
]

/** How Ottaline sends you out: two lines, chosen by who is missing. */
export const BRIEF = {
  full: [
    ['Everyone turned up. Suspicious.', 'Keep your own pace. I will tell you when it is wrong.'],
    ['Full crew. Enjoy it. It is the only one.', 'Frozen last, heavy low. Go.'],
  ],
  noPell: [['Pell-Pell is out. Overflow is a rumor today.', 'If the computer says two, believe one.']],
  noPim: [['Pim is out. You are the runner.', 'A car beeps, you drop it and go. Do not argue with the car.']],
  short: [['Short day. Gutter is out, Pell is out, the floor is yours.', 'Brightly is in. He will not help.']],
  friday: [['Friday. Everything at once, then the gates shut.', 'Last one to the horn carries nothing home.']],
}
