# New toolkit: plan

`toolkit-next.html` is a workbench beside the vault: the same steel, seams and light as the home page, no 3D. Speed and clarity
come first. `toolkit.html` stays as it is until this page is approved.

## The one idea

**The result plate is the lock.** The encrypted text sits in the window of a steel plate, and the plate has a shackle. It is
closed when the text in it is locked, and raised when it is open. So the state needs no words, and there is one main thing to look at.

## Layout

The home page's grid with its three edges: columns 1, 4 and 9.

```
CipherVault                                              Toolkit  Learn

Hashing        AES Vault                                   .-----.
Encoder        ( Encrypt | Decrypt )                       |     |
AES Vault <-                                            .--+-----+-------.
Ciphers        Message                        Clear     | Encrypted Copy |
Passwords      [                            ]           | [            ] |
RSA Keys       [                            ]           | [   result   ] |
               Passphrase                               | [  or error  ] |
Breach Check   [                        Show]           | [            ] |
               A lost passphrase cannot be recovered    | [            ] |
               [ Encrypt ]                              '----------------'
```

Below 1024 px there is one column in the same order: names, tool, options, input, action, result.

## The same places in every tool

| Place | Holds | Rule |
|---|---|---|
| Names | Six tools, then Breach Check a step apart, because it is the one that asks an outside service | Column 1. On phones one row that scrolls sideways, as on the home page |
| Name | The page heading | Column 4, first line |
| Options | What the tool can do, at most one row | Under the name |
| Input | Text, then key or passphrase | Column 4. The label above, one help line below |
| Input errors | Next to the field they are about | Take the place of the help line, so nothing moves |
| Action | One main button | Last thing in the column |
| Result | The plate, with Copy | Column 9. Always there, also when empty |
| Result errors | In the window, where the result would have been | Never a message that disappears by itself |

## Switching

Each name is a normal link with its own address: `#hashing`, `#encoder`, `#aes`, `#ciphers`, `#passwords`, `#rsa`, `#breach`, the
same as in the old toolkit. Back and Forward work, and Tab and Enter are all the keyboard needs. After a change the focus is on the
tool, so its name is read out and Tab goes to its first control. Each tool keeps its own text while the page is open; no text goes from
one to another, into the address or into storage. Without an address Hashing opens, as before. Breach Check has
its own page, and `#breach` leads there.

## AES Vault

| State | Input side | Plate |
|---|---|---|
| Empty | Empty fields, no example text | Encrypt: shackle raised. Decrypt: shackle closed. Window empty |
| Working | Button says "Encrypting" or "Decrypting", a second press does nothing | The seam above the window is lit |
| Locked | Unchanged | Shackle drops, encrypted text in the window, Copy |
| Opened | Unchanged | Shackle springs up, message in the window, Copy |
| Refused | Unchanged | Shackle jolts and stays shut. "Wrong passphrase, or the text was changed." |
| Field missing or not usable | Message under that field, focus goes there | Nothing moves |
| Copied | | Copy says "Copied" for two seconds |
| Very long | The field scrolls inside | The window scrolls inside, the page keeps its height |

Decisions:

- **Wrong passphrase or changed text.** AES-GCM gives the same answer to both, so there is one message for both. Text that is
  cut short or has impossible characters is found before AES is asked, so that has its own message.
- **Editing clears the result.** Otherwise one could change the passphrase and copy text that was locked with the old one.
- **Each mode keeps its own text** while the page is open. The passphrase is shared. Clear empties the text and the result, as before.
- **Show** is new. A typing mistake in a hidden passphrase would lock the text for good.
- **Same format as before:** Base64 of 16 bytes salt, 12 bytes IV, ciphertext with its 16-byte seal; PBKDF2 with 250,000 rounds of SHA-256. The functions are copied unchanged.
- **Nothing is carried in.** The page reads no storage and no address except the tool's name. Its own policy blocks every connection.
- **The explanation** that stood under the old tool is the chapter in Learn; one link leads there.

## Motion

| Move | Answers | Time |
|---|---|---|
| Shackle drops, rebounds once | Encryption succeeded | 0.40 s |
| Shackle springs up | Decryption succeeded | 0.45 s |
| Shackle jolts twice against the plate | Decryption was refused | 0.45 s |

The result is on the page before the movement starts. Changing the mode or the text moves nothing: the shackle is simply where it belongs.
With reduced motion it always is. No light except on the seam while the browser is working.

## The four tools without a lock: what the old toolkit has

Everything here is kept. "Now" says where it is, or what is different.

| Hashing | Now |
|---|---|
| MD5, SHA-1, SHA-256, SHA-384, SHA-512 of the text, all at once, while typing | The same five. SHA-1 and MD5 stand last, under "Not safe for security" |
| Copy for each hash | Copy in each row |
| Size in bytes | On the plate |
| Hash of an empty text | Shown from the start |
| Line: SHA from Web Crypto, MD5 from a small script | Removed, as agreed |

| Encoder | Now |
|---|---|
| Base64, Hex, URL, Binary | Format, one row |
| Encode while typing; Decode by button | Encode or Decode is chosen first, both follow the typing. The text stays when the choice changes |
| Swap: result and text change places | Swap also turns the direction round, so pressing it twice gives the start back |
| Copy | On the plate |

| Ciphers | Now |
|---|---|
| Caesar, ROT13, Atbash, Vigenère, XOR with hex | The same list |
| Encode and Decode | The same |
| Shift (any whole number), keyword, key; hidden where none is needed; start values 3, LEMON, secret | The same. Each cipher keeps its own key |
| Follows the typing; "Transform" button | Follows the typing, no button |
| Copy | On the plate |

| Passwords | Now |
|---|---|
| Strength while typing: verdict, bar, bits, time to guess, five checks | "Test". The password is hidden until Show |
| Generator: length 8 to 64, four character sets, one made at the start | "Generate". One is made when it is opened |
| Generating leaves the tested password alone | The same |
| Copy | On the plate |

In all four: the example text in the fields is gone, as in AES Vault, and the explanation is the chapter in Learn.

## Their states

| State | What is seen |
|---|---|
| Empty | An empty window. Hashing shows the hashes of an empty text |
| Result | At once, with every letter typed |
| Long text (over 20,000 characters) | The old result goes away at once, the seam is lit, the result comes when the typing pauses |
| Input or key that cannot be used | No result. After 0.4 s without typing, a message in the place of the help line |
| Copied | As in AES Vault |
| Generated password, then another setting | The password is cleared: it was made with the old setting |

**An old result never looks current, in any tool.** It is replaced in the same moment, or it is hidden and cannot be copied.

## Plate without a shackle

Only AES Vault and RSA Keys lock something, and RSA Keys only in Encrypt and Decrypt. The plate of the others is the same, its top edge at the same height. Two things move: the bar of
the strength glides for 0.2 s, and the seam is lit for 0.3 s when a password was made. Neither with reduced motion.

## Where the results differ from the old toolkit

Compared by `tests/toolkit-next/tools.js` with both pages open: English, accents, Bangla, emoji, line breaks, empty and very long text.
Everything that the old toolkit does right is the same. It gives wrong or misleading answers in these cases:

| Case | Old | New |
|---|---|---|
| Hex with a missing or wrong character | Wrong text, no word about it | "Not valid hex" |
| Hex written 0x48 0x65 | Wrong text | Read correctly |
| Binary without spaces | Wrong text | Read correctly |
| Binary with other digits | Wrong text | "Not valid Binary" |
| Decoding empty Binary | An invisible character | Nothing |
| Hex or Binary whose bytes are not text | Replacement signs | "These bytes are not text" |
| Caesar with a shift that is no number | The text unchanged, as if encoded | "Use a whole number" |
| Caesar with 3.7 | Shifts by 3 | "Use a whole number" |
| Vigenère with a key without A to Z | The text unchanged, as if encoded | "Use letters A to Z" |
| XOR with an empty key | The text unchanged, as if encoded | "Enter a key" |
| XOR with a key outside Latin letters, such as Bangla | Output that can never be decoded | "Use letters A to Z" |
| XOR decode, and the bytes are not text, or the hex is not valid | Replacement signs or wrong text | A message |

A wrong XOR key can also give readable text. It is shown like any other result, and nothing on the page says that a key was right.

Caesar, ROT13, Atbash and Vigenère change only A to Z, in both. When the text has other letters, the page says so.

## RSA Keys

What the old toolkit has. Everything is kept.

| Old | Now |
|---|---|
| Purpose: Encrypt / Decrypt or Sign / Verify, then a button for each | Encrypt, Decrypt, Sign, Verify in one row. Each shows only the fields it needs |
| One key pair for each purpose | The same. Encrypt and Decrypt share one, Sign and Verify the other |
| 2048-bit pair, made when the tool is opened; "Generate key pair" makes another | The same. "Make new keys". It asks first when keys would be lost that were put in, copied or used |
| Public key, "share freely", Copy | "Share it. It encrypts" (or verifies), Copy |
| Private key, "keep secret", Copy | "Keep secret. It decrypts" (or signs), Copy. Dots until Show |
| Encrypt, Decrypt, Copy | The same |
| Swap: result and text change places | "Decrypt this" and "Encrypt this": the result goes into the field of the other mode |
| Sign, then change the message, then Verify | "Verify this" takes the message and the signature along; then change the message |
| Status line: ready, done, refused | In the window, at the field it is about, and read out |
| Keys last as long as the page | The same, and the page says so |
| Explanation | The chapter in Learn |

**New:** both keys can be replaced by pasting another one. Without that, nobody could use a key from somebody else, or one made in the old toolkit.

| State | Input side | Plate |
|---|---|---|
| Making keys | The old keys go at once, the two fields are lit, the button says "Making keys". Encrypt, Decrypt, Sign and Verify are disabled, and keep the focus | The old result is gone |
| Before keys are lost | "Replace these keys for good?", Replace or Keep, on the line of "Make new keys". The focus is on Keep | Nothing changes yet |
| Encrypted, opened | | As in AES Vault: the shackle drops or springs up |
| Signed | | No shackle: a signature hides nothing. The plate stays where it is, on phones it moves up |
| Valid | | "Valid", as large as in Breach Check, and what it means |
| Message too long | "Too long: 240 of 190 bytes", at the message | Nothing moves |
| Wrong key, or changed text | | One message: "The key does not fit, or the text was changed." The shackle jolts and stays shut |
| Damaged key | "Not a working private key", at the key. Also for another kind of key | Nothing moves |
| The other key of the pair | "This is a private key", so that nobody shares it by mistake | Nothing moves |
| Damaged text | "Not complete encrypted text. Paste all of it.", at the text | Nothing moves |
| Not valid | | "Not valid", in red. One message: the message, the signature or the key does not fit |

Decisions:

- **What cannot be told apart.** RSA-OAEP gives the same answer to another key and to changed text. A public key with one changed character
  can still be a working key, only nobody has its other half. The browser cannot see that, so the page cannot say it.
- **A new key clears the result,** like a new message or another mode.
- **Hidden means hidden:** before Show the key is in a password field, so screen readers read no key out either.
- **Same settings as before:** RSA-OAEP and RSA-PSS with SHA-256, salt of 32 bytes, keys as PEM. Keys under 2048 bits are refused.
- **The old toolkit cannot take in a key.** Text encrypted here opens there only when it was encrypted with a public key made there.

## Breach Check

On its own page, `breach-next.html`. `toolkit-next.html` keeps `connect-src 'none'`. This page allows one address, `https://api.pwnedpasswords.com/range/`.

What the old toolkit has. Everything is kept but the example.

| Old | Now |
|---|---|
| Password, in plain sight, with the example "password123" | Empty, and dots until Show |
| Check, and Enter in the field | The same |
| SHA-1 here, its first five characters sent, the rest compared here | The same code |
| No cookie, no page address, no other address after a redirect, nothing kept by the browser | The same |
| An answer counts only when it has 100 lines or more and every line has the right form | The same code |
| Gives up after 12 seconds | The same |
| Found, with the number; not found; could not check | The same three, in new words |
| A change of the password ends the check and clears the result | The same |
| Explanation: what is sent, and that the service sees the internet address | One line beside the button, and the link "What Have I Been Pwned sees" |

| State | What is shown |
|---|---|
| Empty | |
| Nothing filled in | "Enter a password", at the field. Nobody is asked |
| Checking | The button says "Checking", the seam is lit: now five characters are on their way |
| Found | "Found", in red, how often, "Do not use it anywhere", and a link to Passwords |
| Not found | "Not found. It is not in this list. That does not make it safe or strong." |
| Could not check | "Could not check", as large as the other two, in the colour of the text. Under it: "This says nothing about the password. Check your connection and try again." |

- No shackle: nothing is locked. Nothing moves. Only the seam is lit.
- Offline, a refused question, a sign-in page, a cut answer and too long a wait are one state. The page cannot always tell them apart, and the advice is the same.
- A late answer is ignored in two ways: the question is stopped, and an answer to an older question is thrown away.
- Leaving the page empties the field.
