# Home opening: plan

**Idea.** The message you type is the thing that travels. It leaves the text field as
ciphertext, crosses the wall as light, is etched into the vault, opens it, and leads you
to the six tools.

**Look.** Dark machined steel under a few soft strip lights. Brass is only used for the
alignment pins on the lock rings. One light colour, `#8fdcff`, appears only where data is moving.

**The light is real data.** Eight seams run from the field to the door, one for each bit of a
byte. A seam lights when that bit is 1. The first 64 bytes (message plus the 16-byte GCM
tag) are then etched in hex around the door. AES-256-GCM, a random key made in the tab that
cannot be exported, and a new IV each time. No key derivation here, because there is no
passphrase; the AES Vault tool still shows that part.

**Privacy.** The page's own security policy blocks all connections and form posts
(`connect-src 'none'; form-action 'none'`). Spelling check and autofill are off, because both
can send text to a server. The field has no name and nothing is written to storage.

## Shot list, 0 to 100% of the scroll

| Scroll | What you see | Camera | Light |
|---|---|---|---|
| 0-5% | The door, right of the field. Typed bytes cross the seams and are etched on the collar | Still, leans slightly with the mouse | Time-led: only while bytes travel |
| 5-20% | Copy leaves. The outer lock ring starts to turn | Door slides to the centre; camera swings low and close from the left | Dark |
| 8-27% | Two lock rings turn opposite ways until their eight seams line up; the brass pins meet at the top | Three-quarter view, so the steel shows its depth | Dark |
| 24-37% | The etched bytes run down the lined-up seams into the core | Closest point | Seams, core |
| 33-43% | Eight bolts pull back, one after another | Starts to step back | Fades as the last byte lands |
| 40-48% | The door unseats and comes forward | Back to the front, giving the door room | Dark |
| 44-66% | The door swings open to the right | Starts forward late | Bytes reappear in the passage |
| 50-88% | Down the bore, leaning 3 degrees. Six blades of an inner shutter draw apart (62-74%) | Fast, then slowing, level again | Runs ahead of the camera |
| 76-94% | Six bays. A byte-wide bus drops into each one and its tool closes into shape | Settles | Falls into each bay, left to right |
| 92-100% | Six tools with their labels, ready to use | Still | Dark |

**Phone.** The field sits under the door, so the seams run upwards. The six bays stack two by three.

**Without 3D.** Reduced motion, no WebGL, no JavaScript, or a very short window shows a still of the same scene. The field
still encrypts and shows the bytes as text when JavaScript is on.

**Speed.** Four quality levels, dropped automatically when frames run long. Nothing is drawn when
nothing moves.
