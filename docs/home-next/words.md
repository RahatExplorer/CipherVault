# Fewer words

Visible words on `home-next.html`, counted by a script. Results made in the browser (hashes, ciphertext, the opened message) are
not counted. The sample message in the fields is counted: it stands there six times, 66 words, before and after.

| | Before | After |
|---|---|---|
| Desktop, moving | 723 | 316 |
| Desktop, still | 700 | 300 |
| Phone, moving | 678 | 302 |
| Phone, still | 667 | 293 |

The text behind "Details" (86 words) is not in the count, because it is closed until someone opens it.

## Every text

Number of words before and after. "Hidden" means removed from sight and kept for screen readers.

### Top bar and opening

| Text | Before | Mark | After | Now |
|---|---|---|---|---|
| CipherVault, Toolkit, Learn, Sound off | 5 | keep | 5 | |
| Open up cryptography and see how it works | 8 | shorten | 4 | See how cryptography works |
| Six working tools for hashing, encryption, keys and passwords. Start here: whatever you type is encrypted as you type it. | 20 | shorten | 7 | Six tools that run in your browser |
| Type a short message | 4 | keep | 4 | |
| Encrypted in this tab with AES-256-GCM. Nothing you type is stored or sent. | 13 | shorten | 8 | Encrypted in this tab. Never sent or stored. |
| Open the toolkit | 3 | keep | 3 | |
| Learn the concepts | 3 | remove | 0 | The top bar and the ending both link to Learn |
| Scroll to unlock the vault, or skip to the tools | 10 | shorten | 5 | Scroll to unlock, or skip |

### The six machines

| Text | Before | Mark | After | Now |
|---|---|---|---|---|
| Six names | 8 | keep | 8 | |
| Crushes any message into 64 characters that cannot be turned back | 11 | shorten | 7 | Change one letter, get a new fingerprint |
| Cuts the same bits into new groups and writes them as Base64 | 12 | shorten | 6 | The same bits, regrouped into Base64 |
| Locks the message so that only its key can open it | 11 | shorten | 6 | Only the right key opens it |
| Turns the dial to swap every letter for one further along the alphabet | 13 | shorten | 7 | Turn the dial to shift every letter |
| Ignores your message and spins up a random password | 9 | shorten | 7 | Twelve random characters, new with every pull |
| One key locks the message, and only its partner opens it | 11 | shorten | 7 | One key locks, only its partner opens |
| Your message, five times, once with "Change one letter" | 13 | remove | 0 | Hidden. The field shows the message |
| Its SHA-256 fingerprint | 3 | remove | 0 | Hidden |
| In Base64 | 2 | remove | 0 | Hidden |
| Locked with AES-256-GCM | 3 | remove | 0 | Hidden |
| Shifted by 3 | 3 | keep | 3 | The number changes with the dial |
| New password | 2 | remove | 0 | Hidden |
| Locked with the public key, shown in part | 8 | remove | 0 | Hidden |
| Change one letter and see what happens | 7 | remove | 0 | Said in the sentence |
| One letter changed: 127 of 256 bits are different | 9 | shorten | 5 | 127 of 256 bits changed |
| Point at a letter, or slide to one | 8 | remove | 0 | Hidden, as "Choose a letter" |
| The eight bits of the letter | result | remove | | Hidden. The machine shows them |
| M goes into T and W | 6 | keep | 6 | |
| Tamper with one byte | 4 | shorten | 3 | Change one byte |
| Undo the change | 3 | shorten | 1 | Undo |
| Open the lock | 3 | shorten | 2 | Open it |
| Lock it again, twice | 3 | shorten | 2 | Lock it |
| Locked. The key is random and never leaves this tab. | 10 | shorten | 1 | Locked |
| Byte 7 changed from ab to cd. Now try to open it. | 12 | shorten | 6 | Byte 7: ab is now cd |
| Byte 7 is back as it was. | 7 | shorten | 4 | Byte 7 is back |
| Refused. The bytes no longer match their seal, so AES-GCM gives back nothing. | 13 | shorten | 5 | Refused. A byte was changed |
| Opened. It says: (message), twice | 3 | shorten | 1 | Opened: (message) |
| Turn the dial | 3 | remove | 0 | Hidden. Said in the sentence |
| There are only 25 shifts, so anyone can try them all | 11 | remove | 0 | Belongs to Learn |
| Pull the lever | 3 | keep | 3 | |
| 12 random characters from a set of 64. That is 72 bits, and nobody else has seen them | 18 | remove | 0 | The first part is in the sentence |
| Try a wrong key | 4 | shorten | 2 | Wrong key |
| Use the private key | 4 | shorten | 2 | Right key |
| Locked. The public key can lock, but it cannot open. | 10 | shorten | 1 | Locked |
| Refused. This key belongs to another pair, so nothing comes back. | 11 | shorten | 4 | Refused. Not its partner |
| Open tool, six times | 12 | keep | 12 | |
| Row of names | 8 | keep | 8 | |
| Skip the chamber | 3 | shorten | 1 | Skip |

### The list of tools

| Text | Before | Mark | After | Now |
|---|---|---|---|---|
| Six tools, and the ideas behind them | 7 | shorten | 3 | All six tools |
| Open a tool, or read the chapter that explains it | 10 | remove | 0 | |
| Six names | 8 | keep | 8 | |
| Six descriptions, such as "Fingerprint any text" | 30 | remove | 0 | Hidden |
| Six captions, such as "SHA-256 of your message" | 31 | remove | 0 | Hidden |
| Why a hash cannot be run backwards | 7 | shorten | 5 | Why hashes only go one way |
| Why encoding is not encryption | 5 | shorten | 4 | Encoding is not encryption |
| What makes AES safe to use | 6 | shorten | 4 | What makes AES safe |
| How the old ciphers were broken | 6 | shorten | 5 | How old ciphers were broken |
| Why length beats odd symbols | 5 | shorten | 4 | Why length beats symbols |
| How strangers can share a secret | 6 | shorten | 5 | How strangers share a secret |

### Privacy

| Text | Before | Mark | After | Now |
|---|---|---|---|---|
| What you type stays on your device | 7 | keep | 7 | |
| Messages, passwords and keys are used in your browser and are not sent or stored. Breach Check is the one exception … | 29 | shorten | 11 | One exception: Breach Check sends five characters of a password’s hash |
| This page contacts no other site. The Toolkit and Learn pages keep one thing in your browser … | 23 | remove | 0 | In Details |
| Who else is involved | 4 | shorten | 2 | Outside services |
| Vercel hosts this site. It is asked for every page you open | 12 | shorten | 4 | Vercel. Hosts every page |
| Google Fonts supplies the lettering when you open the Toolkit or Learn page | 13 | shorten | 8 | Google Fonts. When you open Toolkit or Learn |
| Have I Been Pwned is asked only when you press the button in Breach Check | 15 | shorten | 13 | Have I Been Pwned. Only when you press the button in Breach Check |
| What each of the three sees | 38 | remove | 0 | In Details |
| For the password “password”, this is the whole hash. Only its first five characters are sent | 16 | remove | 0 | Hidden. The picture shows it |
| Sent | 1 | keep | 1 | |
| Stays on your device | 4 | shorten | 2 | Stays here |
| Details | 0 | new | 1 | Opens what each service sees and what is kept |

### Ending and footer

| Text | Before | Mark | After | Now |
|---|---|---|---|---|
| The message, open again | 4 | keep | 4 | |
| 16 more bytes reveal any change, and the 16 bytes | 6 | remove | 0 | |
| Every character stands above its own encrypted bytes … (four sentences) | 47 | shorten | 8 | Each letter stands above its own encrypted bytes |
| Open the toolkit | 3 | keep | 3 | |
| Or learn the concepts first | 5 | shorten | 3 | Or learn first |
| Made for learning. For secrets that matter, use software that has been independently audited. | 14 | shorten | 10 | Made for learning. For real secrets, use independently audited software. |
| CipherVault, Toolkit, Learn, Breach Check, Privacy | 6 | keep | 6 | |

## Space

No text was made smaller, and nothing was added to fill the room.

- Between two sections on a wide screen there are now 384 px, before 256. On phones 256, before 224.
- Each tool row has its result on one line and the link under it.
- Beside the machines the name, field, result and button stand 24 to 48 px apart on screens at least 800 px high.
- On phones the one sentence now also fits on short screens, from which it had been taken away.

Pictures, before and after side by side: `frames/words-desktop-moving.jpg`, `words-desktop-still.jpg`, `words-phone-moving.jpg`, `words-phone-still.jpg`.
