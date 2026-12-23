// What the crew and management send to the cuff. Plain data, for the rules to send as `message` events.
//
// MESSAGES[moment] is a list of {from, text, reply?}. `from` is a crew id (people.mjs). Send one, never the same twice a day.
// reply: [{id, label, mood?, smile?, then}]  mood: change to the sender's opinion of you (-1..1 scale, small steps),
// smile: change to the Smile Score, why: what stands beside the score then, without the question. then: what the sender says back.

export const MESSAGES = {
  // sent once, early
  morning: [
    {
      from: 'brightly',
      text: 'Good morning, star! This week we aim to hand over orders before guests have finished leaving home.',
      reply: [
        {id: 'sure', label: 'Love it!', smile: 1, why: 'You love the plan', mood: 0.02, then: 'I knew you would. I wrote down that you said it.'},
        {id: 'how', label: 'How?', mood: -0.02, then: 'Great question. Great, great question. Anyway.'},
      ],
    },
    {
      from: 'pim',
      text: 'Race you to the first shelf. I am already losing.',
      reply: [
        {id: 'on', label: "You're on", mood: 0.08, then: 'Yes! Chalk is out. No shortcuts. Some shortcuts.'},
        {id: 'later', label: 'Not today', mood: -0.04, then: 'That counts as a win for me. Marking it.'},
      ],
    },
    {
      from: 'desk',
      text: 'Three of us packed your bench. One of us wants it noted.',
      reply: [
        {id: 'thanks', label: 'Thank you, all', mood: 0.08, then: 'Dorl says you are welcome. Dorl did not say it nicely.'},
        {id: 'which', label: 'Which one?', mood: -0.02, then: 'We are not a which.'},
      ],
    },
  ],
  // around mid-morning and midday
  nudge: [
    {
      from: 'brightly',
      text: 'Tiny note! Your pace is wonderful. Could it be a different wonderful? A faster one?',
      reply: [
        {id: 'yes', label: 'On it!', smile: 2, why: 'You promised to be faster', mood: 0.02, then: 'Music to my feelers.'},
        {id: 'no', label: 'This is the pace', smile: -3, why: 'You like your own pace', then: 'So honest! I love that. I have subtracted it.'},
      ],
    },
    {
      from: 'brightly',
      text: 'Survey time! How happy are you to be measured right now?',
      reply: [
        {id: 'very', label: 'Very', smile: 3, why: 'Very happy to be measured', then: 'The graph thanks you.'},
        {id: 'busy', label: 'I am working', smile: -1, why: 'Too busy to be happy', then: 'Recorded as: very.'},
      ],
    },
    {
      from: 'brightly',
      text: 'Reminder: walking is just running that has given up.',
      reply: [
        {id: 'ok', label: 'Noted', smile: 1, why: 'Wise words, noted', then: 'Frame it. I did.'},
        {id: 'hall', label: 'No running in the halls', mood: -0.03, then: 'Correct! Which is why we call it urgent strolling.'},
      ],
    },
  ],
  // somebody asks a small favor
  favor: [
    {
      from: 'ottaline',
      text: 'Bay door is jammed with empties. Take the long way past me if you can. I have a tip.',
      reply: [
        {id: 'sure', label: 'Coming', mood: 0.06, then: 'Good. The tip: the lift lies about its floor. Count the bumps.'},
        {id: 'cant', label: 'Buried, sorry', mood: -0.02, then: 'Fine. Stay alive.'},
      ],
    },
    {
      from: 'gutter',
      text: 'Lamp found a lost button under aisle nine. Yours?',
      reply: [
        {id: 'mine', label: 'Maybe!', mood: 0.02, then: 'Maybe is not on the form. Keeping it warm for you.'},
        {id: 'notmine', label: 'No, but thank you', mood: 0.08, then: 'First thank you of the week. It goes in the jar.'},
      ],
    },
    {
      from: 'pell',
      text: 'Which shelf did I put the overflow tops on. Asking for me.',
      reply: [
        {id: 'guess', label: 'The high one', mood: 0.08, then: 'They are ALL high ones. But yes. That one. Genius.'},
        {id: 'write', label: 'Write it down', mood: -0.08, then: 'I will write that down. Where is my pen.'},
      ],
    },
    {
      from: 'pim',
      text: 'Is it cheating if I go down the stairs? Asking before, this time.',
      reply: [
        {id: 'fine', label: 'All is fair', mood: 0.06, then: 'Excellent. Wheeee.'},
        {id: 'yes', label: 'Yes', mood: -0.02, then: 'Then I did not. Ask me nothing.'},
      ],
    },
  ],
  // after the player has been late
  late: [
    {from: 'ottaline', text: 'That one slipped. Next one. Do not look back, it is still there.'},
    {from: 'desk', text: 'Guest asked where you were. Four of us gave four answers.'},
    {from: 'brightly', text: 'Late is just early for tomorrow! Please never say that to a guest.'},
    {from: 'pim', text: 'You were late. I am not judging. I am tallying.'},
  ],
  // after a crash that brought the ambulance
  crash: [
    {from: 'ottaline', text: 'I heard the siren. I am not asking. Finish your line.'},
    {from: 'pim', text: 'WAS THAT YOU. That was you. Teach me. Do not teach me.'},
    {from: 'gutter', text: 'On my way with the broom. Please hold your next crash until I finish this one.'},
    {
      from: 'brightly',
      text: 'What energy! I have scheduled a little chat about where to put it.',
      reply: [
        {id: 'sorry', label: 'I am sorry', mood: 0.04, then: 'Aww. Say it again later, with a form.'},
        {id: 'them', label: 'They walked into me', mood: -0.06, then: 'Fascinating. Bring diagrams.'},
      ],
    },
  ],
  // a good run of orders
  praise: [
    {from: 'ottaline', text: 'Clean. Do it again.'},
    {from: 'pim', text: 'Three in a row. I drew a star. It is a bad star but it is yours.'},
    {from: 'desk', text: 'All four of us agree: nice. Mark the date.'},
    {from: 'brightly', text: 'Sensational! So sensational that it is now the new minimum.'},
    {from: 'pell', text: 'I saw that. I was up high. Very tidy.'},
  ],
  // midday break
  lunch: [
    {from: 'ottaline', text: 'Break. Sit on something. Not the stock.'},
    {from: 'brightly', text: 'Enjoy your break! It is timed, and I am so excited about the time.'},
    {from: 'gutter', text: 'Mopped by the fountain. Sit there. Admire it. Do not spill.'},
  ],
  // the last hour
  closing: [
    {from: 'ottaline', text: 'Last promises. Calm feet. We go home whole.'},
    {from: 'brightly', text: 'Final hour! If everyone hurries gently at once, I get a plaque.'},
    {from: 'pim', text: 'Loser carries the totes back. I have been practicing carrying totes.'},
  ],
}
