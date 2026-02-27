# Test Files for md-to-suggester

This directory contains complete test examples for the md-to-suggester converter tool.

## Test Input: `test-input-the-knowing-is-heavy.md`

A complete example of properly formatted markdown input following the specification. This file demonstrates:

- **YAML metadata** with all required fields (tempo, key) and optional fields (scale, time, instrument)
- **Section markers** (## Verse 1, ## Verse 2, etc.)
- **Chord progressions** using the `[X bars]` syntax
- **Slash chords** (C/D)
- **Comments** with lyrics (lines starting with //)
- **Mixed bar durations** ([1 bar] and [2 bars] and [4 bars])

### Key Features Demonstrated

1. **Metadata Block:**
   ```yaml
   ---
   title: The Knowing Is Heavy
   tempo: 72
   key: G
   scale: Ionian
   time: 4/4
   instrument: Piano
   ---
   ```

2. **Chord Lines:**
   ```markdown
   G [1 bar] | Em [1 bar]
   B7 [1 bar] | C [0.5 bars] | C/D [0.5 bars]
   ```

3. **Slash Chords:**
   ```markdown
   C/D [0.5 bars]
   ```
   This should convert to:
   ```json
   {
     "chord": {
       "note": "C",
       "chordType": "Major",
       "altBass": "D"
     },
     "duration": "HalfNote"
   }
   ```

4. **Duration Calculation (4/4 time):**
   - `[0.25 bars]` = 1 quarter note = `QuarterNote`
   - `[0.5 bars]` = 2 quarter notes = `HalfNote`
   - `[1 bar]` = 4 quarter notes = `WholeNote`
   - `[2 bars]` = 8 quarter notes = `DoubleWholeNote`

## Expected Output: `test-output-the-knowing-is-heavy.suggx`

The exact JSON that should be generated from the test input. This file can be used for:

1. **Validation testing** - Compare actual output to expected output
2. **Manual verification** - Open in Suggester 2 to verify it works
3. **Reference** - See exact JSON structure with real data

### Key JSON Features

- **scaleMarker** at start with `noteEx: "G"` and `type: "Ionian"`
- **sectionMarker** items for each `##` heading
- **chordEvent** items with proper:
  - Note names (G, E, A, B, C, D)
  - Chord types (Major, Minor, Seventh)
  - Durations (QuarterNote, HalfNote, WholeNote)
  - altBass for slash chords

## Running the Test

Once the tool is implemented:

```bash
# Convert the test input
md-to-suggester test-input-the-knowing-is-heavy.md -o actual-output.suggx

# Compare with expected output
diff test-output-the-knowing-is-heavy.suggx actual-output.suggx

# Or use a JSON diff tool for better formatting
jq . test-output-the-knowing-is-heavy.suggx > expected.json
jq . actual-output.suggx > actual.json
diff expected.json actual.json
```

## Manual Verification

1. Open `test-output-the-knowing-is-heavy.suggx` in Suggester 2
2. Verify it displays correctly:
   - Tempo: 72 BPM
   - Key: G major
   - Four verse sections
   - Correct chord progression
   - C/D slash chord appears correctly
3. Export MIDI from Suggester
4. Import MIDI into Logic Pro
5. Verify playback sounds correct

## What This Tests

### Metadata Parsing
- ✓ YAML front matter extraction
- ✓ Required fields (tempo, key)
- ✓ Optional fields (scale, time, instrument)
- ✓ Auto-detection of scale from key

### Chord Parsing
- ✓ Basic triads (G, C, D)
- ✓ Minor chords (Em, Am)
- ✓ Seventh chords (B7)
- ✓ Slash chords (C/D)

### Duration Calculation
- ✓ [0.25 bars] → QuarterNote (in 4/4)
- ✓ [0.5 bars] → HalfNote (in 4/4)
- ✓ [1 bar] → WholeNote (in 4/4)
- ✓ [2 bars] → DoubleWholeNote (in 4/4)

### Structure Generation
- ✓ scaleMarker from metadata
- ✓ sectionMarker from ## headings
- ✓ chordEvent for each chord
- ✓ Proper JSON structure with all defaults

### Edge Cases
- ✓ Multiple chords per line with pipes
- ✓ Different bar durations in same song
- ✓ Comments preserved (ignored in output)
- ✓ Section titles with spaces

## Song Credit

Lyrics and chord progression from "The Knowing Is Heavy" - an example song demonstrating the Counting Crows-influenced fragmentation and repetition style that this tool is designed to support.
