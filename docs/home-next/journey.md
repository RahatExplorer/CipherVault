# All six machines, start to finish

The film of the whole scroll, down and back up: `frames/journey.jpg`. Hashing has its own page, `hashing.md`.

## Scores

My own judgement from the films. Each of the five new machines was filmed and corrected at least twice.

| Machine | Score | Its own rhythm | Weakest point |
|---|---|---|---|
| Hashing | 9 | Slow rise, one slam | The crushed letters are small |
| Encoder | 9 | Quick chatter, three letters at a time | The bits are thin on a phone |
| Ciphers | 9 | Single clicks, as fast as your hand | On a wide screen the dial letters away from the window are faint |
| Passwords | 8 | One long pull, twelve stops | Dark and plain below the wheels |
| AES Vault | 8 | Letters go in, one heavy latch | A changed byte is a small mark on a large lock; the refusal is quiet to look at |
| RSA Keys | 8 | Slow turn, slide, pins, drawer | The busiest machine. The pins are small, so the refusal is understood from the text first |
| Whole journey | 8 | | Between two machines both stand at the sides for a moment, and the message holds the middle |

## What really happens

| Machine | Real part |
|---|---|
| AES Vault | AES-256-GCM. Tamper changes one byte, then the browser's own decryption refuses it |
| RSA Keys | RSA-OAEP. The wrong key is a real second key, and the browser refuses it. Keys are made off the page's main thread |
| Ciphers, Encoder | Computed from the message at every step |
| Passwords | 12 characters from `crypto.getRandomValues`. This machine is never given the message |

## Speed

Radeon RX 9060 XT, Chrome, 240 Hz screen, all six machines there and back. A 60 fps frame has 16.7 ms.

| Size | Average | 99% of frames under | Slowest | Frames over 20 ms |
|---|---|---|---|---|
| 2540x1300 | 4.4 ms | 8.4 ms | 25 ms | 2 of 7,157 |
| 1440x900, sharp screen (1.5x) | 4.7 ms | 8.4 ms | 33 ms | 2 of 6,740 |
| Phone size, on the same computer | 4.2 ms | 4.3 ms | 17 ms | 0 of 7,554 |
| 1440x900, processor slowed 4 times | 11.1 ms | 25 ms | 29 ms | 564 of 2,861 |

The rare slow frames fall at different places each time, which fits the browser clearing memory. Halving the garbage per frame reduced them but did not remove them.

## Memory

Ten minutes of scrolling, typing, resizing and using all machines. Script memory after a forced clean-up:

| Start | 1 min | 5 min | 10 min |
|---|---|---|---|
| 12.5 MB | 13.5 MB | 14.0 MB | 13.8 MB |

The page's process stayed between 243 and 284 MB and ended at 269 MB. No errors.

## Quality and loading

- Quality drops one step at a time when frames are slow. It tries one step up after a calm period while the picture stands still, and waits longer after each failed try.
- Text and the still picture are there at once. The 3D picture fades in over them.

## Checked

| Check | Result |
|---|---|
| Skip the chamber | Works from 11 places, on desktop and phone size, by click and by Enter |
| Mouse, touch (emulated), keyboard | All machines can be used with each; no focus on hidden text |
| Scrolling back | 0 different pixels at 17 places once settled |
| Reduced motion, `#still`, no JavaScript | All six tools readable, no 3D loaded |
| Text contrast | At least 4.5 to 1, five sizes, all six machines |
| axe | No violations at five states. It cannot measure text over the 3D picture; the row above does |

The test browser crashed several times. It also crashes on an empty page when the test pulls large pictures out of it, so that comes from the test method. Two crashes came in a test that pulls out no pictures; I could not repeat them.

## Not tested

- A laptop graphics chip. 60 fps there is a target, not a result.
- Real phones and their on-screen keyboard.
- Safari and Firefox.
- A screen reader.
- The sounds by ear. Only level and length were measured.
