# Below the chamber: plan

**Idea.** The page began by locking the visitor's message. It ends by opening it. Between the two there
are only the things a visitor needs to go on: where to go, and what happens to their data.

## Sections

| # | Section | Tells the visitor | Why it is needed |
|---|---|---|---|
| 1 | Way out | Nothing new. The room ends in its own darkness and the page goes on from there | No gap, no colour step, no words sliding through the top bar |
| 2 | Six tools, and the ideas behind them | For each tool: what it does, and the question its Learn chapter answers | One list leads to both pages. It also serves everyone who skipped the chamber |
| 3 | What you type stays on your device | What stays, then each outside service: who, when, what they can see | The site says "private"; this is the proof, with the exceptions |
| 4 | Your message, open again | The visitor's own letters, each above the encrypted byte it came from | Finishes the story. Really encrypted and decrypted in the tab |
| 5 | Footer | What the site is for, and all its pages | |

## Left out

- **Feature cards, numbers, quotes, logos.** There is nothing true to put in them.
- **A second list of six for Learn.** It would repeat the first.
- **A section about technology.** Section 3 says the part that matters to a visitor.
- **A field at the end.** There are already six. The last message should be read, not edited.
- **A link to the source code.** No page links to it today. That is the owner's choice.
- **Pictures.** The chamber was the picture.

## What the pictures on the still page may show

Only machines and fixed labels such as SHA-256. No message, result, password or shift: those change with what
the visitor types, and a picture cannot. The text beside each picture shows the real result.

## The facts behind section 3

Checked in the code, and by recording every request each page makes.

| Claim | Evidence |
|---|---|
| This page stores nothing and contacts no other site | No storage call in its scripts; `default-src 'none'` and `connect-src 'none'`; no request to another host |
| Toolkit and Learn contact Google Fonts when they open | `fonts.googleapis.com`, `fonts.gstatic.com`. The first gets this site's address as referrer |
| They keep one thing in the browser | `cv-theme`, light or dark, written as soon as the page opens |
| Breach Check sends five characters of a hash | `api.pwnedpasswords.com/range/` plus five characters of the SHA-1, only when its button is pressed |
| The host sees ordinary visits | The site is on Vercel (README). Any host sees the IP address and the page asked for |

## One grid

Everything after the chamber stands on the chamber's own margins, so the top bar, the row of names and
all sections share the same left and right edge. Inside, three edges are used everywhere: column 1, 4 and 9.
On a phone there is one column with the chamber's margin.

## Movement

The movements are listed in `motion.md`. The still page shows every result at once, the hash already apart and
the message already open. Nothing below the chamber is drawn in 3D, and the 3D stops when it leaves the screen.

## Rounds

Filmed as a steady scroll from the last machine to the footer at 1440x900 and 360x717. Scored by the
maker, not by visitors, so read the scores as a way to find the weakest part.

| Area | First version | Round 1 | Round 2 | Round 3 |
|---|---|---|---|---|
| Way out of the chamber | 7 | 7 | 8.5 | 8.5 |
| Tools and chapters | 6.5 | 7 | 7 | 8 |
| Privacy | 7 | 7 | 8.5 | 8.5 |
| The opened message | 5.5 | 8.5 | 8.5 | 9 |
| Footer | 7 | 7.5 | 8 | 8 |
| Phone | 6.5 | 7.5 | 8 | 8 |

| Round | Two weakest areas | What changed |
|---|---|---|
| 1 | The message was thin and gappy; text blocks stuck together | Large even letters, each over its bytes; spacing repaired |
| 2 | The lamp light was cut off at the chamber's edge; privacy only claimed | The light fades out below the edge (step from 13 levels to 1); a real hash shows the five characters sent |
| 3 | The tools list was small and flat; "16 bytes seal it" said little | Tool names set large; plain words for what the 16 bytes do |

## The vault's material, carried down

After the vault the page was plain text on a flat ground. The order and the grid stayed; this was added:

- **Steel.** One small picture (12 KB) repeated, with thin cut seams between the sections and rows.
- **Live rows.** Each row shows what its tool makes of the visitor's own message. Only Passwords ignores it, and says so.
- **Privacy.** The five characters that are sent come loose from the hash as the page is scrolled.
- **Ending.** Steel bolts lift off the letters. When the last one is open, a light runs to "Open the toolkit".

Same films, same warning: these are the maker's own scores.

| Area | Before | Round 1 | Round 2 | Round 3 |
|---|---|---|---|---|
| Material | 4 | 6 | 8 | 8 |
| Tool rows | 5 | 7 | 7.5 | 8.5 |
| Privacy | 7 | 8.5 | 8.5 | 8.5 |
| Ending | 7.5 | 8.5 | 8.5 | 8.5 |
| Phone | 7 | 6.5 | 8 | 8 |
| Smoothness on a slow phone | 9 | 6 | 6.5 | 7.5 |

| Round | Two weakest areas | What changed |
|---|---|---|
| 1 | The steel looked like lines on a screen; the active row on a phone did not stand out | A softer steel; only the active row is bright |
| 2 | Rows started almost together and read as noise; each row start held a slow phone up for about 0.1 s | Rows start 0.4 s apart; letters change inside the same text nodes, so the page is not styled again |

Still weakest: smoothness. With the processor slowed 4 times, one frame in a hundred takes 17 ms or more, and the
longest took 0.12 s (0.04 s before this work). Slowed 6 times, the longest was 0.28 s, just after a new message
was typed. Not yet tried on a real phone.

## Accessibility review (WCAG 2.1 AA)

| Finding | Where | Result |
|---|---|---|
| "Only the marked part is sent" could not be understood without seeing the mark | Privacy | Fixed: the sentence says which part |
| With forced wide letter spacing at 320 px the page scrolls 70 px sideways (1.4.12) | Chamber, still version. There before this work | Fixed: buttons and hash groups go to a new line |

Passed below the chamber: lowest text contrast 8.4:1, targets at least 44 px high (the Breach Check link inside
a sentence is exempt), all 20 links in order by keyboard and never under the top bar, 200% and 400% zoom,
forced colours, headings and landmarks, and the message is read once as plain text, not letter by letter.
Checked with axe and scripts, not with a real screen reader.

## A fault the old tests found

When a phone is too slow, the page drops to its still form at the same place. The longer page broke that:
the place was measured after the page had shrunk. It is now measured before, and also kept below the chamber.

## Fewer words

Later the page was cut to under half its words, see `words.md`. What changed here: the tool rows lost their descriptions and captions,
the hash with its five loose characters now comes first under Privacy, what each service sees went behind "Details", and the 16 bytes
of the seal are no longer shown. They are still checked when the message is opened.
