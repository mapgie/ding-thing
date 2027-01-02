# Ding Thing

A tool for designing short notification sounds.

It is one page, `index.html`, with no build step. Dings you save stay in your browser.

- **Compose** is for making a ding: place strikes on the keys, pick a sound and shape it, or record at the speed you tap. It has up to 12 layers, loops, BPM and bars, and a metronome. Sliding across the keys records each one as it is reached. A ding plays once, a chosen number of times, or until it is stopped. A layer can repeat inside the ding, so a one-bar rhythm can sit under a four-bar melody. Only its first time round is stored, so the repeats follow every change. Drag a layer to reorder it (hold it first on a phone), and double tap or double-click its name to rename it. Swiping left deletes and swiping right duplicates. The pencil, or the E key, opens an edit view for picking several layers to duplicate, delete, or copy to another ding. Ticked layers can also be grouped under a name. A group folds into one row, and can be muted, moved, renamed, duplicated or deleted as one. Each layer's card takes its colour, from eight families of three shades, with a softer version of each for easier viewing. Deleting asks first. Layer changes have their own Undo in the Layers panel, apart from the Undo for strikes under the keys. With Caps Lock on, A to K play C to C like a piano, with W E T Y U as the sharps, and they record too. Letters whose note isn't on the keys stay silent. The controls for the device in use are listed at the bottom of the page. Strikes can be selected together to move, copy, paste or remove them. They move by steps of the scale, and paste goes in whole bars after the original. Taps are never moved to fit the beat. The metronome only sounds while recording.
- **Song** mode plays saved dings one after another, up to 40, each starting exactly where the one before ends. A ding set to play more than once does so there too, and one that keeps going until it is stopped plays once. It exports as one sound file, or as a file that Import can read back. Playlists have no share link, because it would be too long.

While a song is open, a drop-down above Layers switches between its dings. Changes to a saved ding are kept with it as a draft until they are saved or thrown away, through switching, reloading and closing the page, and the song plays the newest version. Each ding has its own Undo while the page is open. A ding that was never saved goes into the saved ones when another is opened. If the browser won't store anything, the page says so.

A song file holds every ding and their order, and opens as a song. In the code and in files it is still called a playlist, so older files keep working.

**New ding…** opens a blank one. The arrow beside it also offers the **Wizard**, which leads from a first beat to a verse, a chorus and a whole song.

A ding has a scale, which decides the keys on show. Changing it mutes strikes that no longer fit, and they come back if the scale does. They can also be shifted to the closest notes that fit. Each layer has its own key range, and changing it asks first if any strikes would fall outside it. None of this deletes a strike.

**Create new instrument**, first in the sound list, opens in the Sound panel. The pencil next to it changes an instrument you've made. It sets what it is made of, how it is played, and where it sits on a grid: across for how long it rings, up for how far it strays from a clean note. 

Changing the **BPM** speeds the whole ding up or down. **Only move the beat**, offered right after, puts the strikes back where they were and keeps the new beat, for lining the beat up with something you recorded freely.

Every layer follows the ding's scale unless it is given its own in **Keys**. There its notes can also move by steps of the scale, or by semitones with the key going along, and it can sound an octave higher or lower. Layers from when pitch went by semitones still sound as they did, and the page offers to move their strikes to the keys they sound like, in their own key or fitted to the ding's.

The grid is as tall as its keys, and Play, Record, Loop and Undo stay at the bottom of the screen. On a touch screen a swipe over the grid scrolls the page. A tap adds a strike, and a strike moves when it is dragged sideways, or held for a moment first.

The toolbar over the grid has two tools, **Add** and **Select**, and whichever is lit stays on. The buttons beside them act on what's selected, and are greyed when nothing is. **Group** ties the selected strikes together until **Ungroup**, and a line joins them on the grid. Touching one takes the whole group, and tapping it again takes just that one. Groups of strikes are saved with the ding, and have nothing to do with groups of layers.

**Snap** puts strikes on the beat, the half beat or the quarter beat as they are placed, moved and recorded. It needs beats and bars, and is off until it is picked. Strikes already there stay where they are until **Line up** is pressed.

The keys are locked while a ding plays. **Unlock**, beside Play, lets strikes be added, moved and removed as it plays, and every visit starts locked. While an instrument is being made, its layer plays it. It isn't part of the ding, its files or its links until it is saved.

Moving a sound's sliders marks it "(unsaved)". **Save this sound** keeps it under its own name in **My sounds**, next to made instruments, with its pitch, softness, ring length, clang and strum. Volume belongs to the layer. The list stays in the browser, each ding carries the sounds it uses, and My sounds can export one or all of them to a file and import them again.

**Accessibility**, at the bottom of the page next to Help, has three separate choices, kept in the browser: shortcuts that need Ctrl and Shift (Cmd and Shift on a Mac), a shape for each family of colours, and larger buttons and keys. With all three off, everything that is dragged or swiped can also be done with taps and from the keyboard. Tab reaches the keys, where the arrows move a marker and Enter adds a strike.

Layer colours come as brights and pastels, 24 of each, and a ding can mix them. `START` is the order new layers take them in.

The half-filled circle at the top chooses a **theme**: Tidy, Flat or Studio, each light, dark or following the device. It starts as Flat in dark. The choice stays in the browser and is not part of a ding. A theme is a block of CSS under `data-look` in `index.html`, mostly the same variables with other values.

Every sound is calculated in the page. There are no recordings.

## Share links

A share link holds the whole ding after the `#`, so there is no account or database, and the ding is never sent to the server. A single marimba layer with nothing else set goes out as version 1:

```
#ding=Spoon%20on%20glass&hits=0-8.300-11.600-11.1200-11.1500-9&pitch=-2&soft=0.61&ring=0.476&clang=0.1&v=1
```

Everything else goes out as version 3, or as version 4 if the ding plays more than once or a layer repeats. The parts from `kind` to `octs` repeat, in the same order, for each layer:

```
#ding=Hold&len=4000&loop=1&bpm=120&beats=4&scale=pent&root=0&kind=knock&hits=0-64.750-64&pitch=0&soft=0.5&ring=0.4&clang=0.2&vol=0.7&mute=0&part=rhythm&layer=&color=0&strum=0&low=64&octs=1&v=3
```

| Part | Meaning |
| --- | --- |
| `ding` | The name, up to 30 characters. It can be empty. |
| `len` | Length in milliseconds, up to 16000. Version 1 is always 1600. |
| `loop` | 1 if it keeps going until it is stopped |
| `times` | How many times it plays, 2 to 99. Left out when it plays once or keeps going. Version 4. |
| `bpm`, `beats` | Beats a minute, 40 to 240, or 0 when it isn't counted in beats. Beats in a bar, 2 to 7. |
| `scale`, `root` | One of `SCALES` in `index.html`, and its starting note from 0 (C) to 11 (B) |
| `kind` | The sound, one of `KINDS` in `index.html`, or a made instrument such as `my-drum-strum-50-32`: type, way of playing, across and up, each 0 to 100. Version 1 is always marimba. |
| `tone` | The name of a saved sound or made instrument, which can be empty. Only there, on every layer, when a layer uses one. |
| `hits` | One `time-note` pair per strike, joined by dots. Time is in milliseconds. Notes are numbered by semitone, and 60 is middle C. Up to 128 strikes. A third part marks a strike muted by a change of scale or range. A strike in a group ends with `_` and the group's number, and the link is then version 6. |
| `pitch` | Semitones added to every note, -12 to 12 |
| `soft`, `ring`, `clang`, `vol` | 0 to 1 |
| `mute` | 1 if the layer is muted |
| `key` | The layer's own scale and root, such as `pent6`, or empty when it follows the ding. Only there, on every layer, when a layer has one. |
| `part`, `layer`, `color` | The layer's job, its name, and its colour. The first two can be empty. |
| `strum` | 1 if notes placed together are strummed |
| `low`, `octs` | The layer's lowest key and its range in octaves |
| `reps`, `every` | How many times the layer plays inside the ding, and the length of the part that repeats, in milliseconds. Only there, on every layer, when a layer repeats. Version 4. |
| `v` | The format version, always last. A link without it was cut short. |

In versions 1 and 2, `hits` hold places on the usual keys, 0 to 11, in place of notes. Version 2 has no parts after `mute`, and no `scale` or `root`.

Links people have already sent must keep working. If the format or the sound changes, raise `LINK` in `index.html` and keep reading the older versions. Ding files and copied text are JSON with the same parts and the same version number. A file of sounds has them in a list called `sounds`, each with a `kind`, a `name` and its sliders. A playlist file lists its dings once each, and `playlist.items` gives the order as places in that list.

## Tests

`node --test` checks the sound and the links. It needs Node 20 or later and nothing installed.

## Licence

Ding Thing is free with source available. The code is under the [PolyForm Noncommercial License 1.0.0](LICENSE.md), which does not allow commercial use of the code.

Required Notice: Copyright mapgie (https://github.com/mapgie/ding-thing)

### Sounds you export

You may use the sounds you export from Ding Thing anywhere, including in commercial apps and other paid work. The noncommercial limit applies to the code, not to those sounds.
