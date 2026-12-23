# The interface

How every screen of the park and its game is laid out, lettered, colored and moved. [Dewglass](../src/shift/wrist/README.md) says what our glass *is*; this page says how to use it well.

It was written in December 2026 after reading the public guidelines of Apple, Google, Microsoft, IBM, Atlassian and Ant Design, and measuring our own screens against them. The rules are in our words and fitted to our game. [Where they come from](#where-the-rules-come-from) is at the end. The numbers live once, in [`scale.mjs`](../src/shift/wrist/scale.mjs) and [`glass-hours.mjs`](../src/shift/wrist/glass-hours.mjs).

## In one minute

1. **The glass may sway, the words stand still.** Names, numbers and icons in a list share one straight edge, whatever shape the glass around them has.
2. **Everybody can read it at every hour.** Words reach 4.5 to 1 against the worst spot of the glass behind them. Marks and edges that mean something reach 3 to 1.
3. **Eight sizes of type, one scale of space.** If two things differ, let them differ clearly. If not, make them the same.
4. **Near means related.** 8 inside a group, 24 between groups.
5. **Amber means "do this next". Nothing else is amber.** That is one button, and at most the one shelf or bay to go to. Chosen is brighter glass with an aqua edge. Where you are is the ring.
6. **One loud thing at a time.** One big button, one strong movement, one alarm.
7. **A thumb gets 44 pixels,** even when the glass is slimmer.
8. **The harmless choice is the bright one.** Whatever loses something asks first, says what is lost, and is never lit by default.
9. **The button says what happens. The joke stands next to it.**
10. **An empty place tells you what to do next.** So does a place that scrolls: its edge fades where more follows.

## Space

One scale, counted at 1280 x 720: **2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64**. In CSS `var(--s-8)`; it grows with the window.

| Between | Use |
|---|---|
| An icon and its word | 8 |
| A title and its second line | 2 or 4 |
| Parts of a row | 12 |
| Rows of a list, tabs, replies | 8 |
| Buttons side by side | 16 |
| The edge of a pane and its words | 24 above and below, 32 at the sides |
| One group and the next | 24 |
| The last group and the buttons | 24, or 32 in a long question |
| Glass and the edge of the window in play | 24 |

- A group must be visibly further from its neighbor than its own parts are from each other. Distance first, then a line, then a new piece of glass. Three rims around one switch are two too many.
- Space belongs to the parent as padding and gap, hardly ever to the child as a margin.
- `--inset` is where the words of a row begin and end. Switches, sliders, choices and rows all use it, so a page has one left edge and one right edge.
- `--sink` is the one pixel that glass gets extra at the bottom, because light pools there and words look low without it.
- Sizes of *things* (a tote, a face, a map) are drawing, not spacing. Choose them freely in `--u`.
- A pane is as tall as what is in it. Half a pane of nothing is worse than a smaller pane.

**Lines on the cuff.** Three are enough: the rail starts on one, the open page starts on the second, everything ends on the third. Words keep 16 away from the inner rim, because the rim is drawn and moves.

## Type

Whole fonts, not sizes: `font:var(--f-body)`. Fredoka for names, numbers and buttons, the system's own face for sentences.

| Name | Size and line | For |
|---|---|---|
| `note` | 13 / 1.35 | The quiet second line, help, a time stamp |
| `body` | 15 / 1.42 | Sentences: what somebody says, what a setting does |
| `key` | 13 / 1, Fredoka | Key caps, counts, chips |
| `small` | 15 / 1.2, Fredoka | Tabs, replies, small buttons |
| `label` | 17 / 1.2, Fredoka | Names, buttons, prompts, times in a list |
| `title` | 21 / 1.15, Fredoka | A land, a card, the big button |
| `head` | 28 / 1.1, Fredoka | The title of a page or a question, the clock |
| `hero` | 38 / 1.08, Fredoka | The title of a whole screen |
| `sign` | 56 / 1, Fredoka | A shelf's sign, readable from a moving cart |
| `giant` | 78 / 1, Fredoka | The one number of a screen |

- The most important word on a screen is the largest. In play that is the next shelf, not the score.
- At most five sizes on one screen, six where there is a shelf sign. "B 3" at 56 beside 21 beside 13 is the best lettering we have. Be that brave elsewhere.
- Between two ranks change the size *and* the color (`--ink`, `--dim`). Never make a word quiet by fading it.
- Nothing under 13. A lone digit inside a drawn mark may be 12. A map on a phone names fewer places, not smaller ones.
- Numbers that are compared stand under each other with one right edge and figures of equal width.
- A countdown sits in a small pill, the clock never does. Nobody should mix up 2:14 left and 2:14 in the afternoon.
- Running text is 40 to 70 letters wide.
- Sentence case. No spaced capitals.
- Glass grows with its words: `min-height`, never a fixed height. Every screen survives text size 140 percent on a phone held sideways. Side by side then becomes stacked.

## Color

**The hour** colors the glass: `--ink --dim --a --b --c --well --rim-a --rim-b --deep`. Words must be readable on `a`, `b` *and* `c`; a test checks this for every tenth of an hour. The glow of the evening therefore sits in the rim and along the bottom edge, not in the floor under the words.

**Tones** are whole sets of glass, edge and words. Take the set, never one color out of it. `soft` is a hint, for tags and rows. `bold` is for the one thing that matters now.

| Tone | Means | Class |
|---|---|---|
| Sap | Do this next | `t-sap`, `t-sap bold`; a button with `tone: 'action'` |
| Good | It worked, it is right | `t-good` |
| Alarm | Late, wrong or about to be lost | `t-alarm`; a button with `tone: 'danger'` |
| Frost | Cold, or simply new | `t-frost` |

**Ten steps of one color.** Everything else that needs a color takes one of ten steps of it, from [`ten-steps.mjs`](../src/core/ten-steps.mjs). Step 6 is the color itself. Each lighter step turns a little toward the sun, each darker one a little toward the night, because that is how light and shade look. White makes chalk, black makes mud.

| Step | On a screen | In the park |
|---|---|---|
| 1 | Paper, the floor of a page | A ceiling in lamplight |
| 2 | Soft glass | Plaster near a lamp |
| 3 | A calm land on the map | A top edge that catches light |
| 4 | An edge | The face toward the lamp |
| 5 | Brighter, under your finger | Highlights on props |
| **6** | **The color** | **The material** |
| 7 | Pressed, a strong edge | The face turned away |
| 8 | Icons, large words | Under a shelf |
| 9 | Quiet words | Joints and gaps |
| 10 | Words | Lettering on it |

![Every land in ten steps, by day and at night](views/ten-steps.webp)

At night the jobs keep their numbers and only the direction turns: `tenAtNight(color, ground)` starts just above the ground and ends in pale words. Say "step 3 of Tide Court" and it is right at noon and at midnight. A test holds step 10 to 7 to 1 on steps 1 to 3 by day and 4.5 to 1 at night, for every land.

- **Chosen** is `dw-chosen`: brighter glass, a thicker aqua edge. Open orders, picked settings, the floor you look at.
- News that is not an emergency is not red. Two new offers are frost.
- Color never stands alone. Add a shape, a mark or a word; add two where a mistake costs something. A switch says On or Off.
- Words over a moving or bright picture need glass, dark water or ink that suits the hour behind them. A shadow is not enough.
- High contrast must reach every screen: solid glass, quiet words in full ink, thicker edges, no ripples.

## Height

Light comes from the upper left, so shadows fall a little to the right. There are four heights, and the shadow tells which.

| Height | For | How |
|---|---|---|
| Lying | Rows of a list, wells | `flat: true` |
| Resting | Buttons, tabs, chips | the default |
| Floating | Notes, prompts, cars: over the park | `lift: 2` |
| Raised | Panes, questions, the cuff | `lift: 3` |

In the dark, what lies nearer is lighter. Glass that carries sentences is nearly solid (94 percent). Glass that carries only a mark may be thinner, down to 72.

Layers have names too: `--l-glance --l-thumbs --l-cuff --l-screen --l-modal --l-ring`.

## Motion

- **Things that move use springs** (`--open --close --pop --press --settle`). Things that only appear use a fade: `--quick` 0.11, `--fade` 0.16, `--slow` 0.24 seconds. Color and opacity never bounce.
- What arrives overshoots once and a little. What carries sentences overshoots less than what carries a count. `--jelly` is for the tiny and glad: a count, a stamp, a switch.
- Leaving is quicker than coming. A group arrives 35 thousandths apart, eight steps at most.
- **The glass answers the hand.** Every button is squeezed when pressed: its corners tighten and flow back. The chosen tab turns from bud to pod. Use `skin.morph(shape)`; every shape can become any other.
- Pages slide the way you went: to the right page from the right, back from the left.
- **At most three endless movements on a screen, one of them strong.** In play it belongs to whatever is most urgent. The others hold still.
- Nobody waits for a show. Buttons work from the first moment, and any key finishes a count.
- "Camera motion: None" and the computer's own wish stop everything here too. Then things fade in; they do not jump.

## Touch, keys and pads

- 44 pixels for every target, 8 between two. The kit grows the area that answers and leaves the drawing slim (`dw-reach` for your own pieces).
- Three different looks: *lit* (the ring), *chosen* (`dw-chosen`), *pressed* (squeezed). The ring has a dark aqua line outside, so it shows on white, on amber and at noon.
- Something chosen in a list also carries a small drop, so that color is not its only sign.
- When the lit thing disappears, its neighbor is lit, not the top of the page.
- The shoulder buttons turn pages both ways wherever there are tabs. Marks on screen match the pad in the hand.
- **Back is at the lower left, everywhere, and is called Back.** Escape and B do the same. Two exceptions: "Back to the park" leaves the game and says so, and on a phone the cuff's "Put away" is at the right, because Ping has the left corner.
- The main button comes first, on the left, and is the only amber one. If the player should decide freely, no choice is amber.
- On a phone, a button for a thumb may stay away until it can do something.

## Saying things

- **Button:** a verb, one to three words, understandable without the text above it. "Clock in", "Keep this week", "Start over". Never "OK", "Yes" or "Fine". (Under a bill, "Fine" is a pun, and allowed once.)
- **Title:** the fact. **The small line:** the joke. In a warning there is no joke at all.
- **A line heard once may be funny. A line heard five times a day is plain.**
- Where before what: "Bay C: bags for Professor Hob".
- Our words, always the same ones: cuff, tote, bay, shelf, spree, Smile Score, Clock in, Back, Leave.
- 24 hours on the clock, no zero in front. "1 of 3", not "1/3".
- The machine never shouts. Guests may, and Mr. Brightly must.

**Messages**

| Kind | Where | How long |
|---|---|---|
| Something you just did | Beside it | 4 seconds |
| Somebody talks | Lower right, two at most | 5 to 9 seconds, longer for longer words |
| Somebody asks | The same, then a small face | Until it is answered |
| A warning | The same | Until seen, or 8 seconds, then on the cuff |

Everything that was said stays on the cuff. The same subject is told once. A count on a tab means "not seen yet" and goes when it is seen.

## Kinds of screens

- **In play.** Instruments hang at the edges, the middle stays empty at speed. Seven things at once are plenty: fold the rest ("+2 more", which wears the worst mood it hides).
- **A list and its page.** List at the left, page at the right, the chosen row marked. On a phone the page has less in it, but nothing important goes missing.
- **Settings.** Heading, few groups, everything takes effect at once. A switch says what it turns on, a slider says what its two ends mean and marks the usual value.
- **A question.** Title, one or two sentences, two or three buttons. Title and buttons stay in place while long text scrolls.
- **The end of a day.** First the result and what it means, then anything with a consequence, then the reasons, then the gifts, then two ways to go on.
- **Paper.** Forms, bills and letters in the office are printed matter: straight edges, rules, tick boxes, a torn roll. Same type and space, no glass. The joke is how well they are made.
- **The gate.** The page around the park is its evening front: plum glass and brass, the same steps and letters. "Work a shift" is the one piece of the game's morning glass on it.
- **An empty place.** A face, what is the case, what to do about it, one button: `nothing({art, title, line, action})`.
- **Waiting.** Under a second say nothing. After three say what is happening. Hold the place of what is still coming.

**Three sizes of window.** *Hand*: up to 520 high, a phone held sideways. *Desk*: the drawing at 1280 x 720 and its enlargements. *Narrow*: up to 700 wide, for the park's own page. Decide by the room there is, not by the device.

## What we do differently on purpose

- **No rectangles, no pills, no equal corners.** The big systems build trust with straight boxes. Our glass is alive; the words inside are what is straight.
- **Overshoot.** Several of them forbid it. Water wobbles. We keep it small, and away from sentences.
- **Glass for everything.** Apple keeps glass for controls. Our cuff *is* a piece of glass on your arm. We answer with thicker glass where people read.
- **Colors by the hour.** They want one palette, perhaps a dark one. The park's clock is our palette.
- **Jokes.** Most guidelines ban them from messages and empty pages. Ours live there, never where somebody needs help.
- **Management blames you.** "Never blame the user" is right for real errors, and those are kind here. Mr. Brightly is not a real error.
- **Painted, never blurred.** Live blur over a moving park costs too much.
- **No neutral grays, no twelve columns, no tooltips.** A pad and a thumb cannot hover; the name stands on the thing.

## Building with it

```
node tools/look.mjs [file] -v     every size, space, color, time or layer that a screen writes by hand
node --test src/shift/wrist/test/  readable at every hour, and no more of them than before
```

A number that has to stay on its own says why on its line: `/* own: the stamp is a drawing */`. The park's own page carries the same steps as `--pg-` variables in [`page.css`](../src/guest/page.css), and `/page-lab` on the development server shows its cards, map, passport and the older shift's display without the park. The printed guide has them as plain pixels.

Before we did this, one page of the cuff showed seventeen sizes of type, amber meant five things and four materials stood side by side. Nobody had chosen that; it grew. Hence the count.

What floats over the park (speech, prices, names) asks `taken()` in [`places.mjs`](../src/shift/wrist/places.mjs) where glass already hangs and keeps out of its way.

Before you call a screen done: look at it at 1280 x 720, 1600 x 900 and 844 x 390, at noon and at night, with text at 140 percent, with high contrast, with nothing in it and with too much in it.

## Where the rules come from

Six public guidelines, read in December 2026. We took ideas and compared numbers. None of their artwork, icons, fonts or code is here.

| Source | What we learned most from it |
|---|---|
| [Apple, Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/layout): layout, typography, color, materials, motion, accessibility, designing for games, game controls, feedback | Contrast on glass, thickness by what it carries, a safe line inside the edge, 44 points, choices that lose something, pads and thumbs |
| [Google, Material 3](https://m3.material.io/foundations/layout/canonical-examples/overview): canonical layouts, spacing, type, shape, motion, states | Expressive container, calm content; shapes that answer the hand; separate springs for movement and fades for color; list and detail |
| [Microsoft, Fluent 2](https://fluent2.microsoft.design/layout): layout, typography, material, elevation, motion | A ramp of space in steps of four, few heights with two-part shadows, glass for what comes and goes, order of messages |
| [IBM, Carbon](https://carbondesignsystem.com/building-blocks/foundations/spacing/overview): spacing, type sets, motion, status, empty states, data | The scale from 2 to 64, at least two signs for a state, empty places that help, grouping status lights, the worst spot of a gradient counts |
| [Atlassian](https://atlassian.design/foundations/spacing/): spacing, tokens, typography, color roles, messages, writing | Whole styles instead of sizes, colors as sets with a meaning, one place for numbers and a test that guards it, "over five times a day is plain" |
| [Ant Design](https://ant.design/docs/spec/layout/): layout, proximity, alignment, contrast, repetition, result and empty pages | 8, 16, 24; one start line; if things differ, let them differ clearly; the order of a result page; [one color as ten steps](https://ant.design/docs/spec/dark), each with a job, and the same ten turned round for the dark |
