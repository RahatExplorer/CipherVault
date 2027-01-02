# 🔐 CipherVault

**An interactive cryptography toolkit for learning.**
Hash, encrypt, encode, sign, and explore classic ciphers in your browser, with its built-in **Web Crypto API**. What you type is not sent or stored. One tool, Breach Check, contacts a service: it sends the first five characters of a password's hash.

### 🌐 [**Live demo → cipher-vault-vert.vercel.app**](https://cipher-vault-vert.vercel.app/)

![CipherVault social preview](og-image.png)

---

## ✨ Features

| Tool | What it does | Under the hood |
|------|--------------|----------------|
| **Hashing** | Live MD5 / SHA-1 / SHA-256 / SHA-384 / SHA-512 as you type | `crypto.subtle.digest` (+ tiny JS MD5 for the legacy demo) |
| **Encoder** | Base64 / Hex / URL / Binary, both directions | UTF-8 text |
| **AES Vault** | Real authenticated encryption with a passphrase | **AES-256-GCM** + **PBKDF2** (250k SHA-256 rounds, random salt & IV) |
| **Ciphers** | Caesar, ROT13, Atbash, Vigenère, XOR | Classic substitution — great for teaching, unsafe for real use |
| **Passwords** | Strength estimate + random generator | A small built-in check for common words, keyboard runs, repeats and years; `crypto.getRandomValues()` for the generator |
| **RSA Keys** | 2048-bit key pair generation, encrypt/decrypt, sign/verify | **RSA-OAEP** (encryption) + **RSA-PSS** (signatures), PEM keys: copy the ones made here, or paste your own |
| **Breach Check** | Looks a password up in Have I Been Pwned | Sends the first 5 characters of its SHA-1 hash, compares the rest in the browser. Says the check failed unless a valid reply came back |

Each tool links to its chapter in Learn, and has its own link: `toolkit.html#hashing`, `#encoder`, `#aes`, `#ciphers`, `#passwords`, `#rsa`, and `breach.html`.

The strength estimate knows a short list of words and nothing about you. Treat it as a hint, not a promise.

---

## 🎯 Design

- **Home page** — a vault in 3D. Six machines work on the message you type. Devices that ask for less motion, small windows and browsers without 3D get still pictures of it.
- **Toolkit and Breach Check** — plain pages in the same steel, without 3D. Dark only.
- **Learn** — still in the first design, with a dark and a light theme. The choice is kept in `localStorage`; nothing else is.
- **No packages or build step**, no framework, no analytics. Three.js 0.188.0 and the fonts are stored in this repository. Only Learn loads its fonts from Google.

---

## 📁 Structure

CipherVault is a **multi-page static site** — no build step, no framework.

```
index.html          # Home page: the vault, its six machines, privacy
toolkit.html        # Six tools. Cannot use the network
breach.html         # Breach Check. Can ask Have I Been Pwned, and nobody else
learn.html          # Cryptography 101 guide
chamber-still.html  # The six machines as stills, for checks. Not linked
assets/
  home-next/        # Scripts, styles, fonts and stills of the home page
  toolkit-next/     # Scripts and styles of the toolkit and Breach Check
  styles.css        # Learn: styles
  site.js           # Learn: menu, theme, scroll reveal, search, particles
  tilt-cards.js     # Learn: cards
  vendor/           # Three.js 0.188.0
vercel.json         # Redirects
.vercelignore       # Keeps what visitors do not need off the site
old/                # The first home page and toolkit, for the tests
docs/               # Plans, measurements, and the switch to the new pages
tests/              # Browser checks
og-image.png        # 1200×630 social share card
og-image.svg        # Editable source for the card
```

## 🚀 Usage

There is no build step. Because the pages load `assets/` via relative paths, serve the folder over HTTP (recommended) rather than `file://`:

```bash
npx serve .          # then open http://localhost:3000
```

## ✅ Tests

The checks use your installed Google Chrome. The main flows also run in Firefox and in WebKit, the engine of Safari. Install the two test packages once, then run everything with one command:

```bash
npm install --prefix tests
npm run browsers --prefix tests   # Firefox and WebKit, for the checks of other browsers
node tests/run.js             # all of them
node tests/run.js aes         # only those with "aes" in the name
```

Any static host works. Once the toolkit page is open its tools keep working without a connection. Breach Check needs one. Opening another page needs the connection; there is no offline copy.

The Web Crypto API needs `https://` or `localhost`.

---

## 🌐 Deploying

This project is live on **Vercel** at **[cipher-vault-vert.vercel.app](https://cipher-vault-vert.vercel.app/)**.

The SEO + social-share metadata (canonical links, Open Graph `og:url`/`og:image`, Twitter/JSON-LD tags) already points at the live domain. If you fork this and deploy to a **different** URL, find & replace `https://cipher-vault-vert.vercel.app/` with your own domain across the HTML pages.

Files to upload:

```
index.html  toolkit.html  breach.html  learn.html
vercel.json
assets/
og-image.png
```

### Regenerating the social card

`og-image.png` is generated from `og-image.svg`:

```bash
npx -y sharp-cli -i og-image.svg -o . -f png resize 1200 630
```

---

## 🔒 Security notes

- All cryptographic operations run **in your browser**. The site's code sends no message, password or key. You can check this in the network inspector.
- **Requests to others:** the fonts of Learn come from Google Fonts, and Breach Check asks `api.pwnedpasswords.com` when you press its button. Both can see your IP address. Each page has a Content Security Policy: only Breach Check can send a request from a script, and only to that address.
- RSA key pairs are made in the browser and are gone when the page is closed, unless you copy them. Keys you paste are not kept either.
- AES keys come from your passphrase with 250,000 rounds of PBKDF2, so a passphrase that is easy to guess gives weak protection.
- Legacy algorithms (MD5, SHA-1) and classic ciphers are included **for education and comparison only** — never use them for real security.
- This is an educational toolkit and **not a substitute for audited, production key management.**

---

## 🛠 Tech

Vanilla HTML / CSS / JavaScript · Web Crypto API · Three.js · Archivo + Martian Mono, in the repository · Inter + JetBrains Mono on Learn (Google Fonts)

© 2026 CipherVault · Educational cryptography toolkit.
