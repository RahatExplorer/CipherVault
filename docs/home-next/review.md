# Review

Scores are my own, from the frames in `frames/`. Each sheet shows the typing moment and every 10% of the scroll.

| Round | Composition | Lighting | Materials | Motion | Readability | Originality | Fixed next |
|---|---|---|---|---|---|---|---|
| 1 | 7 | 5 | 5 | 6 | 5 | 8 | Lighting, materials |
| 2 | 6 | 6 | 7 | 7 | 8 | 9 | Composition, lighting |
| 3 | 7 | 7 | 8 | 6 | 8 | 9 | Motion, lighting |
| 4 | 8 | 8 | 8 | 8 | 8 | 9 | Unslop and accessibility findings |
| 5 | 8 | 8 | 8 | 8 | 9 | 9 | |

## Evidence for the final scores (`frames/round-5.jpg`)

- **Composition 8.** 0%: the seams leave the field and run into the door. 100%: each tool stands over its own label. Held back by 50%, a plain front view, and by the empty lower quarter at 100%.
- **Lighting 8.** 30%: light only on the bytes and the core. 40%: none, because nothing is being sent. Held back by 60%, where the open doorway is dim and flat.
- **Materials 8.** 20% and 40%: brushed grain and edge highlights follow the angle of each ring. The wall is plainer than the door.
- **Motion 8.** 20% to 40%: rings, pulses and bolts overlap. Going back up gives the same pixels as going down. The film was checked in frames and numbers, not by a person watching it.
- **Readability 9.** Lowest measured text contrast is 6.3 to 1 on phone and 7.5 to 1 on desktop.
- **Originality 9.** The bytes in the page, on the ring and in the light are the visitor's own ciphertext.

## Checked

| Check | Result |
|---|---|
| Typed text | Decrypts back to what was typed; page and ring show the same bytes; new IV every time; key cannot be exported |
| Privacy | No requests while typing, nothing in storage or cookies, page policy blocks connections |
| Reverse | 0 different pixels at 14 scroll points once settled |
| Layout | 12 sizes from 320x568 to 2560x1200: on the grid, no overlaps, no sideways scroll |
| Keyboard | Every control reachable, skip link works, the page scrolls to whatever has focus |
| axe | No findings, live or still. In high contrast mode it reports contrast, which it cannot measure there; checked by eye |
| Still page | Shown for reduced motion, no graphics card, blocked Three.js, very short windows, high contrast mode and `#still` |
| Speed | RX 9060 XT, 1440x900: 4.2 ms a frame, 4.3 ms at the 95th percentile |
| Quality drop | With an artificial delay on each frame, it went from 40 ms to 16 ms by itself |
| Idle | Draws nothing when nothing changes |

## Not tested

- A normal laptop's graphics chip. 60 fps there is a target, not a result.
- Real phones, Safari and Firefox. Phone frames come from Chrome's emulation.
- A screen reader.
