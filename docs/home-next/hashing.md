# Hashing in motion

The full path from the door to Encoder, in `home-next.html`. Encoder stands still for now. The other four machines are only scenery.

## Rounds

Each round was filmed frame by frame. The scores are my own, from those frames; nobody else has watched it yet.
Sheets: `frames/hashing-round-1.jpg` to `hashing-round-4.jpg`. Rows: flight, press, one letter changed, turn.

| Round | Flight in | Press | Edit | Turn | Phone | Fixed next |
|---|---|---|---|---|---|---|
| 1 | 6 | 7 | 7 | 4 | 6 | Turn: the front was empty and dark. Flight: the line tilted and crossed the press |
| 2 | 8 | 6 | 6 | 8 | 6 | Press: the ram stopped above the letters. Edit: everything fell again, so the changed letter was lost |
| 3 | 8 | 8 | 8 | 8 | 6 | Tablet and phone layout. Crushed letters washed out on the bright plate |
| 4 | 8 | 9 | 9 | 8 | 8 | |

Still the weakest: the letters bunch up for a moment at the top of the press, and halfway through the turn both machines stand at the edges.

The numbers below are from when only Hashing moved. `journey.md` has the current ones: letters no longer bunch up, the 33 ms phone frame is gone, and quality can recover.

## Speed

Radeon RX 9060 XT, Chrome, on a 240 Hz screen. Door to Encoder and back in 22 seconds, about 5,300 frames. A 60 fps frame has 16.7 ms.

| Size | Average | Slowest frame | Cost of the heaviest place |
|---|---|---|---|
| 2540x1300 | 4.2 ms | 8.5 ms | 6.3 ms, Encoder |
| 1440x900, sharp screen (1.5x) | 4.2 ms | 8.6 ms | 5.6 ms, Encoder |
| Phone size, on the same computer | 4.2 ms | 33 ms, once, when the door text starts to fade | 2.2 ms |
| 1440x900 with the processor slowed 4 times | 9.8 ms | 29 ms; 7% of frames over 20 ms | quality dropped two steps |

The first phone run had a frame of 180 ms at that same place. That is fixed.
From opening the page to the first moving frame takes 2.5 to 3.5 seconds here. The still picture and the working text field are there before that.

## Memory

Ten minutes of scrolling, typing, turning and resizing, 60 strikes. Script memory after a forced clean-up:

| Start | 1 min | 5 min | 10 min |
|---|---|---|---|
| 11.0 MB | 12.3 MB | 12.2 MB | 12.2 MB |

The number of shapes, shaders and page elements never changed. Textures went from 40 to 35 when the quality dropped.
Other tests ran on the same computer meanwhile, and pushed the quality to its lowest step. It only goes down, so it stays there until the page is reloaded.

## Tested

| Check | Result |
|---|---|
| Fingerprint and bit count | Same as a separate SHA-256 in Node, also for accents, Cyrillic and emoji |
| Fast typing | 40 keys at about 25 a second gave one strike and the newest result. Slowest frame 16.7 ms alone, 25 ms with three other tests running |
| Scrolling back | 0 different pixels at 14 places once settled |
| Leaving in the middle of a press | Four moments tried. The page always moved on; the result was ready on return |
| Mouse | Wheel runs to the end. A wheel turn takes over at once from a ride started by a click |
| Touch, emulated | Swipes run to the end, a finger takes over from a ride, targets are at least 44 px high |
| Keyboard | Every control reachable with a visible ring. Focus moves the page to the right place |
| Still page | Reduced motion, `#still`, no JavaScript, lost graphics. Editing and the real count work wherever JavaScript runs |
| Quality drop | With 32 ms of extra work on each frame it went down by itself |
| Sound | Nothing is created until the click. Loudest peak 56% of full scale |
| Text contrast | At least 4.9 to 1 at five sizes |
| axe | No violations at five states. It cannot measure text over the 3D picture; the row above does |
| Privacy | No outside requests, nothing stored |

## Not tested

- A laptop graphics chip. 60 fps there is a target, not a result.
- Real phones, and what their on-screen keyboard does to the layout. Phone results are Chrome's emulation.
- Safari and Firefox.
- A screen reader.
- The sound by ear. I measured level and length only.
