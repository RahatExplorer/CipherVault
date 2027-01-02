# AES Vault: design and accessibility review

Reviewed on the finished page in every state, at 1440, 1100, 768, 360 and 320 px. Pictures: `frames/all-desktop.jpg` and `frames/all-phone.jpg`.

## Design

| Found | Weight | Done |
|---|---|---|
| Copy was a small underlined word, though it is the next thing people want | Middle | It is a button now, and the only one on the plate |
| The names of the tools that are not built looked like links | Middle | Quieter than the text, no underline, no hover |
| The raised shackle lost its top edge | Middle | It has room above it |
| The button moved by 2 px between Encrypt and Decrypt | Small | Everything stays in place in every state |
| On phones the lock stood far below the button | Small | Closer, so that both belong together |
| After a run on a low window the result could be out of sight | Middle | The page brings it into view at every size |

Left as it is: the plate is empty at first. An example text there would be the only text on the page that is not real.

## Accessibility (WCAG 2.1 AA)

| Found | Criterion | Done |
|---|---|---|
| Two lines stood outside every landmark | 1.3.1 | The workbench is the main area |
| Learn, "How AES works" and "old toolkit" were smaller than 44 px to hit | 2.5.5 | At least 44 by 44 |
| "Encrypting" was seen but not said | 4.1.3 | Announced |
| The refusal in the window did not belong to the result field | 3.3.1 | Connected, and announced |

Measured on the picture: no text in any state is under 4.5 to 1; the faintest, the names that are not built, has 5.0. axe finds nothing in five states at two sizes.
The whole job works with the keyboard. Nothing is cut at 400% zoom or with wide text spacing. With reduced motion nothing moves.

Not done: a real screen reader, a real phone, Safari and Firefox.

# Hashing, Encoder, Ciphers and Passwords

Reviewed in every state. Pictures: `frames/hashing-desktop.jpg`, `frames/hashing-phone.jpg`, and the same for `encoder`, `ciphers` and `passwords`.

## Design

| Found | Weight | Done |
|---|---|---|
| Atbash and ROT13 still showed the key of the cipher before | High | The key is gone where none is needed |
| Every name in the list had the mark of the open tool | High | Only the open one |
| Cipher and Shift stood at different heights | Middle | On one line |
| The plates ended at different heights | Small | All are at least as high as the one of AES Vault |
| "Not complete Hex" was wrong for a text like zz | Small | "Not valid Hex" |
| Text such as Bangla comes out of Caesar unchanged, which could look like a fault | Middle | "Changes only A to Z", only when it matters |

## Accessibility (WCAG 2.1 AA)

| Found | Criterion | Done |
|---|---|---|
| On phones Tab reached a result that was half outside the screen | 2.4.7 | The whole window comes into view |
| On phones a name in the row of tools could have the focus while half of it was cut off | 2.4.7 | It moves to the middle |
| Five buttons were all called Copy | 2.4.6 | "Copy SHA-256" and so on for screen readers |
| Errors appeared while a word was still being typed | 3.3.1 | Shown and announced after a pause |
| A tool that is not shown could still speak | 4.1.3 | Only the open tool announces |

Measured: axe finds nothing in any state at 1440 and 360 px, and no text in any state is under 4.5 to 1 (two states with very long text are
checked for layout only). Nothing is cut at 400% zoom or with wide text spacing.

Not done: a real screen reader, a real phone, Safari and Firefox.

# RSA Keys and Breach Check

Looked at in every state, 320 to 1440 px, beside the approved AES Vault. Pictures: `frames/rsa-*.jpg`, `frames/breach-*.jpg`.

## Design

| Found | Weight | Done |
|---|---|---|
| Breach Check: a failed check also showed "Not found" above the message. Found by the tests before anything was committed | High | Fixed, and tested for every kind of failure we could think of |
| RSA: "Share it" and "Keep secret" were as dim as small print | Middle | In the colour of the text |
| RSA: on phones and narrow screens the two keys did not line up, and their text was too wide | Middle | One below the other, the same height |
| RSA: "Verify this" was offered in Verify, where it makes no sense | Small | Gone there |
| Breach Check: the line beside the button left two words alone on its second line | Small | Two even lines |
| The line "Other tools are still in the old toolkit" was no longer true | Small | Gone |

## Accessibility (WCAG 2.1 AA)

| Found | Criterion | Done |
|---|---|---|
| A hidden private key must not be read out | 1.3.1 | It is in a password field until Show |
| What Breach Check sends was only near the button, not tied to it | 1.3.1 | Screen readers read the line with the button |
| The row of tools on phones moved to the focused name only in the toolkit | 2.4.7 | Also on the page of Breach Check |

Measured: axe finds nothing in any state at 1440 and 360 px. All text has at least 4.5 to 1. Nothing is cut at 400% zoom or with wide text spacing.

Not done: a real screen reader, a real phone, Safari and Firefox. Breach Check was tested with made-up answers only, never with the real service.

# After the approval

| Found | Done |
|---|---|
| On touch screens a tapped button kept its hover colour. Real, not only in the pictures: the browser goes on calling it hovered | Hover colours only where there is a mouse. The focus ring is as before |
| Encoder: Swap looked ready while a long text was worked on | Disabled from the first moment until there is a result. It keeps the focus |
| RSA Keys, the same? | No: "Decrypt this" was already disabled while it works |
| "Use a whole number" took two lines at 320 px and pushed the plate down | The field of the key is 12 px wider there |
| RSA Keys: "Make new keys" threw away keys that were put in or used, without a word | It asks first, and only then |
| RSA Keys: the main button looked ready while there were no keys yet | Disabled until they are there, or cannot be made |
