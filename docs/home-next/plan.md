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
| 0-6% | The door, right of the field. Typed bytes cross the seams and are etched on the collar | Still, leans slightly with the mouse | Time-led: only while bytes travel |
| 6-16% | Copy leaves. The outer lock ring starts to turn | Door slides to the centre | Dark |
| 10-27% | Two lock rings turn opposite ways until their eight seams line up; the brass pins meet at the top | Slow push in | Dark |
| 24-37% | The etched bytes run down the lined-up seams into the core | Push continues | Seams, core |
| 33-44% | Eight bolts pull back, one after another | Holds | Fades as the last byte lands |
| 41-49% | The door unseats and comes forward | Eases back a little | Dark |
| 45-64% | The door swings open to the right | Starts forward late | Bytes reappear in the passage |
| 56-80% | Down the bore. Six blades of an inner shutter draw apart | Fast, then slowing | Runs ahead of the camera |
| 76-92% | Six bays. A byte-wide bus drops into each one and its tool closes into shape | Settles | Falls into each bay, left to right |
| 92-100% | Six tools with their labels, ready to use | Still | Dark |

**Phone.** The field sits under the door, so the seams run upwards. The six bays stack two by three.

**Without 3D.** Reduced motion, no WebGL or no JavaScript shows a still of the same scene. The field
still encrypts and shows the bytes as text when JavaScript is on.

**Speed.** Four quality levels, dropped automatically when frames run long. Nothing is drawn when
nothing moves.
