# Brand

Ink only. A mock has no brand colour, so there is no accent.

| Role | Light files | Dark files |
|---|---|---|
| Ink | `#111111` | `#fffff5` |
| Muted, hero captions only | `#666660` | `#9a9a90` |
| Ground, GitHub's, not drawn | `#ffffff` | `#0d1117` |

## Mark

`docs/assets/mark-light.svg` and `mark-dark.svg`, viewBox `0 0 64 64`.

- Dashed ring: a circle, centre (32, 32), radius 27 to the centre line, stroke 6. Ten dashes. The path starts at the top, inside a gap. Dashed means mock.
- One slash through the centre, 7 wide, from y 16 to y 48, with flat cut ends. It stops short of the ring, so it does not read as a "no entry" sign.
- Two squares, 11 on a side, one on each side of the slash at mid height: a pair, one currency over the other. Squares, not circles, so it does not read as a percent sign.
- No letters. One colour. Reads at 32 px.

## Hero

`docs/assets/hero-light.svg` and `hero-dark.svg`, viewBox `0 0 960 320`. It uses the same three primitives: circles, squares and the slash.

- Circle outline: the agent. Solid disc: the gateway, which adds the shared-secret header. Dashed outline: this sub-agent, the ring stretched into a capsule.
- Each row of three squares is a call passing from one to the next.
- Inside the capsule sit the mark's slash and squares, scaled 2.3 times, and two of the four methods.
- The words are lowercase Satoshi Medium, outlined to paths. The font is not in this repo.

## Regenerate

There is no build step. The four SVGs were generated once by a script that is not in this repo, so edit the numbers in the files directly.

- Keep each light and dark pair identical except for the colours above.
- To change a word, outline the new text in Satoshi Medium (weight 500, tracking -0.04em) and replace the matching `<path>`.
- If the methods in `src/index.js` change, update the two names in the hero and the tables in the README.
