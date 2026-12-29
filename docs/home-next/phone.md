# Phones

Tested in Chrome's phone emulation with a pixel ratio of 3 and, where noted, the processor slowed 6 times. The first version was also tried on a real phone (Mali-G68 MC4, 360x717): sharp and readable, but 46 to 56 ms a frame with pauses of 167 to 189 ms. The version described here has not been on a real phone yet.

## First round

| Problem | Cause | Now |
|---|---|---|
| Empty band when the browser bars hide | The picture used the height with the bars shown | The picture has the full height, the text the smaller one |
| Blurry 3D | Quality fell to 0.7 pixels per page pixel | 2 pixels per page pixel at every level |
| Faint controls | Their opacity came from the exact scroll position | A yes or no from the scroll, and a fade of 0.24 s in CSS. Between two machines the ring rolls on to the nearer one |
| Message cut by a machine | It was part of the 3D picture | Page text in its own row |

## Second round: speed

| Problem | Cause | Now |
|---|---|---|
| Slower after the 30 a second mode began | A refresh less than 30 ms after the last picture was skipped. A picture that took 27 to 30 ms then waited for one more refresh | Only refreshes less than 20 ms after the last picture are skipped |
| Slow at the door and the machines | All six machines were always drawn, in 22 to 56 pieces each, and the picture went through several full-screen passes | Each machine is one piece (`weld.js`). Machines behind the visitor and faces nobody sees are not drawn. No full-screen passes. No picture behind the words |
| Pauses | Letters were prepared for the graphics card when they first fell; two RSA keys were made in the middle of scrolling; `#debug` asked the card for its name four times a second; text layers were made or painted again mid-scroll | All prepared while the page loads. Keys wait until the scrolling stops |
| Stutter while quality stepped down | Every visit began at the top level | The heaviest place is measured while loading, and the page starts at a level that fits |
| Empty floor under the machine | The machine was sized for the height with the browser bars shown | It grows when the bars hide, over 0.28 s, and the words move in step |

### Costs at 360x718, 3D 720x1436

Graphics time is from a desktop card, measured alone. It only compares old with new and says nothing about milliseconds on a phone. Old: the level the phone sat at, without its frame limit. New: level 2.

| Place | Draw calls | Triangles | Graphics time |
|---|---|---|---|
| Door, shut | 110 to 11 | 76k to 69k | 0.57 to 0.57 ms |
| Door, partly open (0.661) | 307 to 21 | 377k to 207k | 2.47 to 0.99 ms |
| Hashing | 245 to 12 | 313k to 140k | 2.89 to 1.36 ms |
| Encoder | 258 to 16 | 319k to 135k | 3.14 to 1.39 ms |
| AES Vault | 259 to 13 | 319k to 127k | 3.05 to 1.24 ms |
| Ciphers | 252 to 13 | 314k to 117k | 3.11 to 1.26 ms |
| Passwords | 229 to 12 | 298k to 123k | 3.00 to 1.38 ms |
| RSA Keys | 254 to 14 | 317k to 131k | 3.16 to 1.29 ms |

Script time for one picture at a machine: about 3 ms before, 0.5 ms now. Scrolling the whole page with the processor slowed 6 times: 11 pictures over 60 ms before, none now (longest 44 ms).

Given up on all phones: the glow around bright letters, the darkened corners and the contact shade. They needed the full-screen passes.

## What gives way on a slow phone, in order

| Level | |
|---|---|
| 4 | All effects |
| 3 | Shadows only at rest |
| 2 | No haze |
| 1 | Plain steel, without scratches and brushing |
| 0 | The same, at an even pace. Used when level 1 needs more than 34 ms |

Above 60 ms for 6 seconds at level 0: the still page, at the same machine. Pages less than 540 high always get the still page.

`home-next.html#debug` shows three lines in the top bar: level, 3D size and graphics chip; frame time, worst frame, script time (cpu), graphics time (gpu, `?` where the browser does not tell), draw calls, triangles and position; screen, bars and why the level last changed.

Frames: `frames/phone-*.jpg`. `phone-before-after.jpg` shows the Encoder before and after the second round.
