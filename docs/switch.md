# The switch: the new pages take over

Done on 2 January 2027, on the branch `finish-and-polish`. Not pushed. The tag `before-switch` is the commit before it.

## To undo it

```
git revert --no-edit before-switch..HEAD
```

This undoes the switch and everything after it, newest first. Tried in a temporary worktree: every file was again the same as at
`before-switch`. It works in Bash and PowerShell. The switch is one commit, but later fixes changed some of the same lines, so reverting
only that one stops with conflicts. To check the switch: `node tests/run.js "switch "`

## What was there before

Checked on the live site on 2 January 2027. It has no `vercel.json`, no sitemap, no `robots.txt`, no own 404 page, no service worker and
no cache rules. A missing page gets Vercel's own 404. Short addresses such as `/toolkit` do **not** work there, only `/toolkit.html`.
There is no Privacy page: privacy is a part of the home page, `#privacy`. The `-next` pages are only on this branch, not on the live site.

## Where each address leads

| Today | After the switch | How |
|---|---|---|
| `/`, `/index.html` | New home page | It takes the file name |
| `/index.html#features` | `#privacy` on the home page. It was linked as "Privacy model" | `main.js` |
| `/index.html#explore`, `#orbital` | `#tools` on the home page, the list of the six tools | `main.js` |
| `/index.html#how` | `learn.html#symmetric`, which explains the same three steps of AES | `main.js` |
| `/toolkit.html` | New toolkit, Hashing open, as before | It takes the file name |
| `/toolkit.html#hashing` `#encoder` `#aes` `#ciphers` `#passwords` `#rsa` | The same tool | Same names |
| `/toolkit.html#breach` | `/breach.html` | `page.js`. Back skips it |
| `/toolkit.html#` with anything else | Hashing, as before | |
| `/learn.html` and `#hashing` `#encoding` `#symmetric` `#publickey` `#ciphers` `#passwords` `#golden` | The same. Learn has no new version | Nothing moves |
| `/home-next`, `/home-next.html` | `/` | `vercel.json`. The browser keeps the `#` |
| `/toolkit-next`, `/toolkit-next.html` | `/toolkit.html` | `vercel.json` |
| `/breach-next`, `/breach-next.html` | `/breach.html` | `vercel.json` |
| `/chamber-still.html` | Not published. A page for checks, never on the live site | `.vercelignore` |
| `/og-image.png` | The same | Nothing moves |
| `/og-image.svg` | Gone from the site. It is the drawing the picture is made from, and nothing uses it | `.vercelignore` |

The redirects are temporary ones (307). Browsers remember permanent ones, also after the switch was undone.

## Who links to them

| Place | Links today | To do |
|---|---|---|
| New home page: bar, machines, list, privacy, end, footer | `index.html`, `toolkit.html` with every tool, `toolkit.html#breach`, `learn.html` with six chapters | Breach Check straight to `breach.html` |
| New toolkit: bar, names, footer | `toolkit-next.html`, `breach-next.html`, `home-next.html#privacy`, `learn.html` | To the normal names |
| Breach Check: bar, names, result, footer | The same | To the normal names |
| `page.js` | `breach-next.html` | `breach.html` |
| Learn: bar, chapters, end, footer, and the phone menu in `site.js` | `index.html`, `toolkit.html` with every tool, `index.html#features` twice | Footer: `breach.html`, `index.html#privacy`. "Web Crypto API" goes, as the new home page has no such part |
| Canonical and share tags, data for search engines | On the old home page, the old toolkit and Learn. The new pages have none, and tell search engines to stay away | The new pages get them, with the normal addresses. Breach Check gets its own |
| README | Names, structure, deploying | To be written anew |
| Tests | All of `tests/` | To the normal names. The old toolkit is opened in `old/` |

## Old pages

`index.html`, `toolkit.html`, `hero.js`, `orbital.js` and `tools.js` go to `old/`, which `.vercelignore` keeps off the site. The tests go on
comparing the two toolkits. `styles.css`, `site.js` and `tilt-cards.js` stay where they are, because Learn uses them too.

## What is published

Four pages, `assets/`, `og-image.png` and `vercel.json`: 72 files and two settings files the host does not show. `.vercelignore` keeps the rest off:
`docs/`, `tests/`, `old/`, `prototypes/`, `.claude/`, notes, the page for checks and `og-image.svg`.
`node tests/switch.js files list` shows the list, and fails when a page uses a file that stays off, or when anything else gets in.

## Network

| Page | Today | After |
|---|---|---|
| Home | Old: no rule. New: `connect-src 'none'` | `connect-src 'none'` |
| Toolkit | Old: no rule. New: `connect-src 'none'` | `connect-src 'none'` |
| Breach Check | Part of the old toolkit, no rule | Only `https://api.pwnedpasswords.com/range/` |
| Learn | No rule | `connect-src 'none'` is added. Its fonts still come from Google |

The host sends no security headers of its own except HTTPS only (`Strict-Transport-Security`), and that stays.

## Privacy text

Two sentences of the home page would become untrue, because the new toolkit uses no Google Fonts and stores nothing:
"Google Fonts: When you open Toolkit or Learn" and "The Toolkit and Learn pages keep one thing in your browser". Both will name only Learn.

## Old features

| Old | New |
|---|---|
| Home: six facts ("Runs in your browser", ...) | `#privacy`, and the sentence under the field |
| Home: explorer of the tools | The chamber with six working machines, and the list |
| Home: three steps of AES | Learn, chapter 3 |
| Toolkit: everything in the seven tools | Listed in `docs/toolkit-next/plan.md`, approved |
| Toolkit: an explanation beside each tool | A link to its chapter in Learn |
| Home and Toolkit: light theme | No new place. Agreed: dark only. Learn keeps its button |
| Home: slider for the colour of the lightning | No new place. Agreed: it goes |
