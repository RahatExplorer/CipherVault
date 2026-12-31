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
Other tools:   [ Encrypt ]                              '----------------'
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
same as in the old toolkit. Back and Forward work, and Tab and Enter are all the keyboard needs. While only AES Vault is built, the other
names are plain text, and one line leads to the old toolkit. An address such as `#hashing` makes that line lead to that tool.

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
