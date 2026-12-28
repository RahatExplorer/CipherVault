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
| Byte-wide bus drops into a bay | This tool is being given data | Scroll | 76-94%, left to right |
| Tool closes into shape | Ready | Scroll | 80-99%, 1.2% apart |
| Tool plays its own action | What the tool does | Hover or focus | about 0.4 s |
| Reflections slide over the steel | You moved the mouse | Mouse | follows, about 0.3 s |

## Rules

1. A heavy part never starts at the same moment as another. Each starts before the last has settled.
2. Light never decorates. If no byte is moving, no light.
3. No loops. The sample message plays once, and again only if the field is emptied.
4. Movement that starts by itself ends within five seconds.
5. Nothing jumps when scrolling back, resizing or pausing.
