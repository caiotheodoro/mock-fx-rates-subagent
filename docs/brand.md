# Brand

Ink only. A mock has no brand colour, so there is no accent. A dashed outline is the sign for "mock".

| Role | Light files | Dark files |
|---|---|---|
| Loud: mock outline, agent outline, method names, node labels | `#111111` | `#fffff5` |
| Mass: the gateway's fill | `#d9d8cb` | `#2f3742` |
| Mid: the rate sign inside the mock | `#b9b8ab` | `#4d5662` |
| Muted: connectors, the note under a label | `#666660` | `#9a9a90` |
| Ground, GitHub's, not drawn | `#ffffff` | `#0d1117` |

## Mark

`docs/assets/mark-light.svg` and `mark-dark.svg`, viewBox `0 0 64 64`.

- Dashed ring: a circle, centre (32, 32), radius 27 to the centre line, stroke 6. Ten dashes. The path starts at the top, inside a gap. Dashed means mock.
- One slash through the centre, 7 wide, from y 16 to y 48, with flat cut ends. It stops short of the ring, so it does not read as a "no entry" sign.
- Two squares, 11 on a side, one on each side of the slash at mid height: a pair, one currency over the other. Squares, not circles, so it does not read as a percent sign.
- No letters. One colour. Reads at 32 px.

## Hero

`docs/assets/hero-light.svg` and `hero-dark.svg`. Three nodes on one centre line: agent, gateway, this mock sub-agent. It grows from the mark: round nodes, the dashed ring stretched into a capsule, and the slash with its two squares. Every position below is a stroke centre line.

- Canvas: viewBox `0 0 880 300`. Centre line y 108. Two stroke weights: thin 2 and heavy 4 in the light file, 1.8 and 3.6 in the dark file. Butt caps, mitre joins.
- Agent and gateway: circles, radius 56, centres x 96 and x 315. The agent is a thin loud outline with no fill, the gateway a mass fill with no outline.
- Mock: a capsule, 362 by 154, x 478 to 840, y 31 to 185, end radius 77. Heavy loud outline, dash 15, gap 10, offset 7.5, path starting at the top centre. The perimeter is 900 to within 0.2, so 36 dashes fit and one sits centred on each end.
- Connectors: two thin muted lines in each gap, 67 long, 20 clear of each node. The call runs right at y 99, the reply runs left at y 117. Each ends in an open chevron head, 7 deep and 14 tall.
- Words: lowercase Satoshi Medium, size 28, outlined to paths. One size. The font is not in this repo.
- Method names: loud, left edge x 534, baselines y 93 and 137. Beside them, the rate sign: the mark's slash and squares in mid tone, centre x 766. The slash runs from y 79 to y 137, the top of the first name's small letters to the baseline of the second. Squares 20 on a side.
- Labels: centred under their node. Baseline y 232, loud: agent, gateway, mock sub-agent. Baseline y 268, muted: shared-secret header, under the gateway.

## Regenerate

There is no build step. The SVGs were drawn once by a script that is not in this repo, so edit the numbers in the files directly.

- Each light and dark pair shares every path. Only the colours and the two stroke weights differ.
- To change a word, outline the new text in Satoshi Medium (weight 500, tracking -0.04em) and replace the matching `<path>`.
- If the methods in `src/index.js` change, update the two names in the hero and the tables in the README.
