// The odd little things guests leave you. Plain data; gift-models.mjs builds them, about hand high, standing on y = 0.
export const GIFTS = [
  {id: 'pocket_sun', name: 'Pocket sun', story: 'Professor Hob says it is a small one, and probably safe.'},
  {id: 'third_pebble', name: 'Three-eyed pebble', story: 'It has not blinked yet. You are fairly sure.'},
  {id: 'tide_globe', name: 'Tide globe', story: 'Shake it and a tiny sea goes out, then thinks about coming back.'},
  {id: 'spring_hopper', name: 'Spring hopper', story: 'Bodo wound it up so hard that it is still nervous.'},
  {id: 'kite_fish', name: 'Kite fish', story: 'Folded from last week’s receipt. It flies if you believe in refunds.'},
  {id: 'teacup_cactus', name: 'Cactus in a cup', story: 'Water it once a moon. Compliment it more often.'},
  {id: 'storm_bottle', name: 'Bottled weather', story: 'A very small storm with a very large opinion.'},
  {id: 'best_bay', name: 'Best Bay trophy', story: 'Slightly crooked. Management did not approve it, which is why it counts.'},
  {id: 'shell_horn', name: 'Humming shell', story: 'Hold it close and you can hear closing time.'},
  {id: 'cart_cozy', name: 'Cart handle cozy', story: 'Knitted by Nana Brumm. Your hands will never be cold on shift again.'},
  {id: 'fast_top', name: 'Impatient top', story: 'It spins the other way if you keep it waiting.'},
  {id: 'nothing_key', name: 'Key to nothing', story: 'Sorrel counted every lock in the park. It fits none of them.'},
  {id: 'jelly_lamp', name: 'Jelly lamp', story: 'Glows when someone nearby did a good job. No pressure.'},
]
export const gift = id => GIFTS.find(g => g.id === id)
