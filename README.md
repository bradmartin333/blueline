# blueline 

![Itch.io](https://img.shields.io/badge/Itch-%23FF0B34.svg?style=for-the-badge&logo=Itch.io&logoColor=white)
![Claude](https://img.shields.io/badge/Claude-D97757?style=for-the-badge&logo=claude&logoColor=white)

a fly fishing sim adapted from [paco-juego](https://bradmartin333.github.io/paco-juego/games/fishing/) with help from AI... this is really just a fun way for me to burn credits and test out new models / features

## controls

| key | action |
| --- | --- |
| `space` | context action (see below) |
| `m` | mend the line (during drift only) |
| `r` | reset / reel in (whenever the reset button is showing) |

### `space`, by game phase

| phase | action |
| --- | --- |
| idle | start the cast |
| casting | release the cast (time it!) |
| bite | set the hook |
| fight | strip line |
| reveal | continue (dismiss the catch) |

### knot bench

| key | action |
| --- | --- |
| `1` `2` `3` | pick a knot |
| `enter` / `space` | close the result, or retry after a slip or snap |
| `esc` | skip (ties a good knot) / keep the current knot when retying |

the game keys above are paused while the bench is open. tying itself is done with the mouse

everything else (tackle/fly selection, tabs, rig changes, retying) is mouse/click only

## knots

changing flies or rigs opens the knot bench, where you tie each new connection by hand: thread and wrap the line, wet it, cinch it, yank to test it and trim the tags. take too long or miss too often and it falls apart. rolling the dice for tackle skips the bench and ties good knots for you

| connection | knots |
| --- | --- |
| fly | improved clinch, davy (weakest), non-slip loop (drifts better) |
| second fly, off the first hook's bend | clinch |
| leader to tippet | double surgeon's, blood (strongest) |

- the faster and cleaner you tie, the better the grade: **perfect**, **good** or **sloppy**
- hand-tied perfect knots make bites more likely
- sloppy and weak knots are more likely to fail on a fish. after a break-off you tie on again
- use **retie** in the flies panel to replace a knot
- the bench needs a mouse and keyboard, so touch screens get good knots automatically
