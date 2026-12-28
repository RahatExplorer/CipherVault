# The chamber: stills, plan and numbers

The approved stills. All six machines now move in `home-next.html`, see `journey.md` for current scores and speed. RSA Keys has since changed: two keys sit on a turret. The buttons in the stills do not work.
Every result shown is really computed in the browser (`assets/home-next/work.js`). Nothing is sent or stored.

Open `chamber-still.html` and add `#hashing`, `#encoder`, `#aes`, `#ciphers`, `#passwords` or `#rsa`.
Pictures: `frames/chamber-six.jpg` (contact sheet), `frames/chamber-1-hashing.jpg` to `chamber-6-rsa.jpg` (2540x1300), `frames/chamber-phone.jpg`.

## Scores

My own judgement, after looking at each machine up close.

| Machine | Score | What it shows without its label | Weakest point |
|---|---|---|---|
| Hashing | 9 | A press crushes the letters; the fingerprint comes out on the ring | The crushed letters are too small to read |
| Encoder | 9 | Three letters, 24 bits, regrouped, four letters | The bits are small on a phone |
| AES Vault | 8 | A padlock swallows the message; scrambled text sits behind bars | The body is plain from the side |
| Ciphers | 8 | Two letter rings; M sits over P in the window | Falling letters bunch up at the top |
| Passwords | 8 | Twelve letter wheels and a lever | The base plate below the wheels is plain |
| RSA Keys | 8 | A lock cut open, one key in each side | The busiest machine; the pins need a second look |

RSA Keys was redesigned in this round. Its keys were seen edge-on and could not be recognised.

## Camera and light

One strong key light falls on the front machine, a thin rim light separates it from the room, and a faint cone of haze gives depth.
The other machines get less light, but nothing behind the text is darkened on desktop.

| Machine | Camera |
|---|---|
| Hashing | High, looking down into the press |
| Encoder | Low and straight, so the four rows read from top to bottom |
| AES Vault | Lowest, with a wide lens: the padlock towers |
| Ciphers | Eye level, long lens, from the side, so the dial has thickness |
| Passwords | Highest, looking down on the wheels |
| RSA Keys | Eye level, turned, so both keys and the open lock show |

## Speed

Radeon RX 9060 XT, Chrome, time for one complete frame including shadows. A 60 fps frame has 16.7 ms.

| Size | Reflection off | First version | Cheaper version, now used |
|---|---|---|---|
| 2540x1300 | 3.3 to 3.5 ms | 4.7 ms | 4.4 ms |
| 1440x900, sharp screen (1.5x) | 2.4 ms | 3.9 to 4.2 ms | 3.0 to 3.2 ms |
| 1440x900 | 1.5 to 1.6 ms | 3.6 ms | 2.1 ms |
| Phone size, on the same computer | 1.7 ms | not measured | 2.2 ms |

The first version made the processor work about three times as long per frame (3.7 ms against 1.3 ms). The cheaper one leaves out screws and glowing text, and needs 1.8 ms. It looks the same, apart from the text no longer reflecting under the tool names.
In the motion step the reflection is the first thing the automatic quality drop switches off.

Not tested: laptop graphics, a real phone, Safari, Firefox. This is a fast card, so these numbers do not prove 60 fps on a normal laptop.

## Interactions, to build in the motion step

Rules for all: the message field is a normal text field, and typing changes the front machine at once. Each action has a real button or slider, so mouse, touch and keyboard share one path. Results are announced to screen readers after typing stops. With reduced motion the result simply changes.

| Machine | Action | What happens | Keyboard |
|---|---|---|---|
| Hashing | Change a letter | The press strikes once. Characters that differ from the previous fingerprint light up, with the real count of changed bits | Type in the field |
| Encoder | Point at or tap a letter | Its 8 bits light up, then the output characters that hold them. The group of three follows the letter | Left and right arrows |
| AES Vault | Tamper with one byte | One byte changes in the window. "Open the lock" then runs the real decryption, which fails: the shackle jolts and stays shut. "Undo" restores the byte | Buttons |
| Ciphers | Drag the dial | It clicks from letter to letter and the text shifts live. On a phone, sideways drags turn the dial and vertical ones scroll the page | Slider with arrow keys |
| Passwords | Pull the lever | The wheels spin and stop one by one on a new password | Button |
| RSA Keys | Try a wrong key | A second, real private key is tried and decryption fails: the pins jam. The right key lifts them all and the message appears | Buttons |

Limits to handle:
- RSA can lock only a short message (190 bytes with a 2048-bit key). A longer one gets a clear explanation, not a silent cut.
- An empty field uses the sample message.
- A fast typist must never see an old result arrive late, so only the newest calculation is shown.

## Sound

Off by default. The switch is in the top bar, in every still. Nothing loads and no sound starts until the visitor turns it on. It goes silent when the tab is hidden, and no information depends on it.
The choice is not remembered, because the site stores nothing.

| Sound | When |
|---|---|
| Low hum, very quiet | While the chamber is on screen |
| Heavy steel, slow | The chamber turns |
| Bolt | A machine locks into place; the padlock closes |
| Dull stop | A lock refuses to open |
| Small click | Each dial step; each wheel stopping |
| Press | One strike per fingerprint |

The sounds are made in the browser with Web Audio, so there are no files to download.

## Checked

- All six machines are inside the picture at 2540x1300 in every still. At 1440x900 I viewed all six, then corrected the right-hand machine and viewed three again.
- Lowest text contrast: 4.5 on desktop (one menu link in the Passwords still), 4.7 on phone. The required minimum is 4.5.
- Flat white covers under 0.05% of the desktop pictures and 0.07% of the phone picture. The hot corner on the press is gone.
- Phone: every link and button is at least 44px high, and nothing is wider than the screen.
