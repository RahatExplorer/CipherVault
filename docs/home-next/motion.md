# Motion guide

Every move answers one of two things: your **scroll** or your **typing**. If neither changes,
the page is still and stops drawing.

## Curves

| Name | Used for | Shape |
|---|---|---|
| `heavy` | Anything made of steel | Barely moves for the first fifth, passes its stop by 2 to 3% at 72%, comes back to just under at 88%, rests at 100% |
| `glide` | Camera | Slow at both ends, no overshoot. A camera that bounces makes people ill |
| `--ease` | Buttons, links, text | `cubic-bezier(.22,1,.36,1)`, 160 to 240 ms |

Scroll position goes through one critically damped spring (about 0.35 s to settle), so a notchy mouse
wheel still gives smooth motion. Everything scroll-led is a pure function of that one number. That
is why scrolling back is an exact reverse.

## What each move means

| Move | Means | Driven by | Range |
|---|---|---|---|
| Hex bytes light up under the field | This byte is being sent | Typing | 40 bytes a second |
| Pulses in eight seams | The eight bits of each byte, 1 is lit | Typing | about 7 units a second |
| Hex etched on the collar | The byte has arrived and is stored | Typing | glows, cools in 0.9 s |
| Lock rings turn | The path to the core is being lined up | Scroll | 8-24%, 12-27% |
| Pulses run to the core | The stored bytes are being read | Scroll | 24-37% |
| Camera swings low and close from the left | Look at how thick this is | Scroll | 8-24%, back by 52% |
| Bolts pull back | Unlocked | Scroll | 33-44%, 0.5% apart |
| Door comes forward, then swings | Open | Scroll | 40-48%, 44-66% |
| Shutter blades part | You may come in | Scroll | 62-74%, 0.5% apart |
| Reflections slide over the steel | You moved the mouse | Mouse | follows, about 0.3 s |

## In the chamber

100% is where the camera reaches Hashing. The turn uses the scroll after that.

| Move | Means | Driven by | Range |
|---|---|---|---|
| Letters leave the seams and form a line | These bytes were your message | Scroll | 55-70% |
| The line rises over the press as the camera enters | The message comes in with you | Scroll | 67-82% |
| Letters fall into the press | It is being read | Time | first 2.1 s, starts at 86% |
| Ram rises slowly, then drops | All of it is crushed at once | Time | drop takes 0.1 s |
| Letters flatten when the ram touches them | It cannot be undone | Time | same moment |
| Fingerprint appears from the front round both sides | The result | Time | 1.1 s |
| One changed letter glows and falls again | This is what you changed | Typing | whole strike 1.5 s |
| The ring of machines turns | Next tool | Scroll | between stops at 94.5, 134, 174, 214, 254 and 294% |
| Three letters drop, bits run down, four characters light | Same bits, new groups | Time | about 0.2 s a group |
| Letters fall behind the bars, the shackle drops | Locked | Time | once |
| Shackle springs up, or the key is thrown back | The real decryption worked, or refused | Click | 1.75 s |
| The dial clicks round | Every letter moves one further | Hand, finger or slider | one click a letter |
| The lever falls, twelve wheels stop from left to right | New random characters | Hand, tap or key | once a pull |
| The turret swaps keys, the pins ride over the key | This key is being tried | Click | pins line up only for the right key |

The press has its own clock, because a slam cannot follow a slow finger. It takes 3.3 seconds, then stops.
The other machines work the same way, each on its own clock.
Scroll back below 80% and it runs backwards. Scroll on and it finishes out of sight; it never holds the page.

While someone types, the ram waits at the top and strikes 0.2 s after the last key. New text replaces waiting text, so there is no queue.

The turn uses its own curve: slow start, slow stop, then a small rock against the stop (under 1%).
The next machine pushes the last one out of the front.

## Rules

1. A heavy part never starts at the same moment as another. Each starts before the last has settled.
2. Light never decorates. If no byte is moving, no light.
3. No loops. The sample message plays once, and again only if the field is emptied.
4. Movement that starts by itself ends within five seconds.
5. Nothing jumps when scrolling back, resizing or pausing.

## Below the chamber

Everything else stands still. The only light is on bytes that move, and on the seam above the row that is working.

| Part | What moves | Answers |
|---|---|---|
| Hashing | The message is pressed flat and comes back as the hash | The row coming into view, the pointer or keyboard focus |
| Encoder | Groups of four letters drop in, one group for every three | same |
| AES Vault | Two halves close towards the middle, then one short jolt | same |
| Ciphers | The line clicks round three times, one letter further each time | same |
| Passwords | Twelve wheels stop one after another | same |
| RSA Keys | A key pushes the letters up like pins, from left to right | same |
| Privacy | The five characters come loose from the hash | Scroll, and back again |
| Ending | Steel bolts lift off the letters on the `heavy` curve, then a light runs along the seam to the button | Scroll, and back again |

A row takes 1.7 to 2.3 seconds and never repeats by itself. On a phone only the row nearest the middle works.
No movement changes the size of anything. See `ending.md`.
