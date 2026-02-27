# Agent Instructions for txt-to-suggx

## Project Overview
CLI tool converting markdown chord charts to Suggester 2 `.suggx` files for MIDI export.

## Tech Stack
- Language: TypeScript
- Runtime: Node.js
- CLI Framework: commander or yargs
- Core dependencies: js-yaml (for front matter parsing)

## Build Commands
```bash
npm run build          # Compile TypeScript to dist/
npm run dev            # Watch mode with tsx or ts-node
npm run lint           # ESLint checking
npm run lint:fix       # Auto-fix lint issues
npm run typecheck      # tsc --noEmit
npm run test           # Run all tests
npm run test:watch     # Watch mode for tests
npm run test:single <file>  # Run specific test file
```

## Running a Single Test
```bash
# Using Jest
npm test -- --testPathPattern=chord-parser.test.ts

# Using Vitest
npm test -- chord-parser.test.ts

# Using Mocha
npm test -- --grep "parse major triads"
```

## Code Style Guidelines

### Imports
- Group order: Node.js stdlib → third-party → local modules
- Use absolute imports from src/ (configure via tsconfig paths)
```typescript
import fs from 'node:fs';
import { Command } from 'commander';
import { parseChordSymbol } from './chord-parser';
```

### Naming Conventions
- Files: kebab-case (`chord-parser.ts`, `duration.ts`)
- Functions/Variables: camelCase (`parseChordSymbol`, `barsToQuarterNotes`)
- Classes: PascalCase (`ChordParser`, `DurationCalculator`)
- Constants: UPPER_SNAKE_CASE (`DEFAULT_TEMPO`, `CHORD_TYPE_MAP`)
- Interfaces/Types: PascalCase with 'I' prefix (`IMetadata`, `ISong`)
- Enum members: PascalCase (`DurationType.WholeNote`)

### Type Definitions
- Use `interface` for object shapes, `type` for unions/primitives
- All chord/scale/instrument values must be PascalCase strings matching Suggester format
- Use discriminated unions for song items (type field)
```typescript
interface ChordEvent {
  type: 'chordEvent';
  chord: {
    note: string;           // "C", "CsDb", "D", etc.
    chordType: string;      // "Major7", "Minor7", etc.
    altBass?: string;
  };
  duration: string;         // "WholeNote", "HalfNote", etc.
}
```

### Error Handling
- Throw descriptive Error objects with context
- Include line numbers in parse errors
- Distinguish errors (halt) from warnings (continue with best guess)
```typescript
throw new Error(`Line ${lineNumber}: Invalid chord symbol '${symbol}'. Valid notes: A-G`);
```

### Constants
- Put all translation maps in `constants.ts`
- Chord types, scale types, instruments must be PascalCase
- Note normalization: C#/Db → "CsDb", D#/Eb → "DsEb", etc.

### Parsing Logic
- Chord symbols: case-insensitive input → PascalCase output
- Extract root, accidental, quality, extension, optional bass
- Use regex patterns with test fixtures for edge cases
- Handle special cases: REST, rest, - → chordType: "Rest"

### Duration Calculation
- Formula: `quarterNotes = bars * beatsPerBar * (4 / denominator)`
- Map to nearest standard duration with warning on rounding
- Return PascalCase duration types from constants

### JSON Output
- Output must match Suggester v4 format exactly
- Include scaleMarker as first item
- Section markers from ## headings
- Optional: textMarker for annotations (@@ syntax - Phase 2)
- Set version field to 4

### Testing
- Unit tests per module in `tests/*.test.ts`
- Fixtures in `tests/fixtures/*.md`
- Test both success and error paths
- Validate generated JSON against Suggester format
- Test edge cases: slash chords, unusual durations, rests

### Documentation
- README.md for users (installation, format spec, examples)
- Inline comments for complex parsing logic only
- Why-not-what comments for non-obvious decisions

## Key Specifications (from docs/)

### Required Metadata
- `tempo`: integer (20-300 BPM)
- `key`: note name (C, D#, Eb, Am, etc.)
- Optional: `scale`, `time`, `instrument`, `title`

### Supported Chords
- Triads: Major, Minor, Diminished, Augmented, Sus2, Sus4, Fifth
- 7th chords: Dominant 7th, Major7, Minor7, Diminished7, Half-diminished7
- Extended: 9th, 11th, 13th variants
- Altered: b9, #9, b5, etc.
- Add chords: Add2, Add4, Add9

### Format Rules
- YAML front matter for metadata
- ## for section markers
- | to separate chords
- [X bars] for duration
- // for comments
- Blank lines ignored
- - means continue previous chord

## File Structure (planned)
```
src/
├── index.ts              # CLI entry point
├── parser.ts             # Markdown + YAML parser
├── chord-parser.ts       # Chord symbol parsing
├── duration.ts          # Duration calculation
├── generator.ts          # JSON output generator
├── types.ts              # TypeScript interfaces
└── constants.ts          # Chord/scale/instrument maps
```

## Exit Codes
- 0: Success
- 1: General error
- 2: Invalid CLI arguments
- 3: Input file not found
- 4: Parse error in markdown
- 5: Validation error
