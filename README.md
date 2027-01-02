# Ding Thing

A tool for designing short notification sounds.

It is one page, `index.html`, with no build step. Dings you save stay in your browser.

- **Ding** mode is for a quick sound: place strikes on the keys, pick a sound, shape it.
- **Compose** mode adds recording at the speed you tap, up to 6 layers, loops, BPM and bars, and a metronome. Taps are never moved to fit the beat. The metronome only sounds while recording.
- **Playlist** mode plays saved dings one after another, up to 40, each starting exactly where the one before ends. It exports as one sound file, or as a file that Import can read back. Playlists have no share link, because it would be too long.

Ding and Compose work on the same ding.

## Share links

A share link holds the whole ding after the `#`, so there is no account or database, and the ding is never sent to the server. A single marimba layer with nothing else set goes out as version 1:

```
#ding=Spoon%20on%20glass&hits=0-8.300-11.600-11.1200-11.1500-9&pitch=-2&soft=0.61&ring=0.476&clang=0.1&v=1
```

Everything else goes out as version 2. The parts from `kind` to `mute` repeat, in the same order, for each layer:

```
#ding=Hold&len=4000&loop=1&bpm=120&beats=4&kind=knock&hits=0-2.750-2&pitch=0&soft=0.5&ring=0.4&clang=0.2&vol=0.7&mute=0&v=2
```

| Part | Meaning |
| --- | --- |
| `ding` | The name, up to 30 characters. It can be empty. |
| `len` | Length in milliseconds, up to 16000. Version 1 is always 1600. |
| `loop` | 1 if it loops |
| `bpm`, `beats` | Beats a minute, 40 to 240, or 0 when it isn't counted in beats. Beats in a bar, 2 to 7. |
| `kind` | The sound: `bell`, `glass`, `pluck`, `beep`, `bubble`, `whistle`, `knock` or `marimba`. Version 1 is always marimba. |
| `hits` | One `time-bar` pair per strike, joined by dots. Time is in milliseconds. Bars are 0 to 11, lowest first. Up to 64 strikes. |
| `pitch` | Semitones, -12 to 12 |
| `soft`, `ring`, `clang`, `vol` | 0 to 1 |
| `mute` | 1 if the layer is muted |
| `v` | The format version, always last. A link without it was cut short. |

Links people have already sent must keep working. If the format or the sound changes, raise `LINK` in `index.html` and keep reading the older versions. Ding files and copied text are JSON with the same parts and the same version number. A playlist file lists its dings once each, and `playlist.items` gives the order as places in that list.

## Tests

`node --test` checks the sound and the links. It needs Node 20 or later and nothing installed.

## Licence

Ding Thing is free with source available. The code is under the [PolyForm Noncommercial License 1.0.0](LICENSE.md), which does not allow commercial use of the code.

Required Notice: Copyright mapgie (https://github.com/mapgie/ding-thing)

### Sounds you export

You may use the sounds you export from Ding Thing anywhere, including in commercial apps and other paid work. The noncommercial limit applies to the code, not to those sounds.
