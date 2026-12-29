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

One move, led by the scroll: the letters appear from left to right above their bytes. Scroll back and they
close again. The byte being opened is the only light. The still page shows the open message at once.
Nothing below the chamber is drawn in 3D, and the 3D stops when it leaves the screen.
