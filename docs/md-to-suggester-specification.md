# Markdown-to-Suggester Converter Specification

**Version:** 1.0  
**Date:** January 30, 2025  
**Author:** Jeremy Fuksa  
**Purpose:** Convert markdown chord charts to Suggester 2 `.suggx` files for MIDI export

---

## Executive Summary

This tool converts markdown-formatted chord charts into Suggester 2-compatible `.suggx` files. The primary use case is to take documented songs (with chord progressions, tempo, key, and structural information) and generate files that can be opened in Suggester 2, which then exports high-quality MIDI files with proper voicing and arpeggiation.

**Workflow:**
```
song.md → md-to-suggester → song.suggx → Suggester 2 → song.mid → Logic Pro
```

The tool eliminates the tedious manual entry of chord progressions into Suggester's drag-and-drop interface.

---

## Input Markdown Format Specification

### Complete Example

```markdown
---
title: Salt and Jack
tempo: 65
key: Am
scale: Aeolian
time: 4/4
instrument: Piano
---

## Intro
Am7 [2 bars] | F [2 bars]

## Verse 1
Am7 [1 bar] | F [1 bar] | Cmaj7 [1 bar] | F#dim7 [1 bar]
Am7 [1 bar] | F [1 bar] | Cmaj7 [2 bars]

## Chorus
C [2 bars] | G7 [2 bars]
Am [1 bar] | F [1 bar] | C [1 bar] | G [1 bar]

## Bridge
// This is a comment - ignored by parser
Dm7 [4 bars]
F/A [2 bars] | G/B [2 bars]

## Outro
Am7 [1 bar] | - [1 bar] | F [2 bars]
REST [4 bars]
```

### Metadata Section (YAML Front Matter)

```yaml
---
title: Song Title              # Optional - becomes filename if not specified
tempo: 120                     # Required - BPM (default: 120)
key: C                         # Required - Root note (C, D, E, F, G, A, B, C#/Db, etc.)
scale: Ionian                  # Optional - Scale type (default: Ionian if major key, Aeolian if minor)
time: 4/4                      # Optional - Time signature (default: 4/4)
instrument: Piano              # Optional - Instrument sound (default: Piano)
---
```

**Metadata Field Details:**

| Field | Type | Required | Default | Notes |
|-------|------|----------|---------|-------|
| `title` | String | No | Filename | Used for documentation only |
| `tempo` | Integer | Yes | 120 | BPM value (20-300 reasonable range) |
| `key` | Note | Yes | - | Root note: C, D, E, F, G, A, B, C#, Db, etc. |
| `scale` | Scale Type | No | Auto-detect | See Scale Types table below |
| `time` | Time Sig | No | 4/4 | Format: numerator/denominator |
| `instrument` | Instrument | No | Piano | See Instrument Types table below |

**Auto-detection logic for `scale`:**
- If `key` ends with "m" or "min": default to `Aeolian`
- Otherwise: default to `Ionian`
- Examples:
  - `key: Am` → `Aeolian`
  - `key: A` → `Ionian`
  - `key: C` → `Ionian`
  - `key: Cm` → `Aeolian`

### Section Markers

```markdown
## Intro
## Verse
## Verse 1
## Chorus
## Bridge
## Solo
## Outro
```

Any line starting with `##` becomes a `sectionMarker` item in the `.sgst` file. The text after `##` is used as the section title.

**Implementation notes:**
- Trim whitespace from section titles
- Preserve capitalization exactly as written
- Empty section markers (`##` with no title) are valid

### Chord Lines

**Format:** `ChordSymbol [X bars] | ChordSymbol [X bars] | ...`

**Examples:**
```markdown
Cmaj7 [2 bars] | Am7 [1 bar] | Dm7 [1 bar]
C [4 bars]
F [1 bar] | G [1 bar] | Am [1 bar] | C [1 bar]
```

**Rules:**
1. Chords are separated by pipe `|` characters
2. Each chord must specify duration using `[X bars]` syntax
3. Whitespace around pipes and brackets is ignored
4. Chord symbols are case-insensitive for parsing but must match standard notation

**Special chord symbols:**
- `REST` or `rest` or `-` → Creates a rest (silence)
- Chord with `-` in place of chord symbol means "continue previous chord"

**Example with continuation:**
```markdown
Cmaj7 [1 bar] | - [1 bar] | Am7 [2 bars]
```
This means: Cmaj7 for 2 bars total, then Am7 for 2 bars.

### Slash Chords (Alternate Bass Notes)

```markdown
C/E [2 bars]      # C major with E in bass
Dm7/G [1 bar]     # Dm7 with G in bass
F/A [2 bars]      # F major with A in bass
```

The note after the slash becomes the `altBass` field in the chord object.

### Comments

```markdown
// This is a comment and will be ignored
# This is also a comment (markdown heading style without ##)

## Verse  // Comments can appear after section markers
Cmaj7 [2 bars]  // Comments can appear after chord lines
```

Any line starting with `//` is ignored. Text after `//` on any line is ignored.

### Blank Lines

Blank lines are ignored and have no effect on the output.

---

## Chord Symbol Translation

### Translation Process

1. **Parse chord symbol** into components:
   - Root note (C, D, E, F, G, A, B)
   - Accidental (# or b or ♯ or ♭)
   - Quality/extension (maj7, m7, dim, aug, etc.)
   - Slash bass (if present)

2. **Normalize root note** to Suggester format:
   - C → `"C"`
   - C# or Db → `"CsDb"`
   - D → `"D"`
   - D# or Eb → `"DsEb"`
   - E → `"E"`
   - F → `"F"`
   - F# or Gb → `"FsGb"`
   - G → `"G"`
   - G# or Ab → `"GsAb"`
   - A → `"A"`
   - A# or Bb → `"AsBb"`
   - B → `"B"`

3. **Map quality/extension** to PascalCase `chordType`

4. **Handle slash chord** by setting `altBass` field

### Chord Type Translation Table

This table maps common chord symbol notations to Suggester's PascalCase `chordType` values.

#### Triads

| Input Symbols | Suggester Type | Notes |
|---------------|----------------|-------|
| C, Cmaj, CM | `Major` | Major triad |
| Cm, Cmin, C- | `Minor` | Minor triad |
| Cdim, C°, Co | `Diminished` | Diminished triad |
| Caug, C+, C#5 | `Augmented` | Augmented triad |
| Csus2 | `Sus2` | Suspended 2nd |
| Csus4, Csus | `Sus4` | Suspended 4th |
| C5 | `Fifth` | Power chord |

#### Seventh Chords

| Input Symbols | Suggester Type | Notes |
|---------------|----------------|-------|
| C7 | `Seventh` | Dominant 7th |
| Cmaj7, CM7, CΔ7, Cj7 | `Major7` | Major 7th |
| Cm7, Cmin7, C-7 | `Minor7` | Minor 7th |
| Cdim7, C°7, Co7 | `Diminished7` | Diminished 7th |
| Caug7, C+7, C7#5 | `Augmented7` | Augmented 7th |
| Cm7b5, Cø7, Cø, C-7b5 | `HalfDiminished7` | Half-diminished 7th |
| Cmaj7#5, CM7#5, C+maj7 | `AugmentedMajor7` | Aug major 7th |
| CmMaj7, Cm(maj7), C-Δ7 | `MinorMajor7` | Minor-major 7th |
| CmMaj7b5, Cm(maj7)b5 | `MinorMajor7Flat5` | mMaj7♭5 |
| C7b5 | `SeventhFlat5` | Dominant 7♭5 |
| C7sus2 | `SeventhSus2` | 7sus2 |
| C7sus4, C7sus | `SeventhSus4` | 7sus4 |
| Cmaj7b5, CM7b5 | `Major7Flat5` | Maj7♭5 |
| Cmaj7sus2, CM7sus2 | `Major7sus2` | Maj7sus2 |
| Cmaj7sus4, CM7sus4 | `Major7sus4` | Maj7sus4 |

#### Altered Seventh Chords

| Input Symbols | Suggester Type | Notes |
|---------------|----------------|-------|
| C7b9 | `SeventhFlat9` | 7♭9 |
| C7#9 | `SeventhSharp9` | 7♯9 |
| C7b5b9 | `SeventhFlat5Flat9` | 7♭5♭9 |
| C7b5#9 | `SeventhFlat5Sharp9` | 7♭5♯9 |
| Cmaj7b9, CM7b9 | `MajorSeventhFlat9` | Maj7♭9 |
| Cmaj7#9, CM7#9 | `MajorSeventhSharp9` | Maj7♯9 |
| Cm7b9, Cmin7b9 | `MinorSeventhFlat9` | m7♭9 |
| CmMaj7b9 | `MinorMajorSeventhFlat9` | mMaj7♭9 |
| Caug7b9, C+7b9 | `Augmented7Flat9` | Aug7♭9 |
| Caug7#9, C+7#9 | `Augmented7Sharp9` | Aug7♯9 |

#### Sixth Chords

| Input Symbols | Suggester Type | Notes |
|---------------|----------------|-------|
| C6 | `Sixth` | Major 6th |
| C6/9, C69 | `Sixth9` | 6/9 chord |
| Cm6, Cmin6 | `Minor6` | Minor 6th |
| Cm6/9, Cm69 | `MinorSixth9` | Minor 6/9 |

#### Ninth Chords

| Input Symbols | Suggester Type | Notes |
|---------------|----------------|-------|
| C9 | `Ninth` | Dominant 9th |
| Cmaj9, CM9, CΔ9 | `Major9` | Major 9th |
| Cm9, Cmin9, C-9 | `Minor9` | Minor 9th |
| Caug9, C+9 | `Augmented9` | Augmented 9th |
| Cdim9, C°9 | `Diminished9` | Diminished 9th |
| CmMaj9, Cm(maj9) | `MinorMajor9` | Minor-major 9th |
| C9b11 | `NinthFlat11` | 9♭11 |
| C9#11 | `NinthSharp11` | 9♯11 |

#### Eleventh Chords

| Input Symbols | Suggester Type | Notes |
|---------------|----------------|-------|
| C11 | `Eleventh` | Dominant 11th |
| Cmaj11, CM11 | `Major11` | Major 11th |
| Cm11, Cmin11 | `Minor11` | Minor 11th |
| Caug11, C+11 | `Augmented11` | Augmented 11th |
| Cdim11, C°11 | `Diminished11` | Diminished 11th |
| CmMaj11 | `MinorMajor11` | Minor-major 11th |

#### Thirteenth Chords

| Input Symbols | Suggester Type | Notes |
|---------------|----------------|-------|
| C13 | `Thirteenth` | Dominant 13th |
| Cmaj13, CM13 | `Major13` | Major 13th |
| Cm13, Cmin13 | `Minor13` | Minor 13th |
| Caug13, C+13 | `Augmented13` | Augmented 13th |
| Cdim13, C°13 | `Diminished13` | Diminished 13th |
| CmMaj13 | `MinorMajor13` | Minor-major 13th |

#### Add Chords

| Input Symbols | Suggester Type | Notes |
|---------------|----------------|-------|
| Cadd2 | `Add2` | Add 2 |
| Cadd4 | `Add4` | Add 4 |
| Cadd9 | `Add9` | Add 9 |
| Cmadd2, Cminadd2 | `MinorAdd2` | Minor add 2 |
| Cmadd4, Cminadd4 | `MinorAdd4` | Minor add 4 |
| Cmadd9, Cminadd9 | `MinorAdd9` | Minor add 9 |

#### Augmented Sixth Chords

| Input Symbols | Suggester Type | Notes |
|---------------|----------------|-------|
| CIt+6, CIt6 | `ItalianAugmented6` | Italian +6 |
| CFr+6, CFr6 | `FrenchAugmented6` | French +6 |
| CGr+6, CGr6 | `GermanAugmented6` | German +6 |

#### Special

| Input Symbols | Suggester Type | Notes |
|---------------|----------------|-------|
| REST, rest, - | `Rest` | Silence/rest |

### Parsing Algorithm

```
function parseChordSymbol(input):
    // 1. Handle special cases
    if input in ["REST", "rest", "-"]:
        return { note: "C", chordType: "Rest" }
    
    // 2. Split on slash for bass note
    parts = input.split("/")
    chordPart = parts[0]
    bassPart = parts[1] if parts.length > 1 else null
    
    // 3. Parse root note
    if chordPart[0] not in [A-G]:
        error("Invalid root note")
    
    root = chordPart[0]
    remainder = chordPart[1:]
    
    // 4. Parse accidental
    if remainder[0] in ["#", "♯", "s"]:
        accidental = "sharp"
        remainder = remainder[1:]
    else if remainder[0] in ["b", "♭"]:
        accidental = "flat"
        remainder = remainder[1:]
    else:
        accidental = null
    
    // 5. Normalize root to Suggester format
    note = normalizeNote(root, accidental)
    
    // 6. Parse quality/extension
    chordType = mapQualityToChordType(remainder)
    
    // 7. Parse bass note if present
    altBass = null
    if bassPart:
        altBass = normalizeNote(bassPart)
    
    return {
        note: note,
        chordType: chordType,
        altBass: altBass
    }

function normalizeNote(root, accidental):
    baseNotes = {
        "C": "C",
        "D": "D",
        "E": "E",
        "F": "F",
        "G": "G",
        "A": "A",
        "B": "B"
    }
    
    sharpNotes = {
        "C": "CsDb",
        "D": "DsEb",
        "F": "FsGb",
        "G": "GsAb",
        "A": "AsBb"
    }
    
    flatNotes = {
        "D": "CsDb",
        "E": "DsEb",
        "G": "FsGb",
        "A": "GsAb",
        "B": "AsBb"
    }
    
    if accidental == null:
        return baseNotes[root]
    else if accidental == "sharp":
        return sharpNotes[root]
    else if accidental == "flat":
        return flatNotes[root]
```

---

## Duration Calculation

### Time Signature to Beats Per Bar

| Time Signature | Beats Per Bar |
|----------------|---------------|
| 2/4 | 2 |
| 3/4 | 3 |
| 4/4 | 4 |
| 5/4 | 5 |
| 6/8 | 6 |
| 7/8 | 7 |
| 9/8 | 9 |
| 12/8 | 12 |

### Duration Type Selection

Given:
- Number of bars (`X` from `[X bars]`)
- Time signature (numerator/denominator)
- Beat unit (from denominator: 4 = quarter note, 8 = eighth note)

Calculate total duration in quarter notes:
```
quarterNotes = X * beatsPerBar * (4 / denominator)
```

Map to Suggester duration types:

| Quarter Notes | Duration Type |
|---------------|---------------|
| 0.0625 | `SixtyFourthNote` |
| 0.125 | `ThirtySecondNote` |
| 0.1875 | `DottedSixteenthNote` |
| 0.25 | `SixteenthNote` |
| 0.375 | `DottedEighthNote` |
| 0.5 | `EighthNote` |
| 0.75 | `DottedQuarterNote` |
| 1 | `QuarterNote` |
| 1.5 | `DottedHalfNote` |
| 2 | `HalfNote` |
| 3 | `DottedWholeNote` |
| 4 | `WholeNote` |
| 8 | `DoubleWholeNote` |

**Examples (4/4 time):**
- `[1 bar]` = 4 quarter notes = `WholeNote`
- `[2 bars]` = 8 quarter notes = `DoubleWholeNote`
- `[0.5 bars]` = 2 quarter notes = `HalfNote`
- `[0.25 bars]` = 1 quarter note = `QuarterNote`

**Examples (3/4 time):**
- `[1 bar]` = 3 quarter notes = `DottedWholeNote`
- `[2 bars]` = 6 quarter notes = (No standard duration - error or use multiple chords)

### Handling Non-Standard Durations

If the calculated quarter note value doesn't match a standard duration:
1. **Round to nearest standard duration** (log warning)
2. **Split into multiple chord events** with standard durations
3. **Error and halt** (strictest option)

Recommended: Round to nearest with warning for non-critical conversion.

---

## Scale Type Reference

### Input Format

In markdown metadata:
```yaml
scale: Ionian
scale: Aeolian
scale: HarmonicMinor
```

### Suggester Scale Types (PascalCase)

| Input (case-insensitive) | Suggester Value | Description |
|---------------------------|-----------------|-------------|
| ionian, major | `Ionian` | Major scale |
| dorian | `Dorian` | Dorian mode |
| phrygian | `Phrygian` | Phrygian mode |
| lydian | `Lydian` | Lydian mode |
| mixolydian | `Mixolydian` | Mixolydian mode |
| aeolian, minor | `Aeolian` | Natural minor |
| locrian | `Locrian` | Locrian mode |
| dorian#4, doriansharp4 | `DorianSharp4` | Dorian #4 |
| locrian#2, locriansharp2 | `LocrianSharp2` | Locrian #2 |
| phrygiandominant | `PhrygianDominant` | Phrygian Dominant |
| aeolian dominant | `AeolianDominant` | Aeolian Dominant |
| harmonicminor | `HarmonicMinor` | Harmonic minor |
| harmonicmajor | `HarmonicMajor` | Harmonic major |
| jazzminor, melodicminor | `JazzMinor` | Jazz/Melodic minor |
| altered, altereddominant | `AlteredDominant` | Altered scale |
| majorpentatonic | `MajorPentatonic` | Major pentatonic |
| minorpentatonic | `MinorPentatonic` | Minor pentatonic |
| neutralpentatonic | `NeutralPentatonic` | Neutral pentatonic |
| majorbluesflat3 | `MajorBluesFlat3` | Major blues ♭3 |
| majorbluessharp2 | `MajorBluesSharp2` | Major blues #2 |
| minorbluesflat5 | `MinorBluesFlat5` | Minor blues ♭5 |
| minorbluessharp4 | `MinorBluesSharp4` | Minor blues #4 |
| wholetone | `WholeTone` | Whole tone |
| doubleharmonicmajor | `DoubleHarmonicMajor` | Byzantine |
| hungarianminor | `HungarianMinor` | Gypsy minor |
| neapolitanmajor | `NeapolitanMajor` | Neapolitan major |
| neapolitanminor | `NeapolitanMinor` | Neapolitan minor |
| persian | `Persian` | Persian scale |
| prometheus | `Prometheus` | Prometheus scale |

---

## Instrument Reference

### Input Format

In markdown metadata:
```yaml
instrument: Piano
instrument: ElectricGuitar
```

### Suggester Instruments (PascalCase)

| Input (case-insensitive) | Suggester Value |
|---------------------------|-----------------|
| piano | `Piano` |
| electricpiano, rhodes | `ElectricPiano` |
| electricpiano2, fmpiano, dx | `ElectricPiano2` |
| organ, hammond, b3 | `Organ` |
| classicalguitar, nylon | `ClassicalGuitar` |
| electricguitar, strat | `ElectricGuitar` |
| guitar, acoustic | `Guitar` |
| twelvestringguitar, 12string | `TwelveStringGuitar` |
| strings, orchestral | `Strings` |
| analogstrings, synth strings | `AnalogStrings` |
| sweeppad | `SweepPad` |
| newagepad, atmospheric | `NewAgePad` |
| ukulele | `Ukulele` |
| ukulelesteel | `UkuleleSteel` |

---

## Output JSON Structure

### Complete Template

```json
{
  "version": 4,
  "song": {
    "items": [
      // Generated items go here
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

### Item Generation Rules

**At start of song:**
```json
{
  "type": "scaleMarker",
  "scale": {
    "noteEx": "C",        // From 'key' metadata
    "type": "Ionian"      // From 'scale' metadata or auto-detected
  }
}
```

**For each section heading (`##`):**
```json
{
  "type": "sectionMarker",
  "title": "Verse 1"     // Text after ##, trimmed
}
```

**For each chord:**
```json
{
  "type": "chordEvent",
  "chord": {
    "note": "C",                    // Normalized note name
    "chordType": "Major7",          // Mapped chord type
    "altBass": "E"                  // Optional - only if slash chord
  },
  "duration": "WholeNote"           // Calculated from [X bars]
}
```

**For rests:**
```json
{
  "type": "chordEvent",
  "chord": {
    "note": "C",                    // Always "C" for rests
    "chordType": "Rest"
  },
  "duration": "WholeNote"
}
```

### Field Defaults

| Field | Default Value | Notes |
|-------|---------------|-------|
| `version` | `4` | Current Suggester format version |
| `instrument` | `"Piano"` | From metadata or default |
| `defaultArpeggiation` | `{}` | Empty object |
| `defaultHumanization.timing` | `0.0` | No timing variation |
| `defaultHumanization.velocity` | `0.0` | No velocity variation |
| `looping` | `false` | Don't loop by default |
| `instrumentSound` | `true` | Play instrument sound |
| `metronomeSound` | `false` | No metronome |
| `synthEffects.reverbAmount` | `0.1` | Subtle reverb |
| `synthEffects.delayAmount` | `0.0` | No delay |
| `synthEffects.delayFeedback` | `0.5` | Default feedback |
| `synthEffects.delayDuration` | `"DottedQuarterNote"` | Default delay time |

---

## Error Handling

### Validation Rules

1. **Metadata validation:**
   - `tempo` must be present and numeric (20-300 range recommended)
   - `key` must be present and valid note name
   - `time` must be valid time signature format

2. **Chord validation:**
   - Chord symbol must parse to valid root note
   - Chord quality must map to known `chordType`
   - Bar count must be positive number

3. **Duration validation:**
   - Calculated duration must map to valid Suggester duration type
   - If non-standard, round to nearest or error

### Error Messages

**Missing metadata:**
```
Error: Required metadata field 'tempo' not found in YAML front matter
Error: Required metadata field 'key' not found in YAML front matter
```

**Invalid chord symbol:**
```
Error on line 12: Unknown chord symbol 'Xmaj7'
  Context: Xmaj7 [2 bars] | Am7 [1 bar]
  Suggestion: Check chord spelling. Did you mean Cmaj7?
```

**Invalid duration:**
```
Warning on line 15: Chord duration of 1.75 bars in 4/4 time (7 quarter notes) 
  has no exact Suggester duration equivalent. Rounding to DottedWholeNote (6 quarter notes).
```

**Unsupported scale:**
```
Error: Scale type 'SuperDuperScale' not recognized
  Valid options: Ionian, Dorian, Phrygian, Lydian, Mixolydian, Aeolian, Locrian, ...
```

### Warning vs Error Policy

**Errors (halt execution):**
- Missing required metadata
- Invalid note names
- Unknown chord types
- Malformed syntax

**Warnings (continue with best guess):**
- Non-standard durations (round to nearest)
- Missing optional metadata (use defaults)
- Ambiguous chord symbols (pick most common interpretation)

---

## CLI Tool Interface

### Command Structure

```bash
md-to-suggester <input.md> [options]
```

### Options

| Flag | Long Form | Argument | Default | Description |
|------|-----------|----------|---------|-------------|
| `-o` | `--output` | `<file>` | `<input>.suggx` | Output filename |
| `-v` | `--verbose` | - | off | Show detailed parsing info |
| `-s` | `--strict` | - | off | Error on warnings (no rounding) |
| `-p` | `--pretty` | - | off | Pretty-print JSON output |
| `-h` | `--help` | - | - | Show help message |
| | `--version` | - | - | Show tool version |

### Examples

**Basic usage:**
```bash
md-to-suggester salt-and-jack.md
# Creates: salt-and-jack.suggx
```

**Specify output file:**
```bash
md-to-suggester song.md -o output.suggx
```

**Verbose mode:**
```bash
md-to-suggester song.md -v
# Output:
# Parsing metadata...
#   tempo: 120
#   key: Am (Aeolian)
#   time: 4/4
# Parsing section: Intro
#   Chord 1: Am7 [2 bars] → A, Minor7, DoubleWholeNote
#   Chord 2: F [2 bars] → F, Major, DoubleWholeNote
# ...
# Written: song.suggx (1,234 bytes)
```

**Strict mode:**
```bash
md-to-suggester song.md --strict
# Errors on any duration rounding or ambiguous chords
```

**Pretty-printed JSON:**
```bash
md-to-suggester song.md -p
# Output file has indented, human-readable JSON
```

### Exit Codes

| Code | Meaning |
|------|---------|
| 0 | Success |
| 1 | General error (see stderr) |
| 2 | Invalid command line arguments |
| 3 | Input file not found |
| 4 | Parse error in markdown |
| 5 | Validation error |

---

## Implementation Requirements

### Language & Dependencies

**Recommended stack:** Node.js / TypeScript

**Required dependencies:**
- YAML parser (js-yaml)
- JSON generator (native)
- File I/O (native fs)
- CLI framework (commander or yargs)

**No external dependencies for:**
- Chord parsing (implement custom)
- Duration calculation (implement custom)
- Note normalization (implement custom)

### Project Structure

```
md-to-suggester/
├── src/
│   ├── index.ts              # CLI entry point
│   ├── parser.ts             # Markdown parser
│   ├── chord-parser.ts       # Chord symbol parser
│   ├── duration.ts           # Duration calculator
│   ├── generator.ts          # JSON generator
│   ├── types.ts              # TypeScript types
│   └── constants.ts          # Chord/scale/instrument maps
├── tests/
│   ├── parser.test.ts
│   ├── chord-parser.test.ts
│   ├── duration.test.ts
│   └── fixtures/
│       └── sample-songs.md
├── README.md
├── package.json
└── tsconfig.json
```

### Module Responsibilities

**index.ts:**
- Parse command line arguments
- Read input file
- Call parser
- Call generator
- Write output file
- Handle errors and exit codes

**parser.ts:**
- Parse YAML front matter
- Parse markdown sections
- Parse chord lines
- Return structured song data

**chord-parser.ts:**
- Parse individual chord symbols
- Normalize note names
- Map chord qualities to Suggester types
- Handle slash chords

**duration.ts:**
- Calculate quarter notes from bars
- Map to Suggester duration types
- Handle rounding/warnings

**generator.ts:**
- Generate scaleMarker from metadata
- Generate sectionMarkers from headings
- Generate chordEvents from chord lines
- Assemble final JSON structure

**types.ts:**
- TypeScript interfaces for all data structures
- Metadata type
- Song structure type
- Chord type
- Suggester document type

**constants.ts:**
- Chord type translation map
- Note normalization map
- Scale type map
- Instrument map
- Duration map

### Type Definitions (TypeScript)

```typescript
// Metadata from YAML front matter
interface Metadata {
  title?: string;
  tempo: number;
  key: string;
  scale?: string;
  time?: string;
  instrument?: string;
}

// Parsed song structure
interface Song {
  metadata: Metadata;
  sections: Section[];
}

interface Section {
  title?: string;
  chords: ChordEntry[];
}

interface ChordEntry {
  symbol: string;      // Original symbol (e.g., "Cmaj7")
  bars: number;        // Duration in bars
  isRest: boolean;     // True if REST or -
}

// Parsed chord components
interface ParsedChord {
  note: string;        // Suggester note format (e.g., "CsDb")
  chordType: string;   // Suggester chord type (e.g., "Major7")
  altBass?: string;    // Optional slash chord bass
}

// Suggester document structure
interface SuggesterDocument {
  version: number;
  song: {
    items: SongItem[];
  };
  instrument: string;
  defaultArpeggiation: object;
  defaultHumanization: {
    timing: number;
    velocity: number;
  };
  looping: boolean;
  instrumentSound: boolean;
  metronomeSound: boolean;
  synthEffects: {
    reverbAmount: number;
    delayAmount: number;
    delayFeedback: number;
    delayDuration: string;
  };
}

type SongItem = ScaleMarker | SectionMarker | ChordEvent | TextMarker;

interface ScaleMarker {
  type: "scaleMarker";
  scale: {
    noteEx: string;
    type: string;
  };
}

interface SectionMarker {
  type: "sectionMarker";
  title?: string;
}

interface ChordEvent {
  type: "chordEvent";
  chord: {
    note: string;
    chordType: string;
    altBass?: string;
    role?: string;
  };
  duration: string;
}

interface TextMarker {
  type: "textMarker";
  text: string;
}
```

---

## Testing Requirements

### Unit Tests

**chord-parser.ts:**
- Parse major triads: `C`, `D`, `E`, `F`, `G`, `A`, `B`
- Parse minor triads: `Cm`, `Dm`, `Em`, `Fm`, `Gm`, `Am`, `Bm`
- Parse seventh chords: `Cmaj7`, `C7`, `Cm7`, `Cdim7`, `Cm7b5`
- Parse extended chords: `C9`, `C11`, `C13`, `Cmaj9`
- Parse altered chords: `C7b9`, `C7#9`, `C7b5`
- Parse add chords: `Cadd9`, `Cmadd9`
- Parse slash chords: `C/E`, `Dm7/G`
- Parse sharps: `C#`, `D#`, `F#`, `G#`, `A#`
- Parse flats: `Db`, `Eb`, `Gb`, `Ab`, `Bb`
- Parse rests: `REST`, `rest`, `-`
- Handle invalid input gracefully

**duration.ts:**
- Calculate 4/4 time: 1 bar = WholeNote, 2 bars = DoubleWholeNote
- Calculate 3/4 time: 1 bar = DottedWholeNote
- Calculate 6/8 time appropriately
- Handle fractional bars: 0.5 bars = HalfNote
- Round non-standard durations
- Warn on rounding

**parser.ts:**
- Parse YAML front matter correctly
- Handle missing optional metadata
- Parse section markers
- Parse chord lines with pipes
- Handle comments (// style)
- Handle blank lines
- Handle continuation chords (-)

**generator.ts:**
- Generate valid JSON structure
- Include scaleMarker at start
- Generate sectionMarkers for headings
- Generate chordEvents correctly
- Apply defaults appropriately

### Integration Tests

**End-to-end conversion:**
- Simple song (one section, basic chords)
- Complex song (multiple sections, varied chords)
- Edge cases (rests, slash chords, unusual durations)
- Error cases (invalid metadata, bad chord symbols)

**Test fixtures:**
Create sample markdown files in `tests/fixtures/`:
- `simple-song.md` - Basic major key progression
- `complex-song.md` - Multiple sections, varied chords
- `jazz-song.md` - Extended chords, slash chords
- `error-invalid-key.md` - Missing key metadata
- `error-bad-chord.md` - Invalid chord symbol

### Validation Tests

**Output validation:**
- Generated JSON is valid
- All required fields present
- Chord types are valid Suggester types
- Note names are valid Suggester format
- Durations are valid Suggester types

---

## Future Enhancements

### Phase 2 Features

1. **Text markers support:**
   ```markdown
   @@ This is a text annotation
   ```

2. **Multiple chord progressions per bar:**
   ```markdown
   Cmaj7 Dm7 | Em7 F [1 bar each]
   ```

3. **Tempo changes:**
   ```markdown
   TEMPO: 140
   ## Verse
   ...
   TEMPO: 80
   ## Chorus
   ...
   ```

4. **Arpeggiator patterns:**
   ```yaml
   arpeggiation: up
   ```

5. **Voice leading hints:**
   ```markdown
   Cmaj7 [inversion=1] [2 bars]
   ```

6. **Import from existing Suggester files:**
   ```bash
   md-to-suggester --import existing.suggx --output template.md
   ```

### Phase 3 Features

1. **GUI application** for visual editing
2. **Real-time preview** of generated MIDI
3. **Chord diagram generation** for guitar
4. **Lead sheet PDF export**
5. **Integration with DAWs** via plugin

---

## Success Criteria

The tool is successful if:

1. **Converts Jeremy's existing song markdown files** to valid `.suggx` files
2. **Generated files open in Suggester 2** without errors
3. **Suggester exports clean MIDI** that imports into Logic Pro
4. **Eliminates manual chord entry** into Suggester's drag-and-drop interface
5. **Handles 95%+ of common chord symbols** correctly
6. **Provides clear error messages** for invalid input
7. **Completes conversion in <1 second** for typical song files

---

## Documentation Requirements

### README.md Contents

1. Installation instructions
2. Quick start guide
3. Complete markdown format specification
4. Supported chord symbols table
5. Command line options
6. Examples
7. Troubleshooting
8. Contributing guidelines

### User Guide

1. Getting started tutorial
2. Markdown format explained
3. Common chord symbols
4. Working with slash chords
5. Handling time signatures
6. Error messages explained

---

## Maintenance Plan

### Versioning

Use semantic versioning (MAJOR.MINOR.PATCH):
- MAJOR: Breaking changes to markdown format or CLI
- MINOR: New features (new chord types, options)
- PATCH: Bug fixes, documentation updates

### Changelog

Document all changes in CHANGELOG.md:
- Added features
- Fixed bugs
- Changed behavior
- Deprecated features

### Issue Tracking

Track:
- Unsupported chord symbols
- Duration rounding edge cases
- Parser bugs
- Feature requests

---

*Specification complete. Ready for implementation.*
