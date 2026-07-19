# CLAUDE.md

Guidance for Claude Code (and other AI agents) working in this repository.

## What this is

CLI tool that converts markdown chord charts into Suggester 2 `.suggx` files (JSON) for MIDI export. TypeScript, Node.js >= 18, ESM only.

**Naming trap:** the repo directory is `txt-to-suggx`, but the npm package and CLI binary are both named `md-to-suggester`. Searches for "txt-to-suggx" inside the code will find almost nothing; the package name is the real identity.

## Verified commands

```bash
npm run build      # tsup: bundles src/index.ts -> dist/index.js (ESM only, shebang banner)
npm run test       # vitest run: 4 suites in tests/
npm run typecheck  # tsc --noEmit
npm run dev        # tsup --watch
```

CLI entry is `src/index.ts` (commander). After `npm run build`:

```bash
node dist/index.js --help
node dist/index.js song.md -o song.suggx
```

`bin` in package.json maps `md-to-suggester` -> `./dist/index.js`; the shebang comes from the `banner` option in `tsup.config.ts`. If you change the tsup config, keep that banner or `npm link`/global installs break again (they were broken before 2026-07: `bin` pointed at a `dist/cli-wrapper.mjs` that nothing built).

## Known-broken / do not trust

- **`npm run lint` and `npm run lint:fix` are broken.** There is no ESLint config in the repo, and ESLint 8 errors out immediately ("No files matching the pattern 'src'"). Do not treat lint output as signal; if you need linting, a config has to be added first.
- **Test suites fail on main (pre-existing drift).** As of 2026-07-18, `npm run test` has 10 failures across 3 of the 4 suites: `chord-parser.test.ts` expects `sus2`/`sus4` inputs the parser rejects, `parser.test.ts` expects section/chord parsing behavior the implementation doesn't have, and `integration.test.ts` has an exact-output mismatch plus its own bug (`expectedOutput is not defined` in the second test). `duration.test.ts` passes. A green baseline does not exist — don't assume a new failure is yours without checking main.

## AGENTS.md: real vs aspirational

`AGENTS.md` predates the implementation and is partly aspirational. Corrections:

- CLI framework is **commander** (not "commander or yargs").
- The "File Structure (planned)" section is now real — `src/` matches it.
- `tests/fixtures/*.md` **does not exist**; tests use inline strings, and the integration test reads `docs/test-input-the-knowing-is-heavy.md`.
- The "Using Jest / Using Mocha" alternatives don't apply; the runner is vitest.
- Naming/style conventions, error-handling guidance, and the format rules in AGENTS.md do reflect the actual code and are safe to follow.

## electron/ sub-project

`electron/` is a separate sub-project with its own `package.json` and lockfile (`md-to-suggester-app`). Its `build:cli` script does `cd .. && npm run build`, so it depends on the parent build. Compiled `main.js`, `preload.js`, and `renderer.js` are **committed alongside their `.ts` sources** — if you edit the `.ts` files, rebuild with `npm run build:electron` (inside `electron/`) so the committed JS doesn't drift.

## Domain facts

The Suggester file format is documented in:

- `docs/suggester-format-reference.md` — the `.suggx` JSON schema, extracted from Suggester 2.app v5.0.2 and verified against real files.
- `docs/md-to-suggester-specification.md` — the input markdown format and conversion rules.

Output must match Suggester v4 JSON **exactly**:

- `version` field is `4`.
- Chord types, scale types, durations, and instruments are PascalCase enum strings (`Major7`, `WholeNote`, `Ionian`, ...). Translation maps live in `src/constants.ts`.
- Note normalization is Suggester-style: sharps/flats collapse to combined names (C#/Db -> `CsDb`, D#/Eb -> `DsEb`, etc.).
- First item in `song.items` is a `scaleMarker`; `##` headings become `sectionMarker` items.

When in doubt about an output field, check the format reference and the committed sample output `docs/test-output-the-knowing-is-heavy.suggx` — do not guess.
