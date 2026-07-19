# md-to-suggester

Convert markdown chord charts into Suggester 2 `.suggx` files for MIDI export.

Write your song as a plain markdown chord chart, run it through this tool, open the result in Suggester 2, and export high-quality MIDI with proper voicing and arpeggiation:

```
song.md → md-to-suggester → song.suggx → Suggester 2 → song.mid → your DAW
```

> Note: the repo directory is `txt-to-suggx` for historical reasons; the package and CLI are named `md-to-suggester`.

## Install / build

Requires Node.js >= 18.

```bash
npm ci
npm run build        # bundles to dist/index.js (ESM)
```

Optionally link the CLI globally:

```bash
npm link             # then: md-to-suggester --help
```

## Usage

```
Usage: md-to-suggester [options] <input>

Convert markdown chord charts to Suggester 2 .suggx files

Arguments:
  input                Input markdown file

Options:
  -V, --version        output the version number
  -o, --output <file>  Output .suggx file (default: input with .suggx extension)
  -v, --verbose        Show detailed parsing info
  -s, --strict         Error on warnings (no rounding)
  -p, --pretty         Pretty-print JSON output
  -h, --help           display help for command
```

Without a global install, run the built file directly:

```bash
node dist/index.js song.md -o song.suggx
```

## Input format

Markdown with YAML front matter for metadata, `##` headings for sections, chords separated by `|` with `[X bars]` durations, and `//` comments:

```markdown
---
title: The Knowing Is Heavy
tempo: 72
key: G
scale: Ionian
time: 4/4
instrument: Piano
---

## Verse 1
// The knowing is heavy
G [1 bar] | Em [1 bar]
B7 [1 bar] | C [0.5 bars] | C/D [0.5 bars]
```

Full details:

- [docs/md-to-suggester-specification.md](docs/md-to-suggester-specification.md) — input format and conversion rules
- [docs/suggester-format-reference.md](docs/suggester-format-reference.md) — the `.suggx` (Suggester v4) JSON schema
- [docs/test-input-the-knowing-is-heavy.md](docs/test-input-the-knowing-is-heavy.md) — a complete worked example with its generated `.suggx` and `.mid` outputs alongside

## Development

```bash
npm run test       # vitest
npm run typecheck  # tsc --noEmit
npm run dev        # tsup watch mode
```

An experimental Electron wrapper lives in `electron/` as a separate sub-project with its own `package.json`.

## License

MIT
