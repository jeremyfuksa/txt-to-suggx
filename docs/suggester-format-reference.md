# Suggester 2 File Format Reference

Extracted from Suggester 2.app v5.0.2 (build 131) and verified against actual `.suggx` files.

---

## JSON Schema

### Root Document Structure

```json
{
  "version": 4,
  "song": {
    "items": [ /* array of song items */ ]
  },
  "instrument": "Piano",
  "defaultArpeggiation": {},
  "defaultHumanization": {
    "timing": 0.0,
    "velocity": 0.0
  },
  "looping": false,
  "instrumentSound": true,
  "metronomeSound": false,
  "synthEffects": {
    "reverbAmount": 0.1,
    "delayAmount": 0.0,
    "delayFeedback": 0.5,
    "delayDuration": "DottedQuarterNote"
  }
}
```

### Song Item Types

Items are polymorphic, discriminated by the `type` field:

#### scaleMarker
```json
{
  "type": "scaleMarker",
  "scale": {
    "noteEx": "C",
    "type": "Ionian"
  }
}
```

#### chordEvent
```json
{
  "type": "chordEvent",
  "chord": {
    "note": "C",
    "chordType": "Major7",
    "altBass": "E",           // optional - slash chord bass note
    "role": "SecondaryDominant"  // optional - harmonic function
  },
  "duration": "HalfNote"
}
```

#### sectionMarker
```json
{
  "type": "sectionMarker",
  "title": "Verse"           // optional - section name
}
```

#### textMarker
```json
{
  "type": "textMarker",
  "text": "Donkey Teeth"
}
```

#### Rest (special chordEvent)
```json
{
  "type": "chordEvent",
  "chord": {
    "note": "C",
    "chordType": "Rest"
  },
  "duration": "HalfNote"
}
```

---

## Note Names (PascalCase)

| Note | JSON Value |
|------|------------|
| C | `"C"` |
| C#/Db | `"CsDb"` |
| D | `"D"` |
| D#/Eb | `"DsEb"` |
| E | `"E"` |
| F | `"F"` |
| F#/Gb | `"FsGb"` |
| G | `"G"` |
| G#/Ab | `"GsAb"` |
| A | `"A"` |
| A#/Bb | `"AsBb"` |
| B | `"B"` |

**Note:** Scale markers use `noteEx` field, chord events use `note` field.

---

## Chord Types (PascalCase)

### Triads
| JSON Value | Common Name |
|------------|-------------|
| `Major` | Major triad |
| `Minor` | Minor triad |
| `Diminished` | Diminished triad |
| `Augmented` | Augmented triad |
| `Sus2` | Suspended 2nd |
| `Sus4` | Suspended 4th |
| `Fifth` | Power chord |
| `Rest` | Rest/silence |

### Seventh Chords
| JSON Value | Common Name |
|------------|-------------|
| `Seventh` | Dominant 7th |
| `Major7` | Major 7th |
| `Minor7` | Minor 7th |
| `Diminished7` | Diminished 7th |
| `Augmented7` | Augmented 7th |
| `HalfDiminished7` | Half-diminished 7th (ø7) |
| `AugmentedMajor7` | Augmented major 7th |
| `MinorMajor7` | Minor-major 7th |
| `MinorMajor7Flat5` | Minor-major 7th ♭5 |
| `SeventhFlat5` | Dominant 7th ♭5 |
| `SeventhSus2` | 7sus2 |
| `SeventhSus4` | 7sus4 |
| `Major7Flat5` | Major 7th ♭5 |
| `Major7sus2` | Major 7sus2 |
| `Major7sus4` | Major 7sus4 |

### Altered Seventh Chords
| JSON Value | Common Name |
|------------|-------------|
| `SeventhFlat9` | 7♭9 |
| `SeventhSharp9` | 7#9 |
| `SeventhFlat5Flat9` | 7♭5♭9 |
| `SeventhFlat5Sharp9` | 7♭5#9 |
| `MajorSeventhFlat9` | Maj7♭9 |
| `MajorSeventhSharp9` | Maj7#9 |
| `MinorSeventhFlat9` | m7♭9 |
| `MinorMajorSeventhFlat9` | mMaj7♭9 |
| `Augmented7Flat9` | Aug7♭9 |
| `Augmented7Sharp9` | Aug7#9 |

### Sixth Chords
| JSON Value | Common Name |
|------------|-------------|
| `Sixth` | Major 6th |
| `Sixth9` | 6/9 |
| `Minor6` | Minor 6th |
| `MinorSixth9` | Minor 6/9 |

### Ninth Chords
| JSON Value | Common Name |
|------------|-------------|
| `Ninth` | Dominant 9th |
| `Major9` | Major 9th |
| `Minor9` | Minor 9th |
| `Augmented9` | Augmented 9th |
| `Diminished9` | Diminished 9th |
| `MinorMajor9` | Minor-major 9th |
| `NinthFlat11` | 9♭11 |
| `NinthSharp11` | 9#11 |

### Eleventh Chords
| JSON Value | Common Name |
|------------|-------------|
| `Eleventh` | Dominant 11th |
| `Major11` | Major 11th |
| `Minor11` | Minor 11th |
| `Augmented11` | Augmented 11th |
| `Diminished11` | Diminished 11th |
| `MinorMajor11` | Minor-major 11th |

### Thirteenth Chords
| JSON Value | Common Name |
|------------|-------------|
| `Thirteenth` | Dominant 13th |
| `Major13` | Major 13th |
| `Minor13` | Minor 13th |
| `Augmented13` | Augmented 13th |
| `Diminished13` | Diminished 13th |
| `MinorMajor13` | Minor-major 13th |

### Add Chords
| JSON Value | Common Name |
|------------|-------------|
| `Add2` | Add 2 |
| `Add4` | Add 4 |
| `Add9` | Add 9 |
| `MinorAdd2` | Minor add 2 |
| `MinorAdd4` | Minor add 4 |
| `MinorAdd9` | Minor add 9 |

### Augmented Sixth Chords
| JSON Value | Common Name |
|------------|-------------|
| `ItalianAugmented6` | Italian +6 |
| `FrenchAugmented6` | French +6 |
| `GermanAugmented6` | German +6 |

---

## Duration Types (PascalCase)

| JSON Value | Common Name |
|------------|-------------|
| `DoubleWholeNote` | Breve |
| `WholeNote` | Whole note |
| `DottedWholeNote` | Dotted whole note |
| `HalfNote` | Half note |
| `DottedHalfNote` | Dotted half note |
| `QuarterNote` | Quarter note |
| `DottedQuarterNote` | Dotted quarter note |
| `EighthNote` | Eighth note |
| `DottedEighthNote` | Dotted eighth note |
| `SixteenthNote` | 16th note |
| `DottedSixteenthNote` | Dotted 16th note |
| `ThirtySecondNote` | 32nd note |
| `SixtyFourthNote` | 64th note |

---

## Scale Types (PascalCase)

### Church Modes
| JSON Value | Common Name |
|------------|-------------|
| `Ionian` | Major scale |
| `Dorian` | Dorian mode |
| `Phrygian` | Phrygian mode |
| `Lydian` | Lydian mode |
| `Mixolydian` | Mixolydian mode |
| `Aeolian` | Natural minor |
| `Locrian` | Locrian mode |

### Modified Modes
| JSON Value | Common Name |
|------------|-------------|
| `DorianSharp4` | Dorian #4 |
| `LocrianSharp2` | Locrian #2 |
| `PhrygianDominant` | Phrygian Dominant |
| `AeolianDominant` | Aeolian Dominant |

### Harmonic/Melodic Minor Family
| JSON Value | Common Name |
|------------|-------------|
| `HarmonicMinor` | Harmonic minor |
| `HarmonicMajor` | Harmonic major |
| `JazzMinor` | Melodic minor / Jazz minor |
| `AlteredDominant` | Altered scale |

### Pentatonic & Blues
| JSON Value | Common Name |
|------------|-------------|
| `MajorPentatonic` | Major pentatonic |
| `MinorPentatonic` | Minor pentatonic |
| `NeutralPentatonic` | Neutral pentatonic |
| `MajorBluesFlat3` | Major blues (♭3) |
| `MajorBluesSharp2` | Major blues (#2) |
| `MinorBluesFlat5` | Minor blues (♭5) |
| `MinorBluesSharp4` | Minor blues (#4) |

### Exotic Scales
| JSON Value | Common Name |
|------------|-------------|
| `WholeTone` | Whole tone |
| `DoubleHarmonicMajor` | Byzantine |
| `HungarianMinor` | Gypsy minor |
| `NeapolitanMajor` | Neapolitan major |
| `NeapolitanMinor` | Neapolitan minor |
| `Persian` | Persian |
| `Prometheus` | Prometheus |

---

## Chord Roles (PascalCase)

| JSON Value | Description |
|------------|-------------|
| `SecondaryDominant` | V/x (secondary dominant) |
| `SecondaryLeadingTone` | vii°/x (secondary leading tone) |
| `SecondarySupertonic` | ii/x (secondary supertonic) |
| `TertiaryDominant` | Tertiary dominant |

---

## Instruments (PascalCase)

| JSON Value | Description |
|------------|-------------|
| `Piano` | Acoustic piano |
| `ElectricPiano` | Rhodes |
| `ElectricPiano2` | FM piano |
| `Organ` | Hammond B3 |
| `ClassicalGuitar` | Nylon string |
| `ElectricGuitar` | Stratocaster |
| `Guitar` | Steel string acoustic |
| `TwelveStringGuitar` | 12-string |
| `Strings` | Orchestral strings |
| `AnalogStrings` | Synth strings |
| `SweepPad` | Sweep pad |
| `NewAgePad` | Atmospheric pad |
| `Ukulele` | Ukulele |
| `UkuleleSteel` | Steel ukulele |

---

## Synth Effects Object

```json
{
  "reverbAmount": 0.1,      // 0.0 - 1.0
  "delayAmount": 0.0,       // 0.0 - 1.0
  "delayFeedback": 0.5,     // 0.0 - 1.0
  "delayDuration": "DottedQuarterNote"  // uses Duration enum
}
```

---

## Humanization Object

```json
{
  "timing": 0.0,    // timing variation amount
  "velocity": 0.0   // velocity variation amount
}
```

---

## Complete Example

```json
{
  "version": 4,
  "song": {
    "items": [
      {
        "type": "scaleMarker",
        "scale": {
          "noteEx": "C",
          "type": "Ionian"
        }
      },
      {
        "type": "sectionMarker",
        "title": "Intro"
      },
      {
        "type": "chordEvent",
        "chord": {
          "note": "C",
          "chordType": "Major7"
        },
        "duration": "WholeNote"
      },
      {
        "type": "chordEvent",
        "chord": {
          "note": "G",
          "chordType": "Seventh",
          "role": "SecondaryDominant"
        },
        "duration": "HalfNote"
      },
      {
        "type": "chordEvent",
        "chord": {
          "note": "FsGb",
          "chordType": "Diminished7",
          "altBass": "A"
        },
        "duration": "HalfNote"
      },
      {
        "type": "textMarker",
        "text": "Bridge section"
      },
      {
        "type": "chordEvent",
        "chord": {
          "note": "C",
          "chordType": "Rest"
        },
        "duration": "QuarterNote"
      }
    ]
  },
  "instrument": "Piano",
  "defaultArpeggiation": {},
  "defaultHumanization": {
    "timing": 0.0,
    "velocity": 0.0
  },
  "looping": false,
  "instrumentSound": true,
  "metronomeSound": false,
  "synthEffects": {
    "reverbAmount": 0.1,
    "delayAmount": 0.0,
    "delayFeedback": 0.5,
    "delayDuration": "DottedQuarterNote"
  }
}
```

---

## File Format Info

- **Extension**: `.suggx`
- **MIME Type**: `application/x.com.mathieurouthier.suggesterpro.document`
- **UTI**: `com.mathieurouthier.SuggesterPro.document`
- **Current Version**: 4
- **Encoding**: UTF-8 JSON

---

## Optional Chord Fields

The `chord` object supports these optional fields:

| Field | Type | Description |
|-------|------|-------------|
| `altBass` | Note | Slash chord bass note |
| `role` | ChordRole | Harmonic function |
| `voicing` | Voicing | Open/Closed voicing |
| `inversion` | Inversion | Chord inversion |
| `octaveShift` | Integer | Octave transposition |
| `rootless` | Boolean | Omit root note |
| `guitarChordShape` | Object | Guitar fingering data |

---

## Voicing Types (if used)

| JSON Value | Description |
|------------|-------------|
| `Open` | Spread voicing |
| `Closed` | Compact voicing |

---

## Inversion Types (if used)

| JSON Value | Description |
|------------|-------------|
| `FirstInversion` | 3rd in bass |
| `SecondInversion` | 5th in bass |
| `ThirdInversion` | 7th in bass |
| `FourthInversion` | 9th in bass |

---

*Document verified against Suggester 2.app v5.0.2 on 2025-01-30*
