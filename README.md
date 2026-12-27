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

every new connection starts with a good knot. open the knots panel and hit **retie** to tie one by hand on the knot bench: thread, wrap and pull the line, wet it, cinch it, yank to test it and trim the tags. take too long or miss too often and it falls apart. the bar on the panel heading shows how many of your knots are perfect

| connection | knots |
| --- | --- |
| fly | improved clinch, davy (weakest), non-slip loop (drifts better) |
| second fly, off the first hook's bend | clinch |
| leader to tippet | double surgeon's, blood (strongest) |

- your hand shakes. stray too far off the guide while threading and the line slips
- the faster and cleaner you tie, the better the grade: **perfect**, **good** or **sloppy**
- hand-tied perfect knots make bites more likely
- sloppy and weak knots are more likely to fail on a fish. a break-off or a fresh fly puts you back on a good knot
- your rod, rig, flies and knots are saved on this device
- the bench needs a mouse and keyboard, so touch screens stick with good knots
