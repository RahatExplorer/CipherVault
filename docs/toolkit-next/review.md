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
