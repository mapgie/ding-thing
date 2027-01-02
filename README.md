# Ding Thing

A tool for designing short notification sounds.

It is one page, `index.html`, with no build step. Dings you keep are saved in your browser.

## Share links

A share link holds the whole ding after the `#`, so there is no account or database, and the ding is never sent to the server:

```
#ding=Spoon%20on%20glass&hits=0-8.300-11.600-11.1200-11.1500-9&pitch=-2&soft=0.61&ring=0.476&clang=0.1&kind=glass&v=2
```

| Part | Meaning |
| --- | --- |
| `ding` | The name, up to 30 characters. It can be empty. |
| `hits` | One `time-bar` pair per strike, joined by dots. Time is in milliseconds, 0 to 1600. Bars are 0 to 11, lowest first. Up to 16 strikes. |
| `pitch` | Semitones, -12 to 12 |
| `soft`, `ring`, `clang` | 0 to 1 |
| `kind` | The sound: `bell`, `glass`, `pluck`, `beep`, `bubble`, `whistle`, `knock` or `marimba`. New in version 2. |
| `v` | The format version, always last. A link without it was cut short. |

Links people have already sent must keep working. If the format or the sound changes, raise `LINK` in `index.html` and keep reading the older versions. Version 1 links have no `kind` and are always marimba; marimba dings are still sent as version 1. A copied recipe carries the same version number.

## Tests

`node --test` checks the sound and the links. It needs Node 20 or later and nothing installed.

## Licence

Ding Thing is free with source available. The code is under the [PolyForm Noncommercial License 1.0.0](LICENSE.md), which does not allow commercial use of the code.

Required Notice: Copyright mapgie (https://github.com/mapgie/ding-thing)

### Sounds you export

You may use the sounds you export from Ding Thing anywhere, including in commercial apps and other paid work. The noncommercial limit applies to the code, not to those sounds.
