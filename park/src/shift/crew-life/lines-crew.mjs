// What the crew say out loud. Short, one breath. `warm` if they like you, `plain` otherwise, `cool` if they have had enough.

export const REMARKS = {
  ottaline: {
    warm: [
      'You are learning the corners.',
      'Bay four likes you. Do not let it.',
      'Left pocket. Spare tape. Take it.',
      'That load is stacked right. I am moved.',
      'Good legs today.',
    ],
    plain: [
      'Late is a shape. Do not make it.',
      'Heavy on the bottom.',
      'Frozen goes last.',
      'Smile anyway. Move.',
      'Count the totes, then count again.',
    ],
    cool: ['I saw.', 'Less noise. More shelves.', 'Not now.', 'You again.', 'Do the next one properly.'],
    pass: ['Four arms, still one break.', 'Somebody ask how my day off went.'],
  },
  pim: {
    warm: [
      'My tally says you are winning. Rude.',
      'I saved you the good cart!',
      'Teach me that corner. Slowly.',
      'We are a great team. I checked.',
      'Doughnut on your cart. Not from me. From me.',
    ],
    plain: [
      'I can do curbs. Probably. Watch.',
      'Race? No? Race.',
      'The stairs are faster if you do not count them.',
      'I have one arm and it is very busy.',
      'Do not look at my tally.',
    ],
    cool: ['Oh. It is you.', 'No races today.', 'I moved my wheel out of your way.', 'Careful. I bruise, somewhere.'],
    pass: ['Wheee. Sorry. Professional wheee.', 'When I grow up I want the outside shift.'],
  },
  pell: {
    warm: [
      'There you are! I kept the top shelf warm.',
      'I know where your toy is. Ask nicely. Just kidding, here.',
      'Come up here sometime. The view is all shelf.',
    ],
    plain: [
      'It is in overflow. Which overflow? Yes.',
      'I will remember that. Maybe.',
      'Ribbons do not fold laundry. I checked.',
      'Three shelves at once. Ask me nothing.',
    ],
    cool: ['I am high up and not listening.', 'Find it yourself.', 'You knocked my stack. My STACK.'],
    pass: ['Ladder? Never heard of it.', 'Who moved the plush. I moved the plush.'],
  },
  gutter: {
    warm: [
      'Lamp says hello.',
      'Left a clear path for you.',
      'You step over my wet patch. Noted. Loved.',
      'Found your tape. All five of me.',
    ],
    plain: [
      'Wet. Walk.',
      'Something rolled behind the kick plate.',
      'One left. Follow the light.',
      'I sweep, you drop. We have a system.',
      'Gutter. It is a name. Put it on the rota.',
    ],
    cool: ['I will be cleaning after you.', 'Mind the middle segment.', 'Again with the crumbs.'],
    pass: ['Segment three is on break.', 'Somebody dropped a small drum. It is mine now.'],
  },
  desk: {
    warm: ['Dorl says nice work. Do not tell Dorl we told.', 'We packed your bags first.', 'All four of us are pleased. Historic.'],
    plain: [
      'Three of us say yes. Sorry.',
      'Mim likes the substitution. Ostin does not.',
      'Receiving has no faces. Dorl wants to go anyway.',
      'Label facing out. Thank you.',
    ],
    cool: ['We voted. You lost.', 'Please speak to another side.', 'No comment from any of us.'],
    pass: ['Vell has an opinion. Vell is not sharing.', 'Bell is for customers only.'],
  },
  brightly: {
    warm: ['My favorite number! I mean person!', 'Look at you, contributing!'],
    plain: [
      'Big smiles! Small times!',
      'Every second is a gift. Return it to me.',
      'Love the walking. Hate the duration.',
      'You are doing amazing. Amazing is not on target.',
    ],
    cool: ['So much to discuss! Later! In a room!', 'I am writing something down. Ignore it.'],
    pass: ['Who is a team player? Everyone, mandatory.'],
  },
}

/** Said when you knock into one of them. */
export const BUMPED = {
  ottaline: ['Four arms and you still found me.', 'Watch the scanner.', 'Walk. Ride. Not through.'],
  pim: ['My tally! Oh no, my tally!', 'That was a foul. I am calling a foul.', 'Ow, my everything.'],
  pell: ['Timbeeer!', 'Stilts, friend. STILTS.', 'I was up there for a reason.'],
  gutter: ['That was segment two.', 'I am five pieces for a reason. You found it.', 'Lamp is fine. Pride, less.'],
  desk: ['All four of us saw that.', 'Dorl is writing it down.', 'We are a counter, not a bumper.'],
  brightly: ['Ha ha! Assault! I mean energy!', 'My mug! My beautiful numbers!', 'That is going in your file, star.'],
}

/** A favor they do when they like you, and the slight when they do not: what you see, and the words if any. */
export const DOUGHNUT = [
  'A doughnut is riding on your cart. Nobody admits to it.',
  'Someone left a doughnut with a napkin. The napkin says: eat fast.',
  'A doughnut. Sprinkles spell a lopsided P.',
]
