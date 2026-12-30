# Only the first eight hex digits choose the payout

`educationalPayout` reads the first eight hex digits and ignores the rest. An even word pays `19600`. An odd word pays `0`.

| Entropy | Payout |
| --- | --- |
| `0000000` (seven digits) | refused |
| `00000000` | `19600` |
| `00000000` then 56 `f` digits | `19600` |
| `00000001` then 56 `0` digits | `0` |

A later `receiverand` callback with an odd word does not rewrite the payout. The job stays resolved by `randnotify` at `19600`.

This file does not call `orng.wax`.
