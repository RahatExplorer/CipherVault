# Phones

Tested in Chrome's phone emulation with a pixel ratio of 3 and, where noted, the processor slowed 6 times. Not yet tested on a real phone.

| Problem | Cause | Now |
|---|---|---|
| Empty band when the browser bars hide | The picture used the height with the bars shown | The picture has the full height, the text the smaller one. Neither changes while the bars move |
| Blurry 3D | Quality fell to level 0: 0.7 pixels per page pixel. Slow frames while loading and a slow processor both lowered it, although fewer pixels do not help a processor | 2 pixels per page pixel at every level |
| Faint controls | Their opacity came from the exact scroll position. 12 of 20 stops left them faint or missing | A yes or no from the scroll, and a fade of 0.24 s in CSS. Between two machines the ring rolls on to the nearer one |
| Message cut by a machine | It was part of the 3D picture | Page text in its own row. Each machine is sized to the room between the message and its title |

## What gives way on a slow phone, in order

1. Contact shade
2. Moving shadows (they return when the ring stands still)
3. Haze and glow
4. Frame rate: 30 a second
5. Below about 16 frames a second for 6 seconds: the still page, at the same machine

The floor's mirror image was never drawn on phones.

`home-next.html#debug` shows level, 3D resolution, frame time, position, graphics chip, screen height and why quality last changed.

Frames: `frames/phone-*.jpg`.
